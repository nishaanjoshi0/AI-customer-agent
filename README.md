# Natural-Language Analyst 🤖📊

An AI-powered data analysis tool that allows you to upload **CSV** or **Excel** files and ask questions in plain English. It uses DuckDB for fast SQL queries and a Large Language Model (Perplexity Sonar-Pro) to explain the results and generate visualizations.

## Features
*   **Natural Language to SQL**: Converts English questions into valid DuckDB SQL queries.
*   **Smart Visualization**: Automatically selects the best chart type (Bar or Line) for your data.
*   **Excel Support**: Automatically converts `.xls` and `.xlsx` files to CSV.
*   **AI Explanations**: Provides detailed, markdown-formatted insights (trends, summaries) alongside the data.
*   **Secure**: Your API key stays local.

---

## Prerequisites
*   **Node.js** (v18 or higher)
*   **Python** (3.10 or higher)
*   **Perplexity API Key** (Search for "Perplexity API" to get one)

---

## 🚀 Quick Start Guide

### 1. Setup Backend (The Brain)
Open a terminal and run:

```bash
cd backend

# Create a virtual environment (optional but recommended)
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure API Key
# Create a file named .env (no name, just extension) inside 'backend'
# Add this line to it:
# OPENAI_API_KEY=pplx-your-key-here
```

**Run the Backend:**
```bash
uvicorn main:app --reload
# Server will start at http://127.0.0.1:8000
```

### 2. Setup Frontend (The Interface)
Open a **new** terminal window and run:

```bash
cd frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```

**Open the App:**
Typically runs at `http://localhost:5173`. Open this link in your browser.

---

## 🛑 Troubleshooting

**"Invalid Model" Error:**
Ensure `backend/services/query_engine.py` has `self.model = "sonar-pro"`.

**"Ambiguous Column" Error:**
The AI sometimes forgets to be specific with table names. Try rephrasing your question or ensure you are using the latest version of the code which has strict prompting rules.

**"ErasableSyntaxOnly" Error:**
Update your `tsconfig.json` files in the frontend folder to remove this unsupported option.

---

## Tech Stack
*   **Frontend**: React, TypeScript, TailwindCSS, Recharts, React-Markdown
*   **Backend**: FastAPI, DuckDB, Pandas, OpenAI Client (Perplexity)
