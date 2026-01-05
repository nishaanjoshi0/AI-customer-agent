from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import shutil
import os
import uuid
from services.query_engine import QueryEngine
from dotenv import load_dotenv

load_dotenv()

app = FastAPI()

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

engine = QueryEngine()

class QueryRequest(BaseModel):
    filename: str
    question: str

@app.get("/")
def read_root():
    return {"status": "ok", "message": "Natural-Language Analyst Backend Running"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    try:
        # Generate safe filename
        ext = os.path.splitext(file.filename)[1]
        safe_filename = f"{uuid.uuid4()}{ext}"
        file_path = os.path.join(UPLOAD_DIR, safe_filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        return {"filename": safe_filename, "original_name": file.filename}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/query")
async def query_data(request: QueryRequest):
    file_path = os.path.join(UPLOAD_DIR, request.filename)
    if not os.path.exists(file_path):
        raise HTTPException(status_code=404, detail="File not found")
    
    # Generate SQL
    sql = engine.generate_sql(request.question, file_path)
    if not sql:
        raise HTTPException(status_code=500, detail="Failed to generate SQL")
        
    # Execute SQL
    df = engine.execute_query(sql, file_path)
    if df is None:
        raise HTTPException(status_code=400, detail="Failed to execute query")
        
    # Generate explanation
    explanation, chart_type = engine.generate_explanation(request.question, sql, df)
    
    # Convert dataframe to records
    data = df.to_dict(orient="records")
    
    return {
        "answer": explanation,
        "sql": sql,
        "data": data,
        "chartType": chart_type
    }
