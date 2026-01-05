import duckdb
from openai import OpenAI
import os
import json
import pandas as pd
from dotenv import load_dotenv

# Explicitly load .env from the backend directory
current_dir = os.path.dirname(os.path.abspath(__file__)) 
backend_dir = os.path.dirname(current_dir)
env_path = os.path.join(backend_dir, '.env')

print(f"DEBUG: Looking for .env at: {env_path}")
print(f"DEBUG: File exists? {os.path.exists(env_path)}")

load_dotenv(env_path)

api_key = os.getenv("PPL_API_KEY")
print(f"DEBUG: Loaded API Key: {api_key[:5] + '...' if api_key else 'None'}")

class QueryEngine:
    def __init__(self):
        self.conn = duckdb.connect(database=':memory:')
        # Use a Perplexity supported model
        self.model = "sonar-pro" 
        
        if not api_key:
            print("CRITICAL ERROR: API_KEY is missing!")
            
        # Point to Perplexity API
        self.client = OpenAI(
            api_key=api_key,
            base_url="https://api.perplexity.ai"
        )
        
    def _get_schema(self, file_path):
        try:
            # Create a temporary view to inspect schema
            self.conn.execute(f"CREATE OR REPLACE VIEW temp_view AS SELECT * FROM read_csv_auto('{file_path}')")
            desc = self.conn.execute("DESCRIBE temp_view").fetchall() # [(column_name, column_type, null, key, default, extra), ...]
            schema_str = ", ".join([f"{col[0]} ({col[1]})" for col in desc])
            return schema_str
        except Exception as e:
            print(f"Error getting schema: {e}")
            return "unknown schema"

    def generate_sql(self, question, file_path):
        schema = self._get_schema(file_path)
        
        prompt = [
            {
                "role": "system",
                "content": """You are a DuckDB SQL expert. Return ONLY valid SQL. 
RULES:
1. Use ONLY standard SQL functions (AVG, SUM, COUNT, MIN, MAX).
2. For correlations, use `corr(col1, col2)`.
3. DO NOT use hallucinated machine learning functions like 'logistic_regression', 'predict', or 'model'.
4. If asked for predictions (like churn), use simple heuristic logic (e.g., 'days_since_last_login > 30').
5. Do not use markdown backticks.
6. When JOINing tables (or self-joining), YOU MUST ALIAS TABLES (e.g., t1, t2) and prefix ALL columns with their alias (e.g., t1.col_name).
7. Fix `CASE WHEN` syntax: Ensure it ends with `END` and has a value, e.g. `COUNT(CASE WHEN cond THEN 1 END)`.
"""
            },
            {
                "role": "user",
                "content": f"Table `data` schema: {schema}\nQuestion: {question}\nWrite a DuckDB SQL query to answer this."
            }
        ]
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=prompt,
                temperature=0
            )
            content = response.choices[0].message.content.strip()
            
            # Robust extraction of SQL from markdown or text
            import re
            sql_match = re.search(r"```sql\n(.*?)```", content, re.DOTALL)
            if sql_match:
                sql = sql_match.group(1).strip()
            elif "```" in content:
                 # Fallback for generic code blocks
                 sql_match = re.search(r"```\n(.*?)```", content, re.DOTALL)
                 if sql_match:
                     sql = sql_match.group(1).strip()
                 else:
                     sql = content
            else:
                # No markdown, but maybe it has conversational text?
                # Only take the part that looks like a query (starts with SELECT/WITH)
                # Simple heuristic: find first occurrence of SELECT or WITH
                match = re.search(r"(?i)\b(SELECT|WITH)\b", content)
                if match:
                    sql = content[match.start():]
                else:
                    sql = content
                
            return sql
        except Exception as e:
            print(f"Error generating SQL: {e}")
            import traceback
            traceback.print_exc()
            return None

    def execute_query(self, sql, file_path):
        # We need to replace `data` with the actual file read function or create a view
        # Easiest is to create the view first
        try:
            self.conn.execute(f"CREATE OR REPLACE VIEW data AS SELECT * FROM read_csv_auto('{file_path}')")
            # Limit result to 100 rows for safety
            # But the user might want aggregates. 
            # We'll run the query as is.
            df = self.conn.execute(sql).df()
            return df
        except Exception as e:
            print(f"Error executing SQL: {e}")
            return None
            
    def generate_explanation(self, question, sql, df):
        data_preview = df.head(10).to_string()
        
        messages = [
             {
                "role": "system",
                "content": "You are a data analyst. Explain the data results concisely."
            },
            {
                "role": "user",
                "content": f"Question: {question}\nSQL: {sql}\nData: {data_preview}\n\nProvide an answer in professional Markdown format. Use bolding for key numbers. Use Markdown tables if comparing multiple extracted values. Suggest a chart type at the very end starting with 'Chart: '."
            }
        ]
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=messages,
                temperature=0.5
            )
            text = response.choices[0].message.content.strip()
            
            explanation = text
            chart_type = "bar" # default
            
            # extract chart hint
            lines = text.split('\n')
            final_explanation = []
            for line in lines:
                if line.startswith("Chart:"):
                    chart_type = line.replace("Chart:", "").strip().lower()
                else:
                    final_explanation.append(line)
            
            return "\n".join(final_explanation).strip(), chart_type
        except Exception as e:
            return "Could not generate explanation.", "bar"
