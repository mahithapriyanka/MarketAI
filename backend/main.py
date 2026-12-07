
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sqlite3

from ai_service import generate_ai_content


# Initialize FastAPI
app = FastAPI(
    title="MarketAI Backend",
    description="AI-powered Sales and Marketing Assistant",
    version="1.0.0"
)


# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://market-bv5qrmktu-market-ai3.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Database Configuration
DATABASE = "marketai.db"


def get_db():
    return sqlite3.connect(DATABASE)


# Create Database Table
def create_table():
    connection = get_db()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS leads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            source TEXT DEFAULT 'Website',
            status TEXT DEFAULT 'New'
        )
    """)

    connection.commit()
    connection.close()


create_table()


# Request Models
class LeadCreate(BaseModel):
    name: str
    email: str
    source: str = "Website"
    status: str = "New"


class LeadUpdate(BaseModel):
    status: str


class AIRequest(BaseModel):
    prompt: str


class LeadAnalysisRequest(BaseModel):
    question: str = "Analyze my leads and provide business recommendations."


# Home API
@app.get("/")
def home():
    return {
        "message": "Welcome to MarketAI Backend!",
        "status": "Running"
    }


# Health Check API
@app.get("/health")
def health():
    return {"status": "healthy"}


# Get All Leads
@app.get("/api/leads")
def get_leads():
    connection = get_db()
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    cursor.execute("SELECT * FROM leads")

    leads = [dict(row) for row in cursor.fetchall()]

    connection.close()

    return leads


# Add New Lead
@app.post("/api/leads")
def create_lead(lead: LeadCreate):
    connection = get_db()
    cursor = connection.cursor()

    cursor.execute(
        """
        INSERT INTO leads (name, email, source, status)
        VALUES (?, ?, ?, ?)
        """,
        (lead.name, lead.email, lead.source, lead.status)
    )

    connection.commit()
    lead_id = cursor.lastrowid
    connection.close()

    return {
        "message": "Lead added successfully",
        "id": lead_id
    }


# Update Lead
@app.put("/api/leads/{lead_id}")
def update_lead(lead_id: int, lead: LeadUpdate):
    connection = get_db()
    cursor = connection.cursor()

    cursor.execute(
        "UPDATE leads SET status = ? WHERE id = ?",
        (lead.status, lead_id)
    )

    updated = cursor.rowcount

    connection.commit()
    connection.close()

    if updated == 0:
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    return {"message": "Lead status updated successfully"}


# Delete Lead
@app.delete("/api/leads/{lead_id}")
def delete_lead(lead_id: int):
    connection = get_db()
    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM leads WHERE id = ?",
        (lead_id,)
    )

    deleted = cursor.rowcount

    connection.commit()
    connection.close()

    if deleted == 0:
        raise HTTPException(
            status_code=404,
            detail="Lead not found"
        )

    return {"message": "Lead deleted successfully"}


# Lead Insights API
@app.get("/api/lead-insights")
def lead_insights():
    connection = get_db()
    cursor = connection.cursor()

    cursor.execute("SELECT COUNT(*) FROM leads")
    total = cursor.fetchone()[0]

    cursor.execute("""
        SELECT status, COUNT(*)
        FROM leads
        GROUP BY status
    """)

    status_data = {
        status: count
        for status, count in cursor.fetchall()
    }

    cursor.execute("""
        SELECT source, COUNT(*)
        FROM leads
        GROUP BY source
    """)

    source_data = {
        source: count
        for source, count in cursor.fetchall()
    }

    connection.close()

    converted = status_data.get("Converted", 0)

    conversion_rate = (
        round((converted / total) * 100, 2)
        if total else 0
    )

    return {
        "total_leads": total,
        "new_leads": status_data.get("New", 0),
        "contacted_leads": status_data.get("Contacted", 0),
        "converted_leads": converted,
        "conversion_rate": conversion_rate,
        "status_distribution": status_data,
        "source_distribution": source_data
    }


# Analytics API
@app.get("/api/analytics")
def get_analytics():
    connection = get_db()
    cursor = connection.cursor()

    cursor.execute("SELECT COUNT(*) FROM leads")
    total_leads = cursor.fetchone()[0]

    cursor.execute("""
        SELECT
            COUNT(CASE WHEN status = 'New' THEN 1 END),
            COUNT(CASE WHEN status = 'Contacted' THEN 1 END),
            COUNT(CASE WHEN status = 'Converted' THEN 1 END)
        FROM leads
    """)

    new_leads, contacted_leads, converted_leads = cursor.fetchone()

    cursor.execute("""
        SELECT
            source,
            COUNT(*) AS total,
            COUNT(CASE WHEN status = 'Converted' THEN 1 END) AS converted
        FROM leads
        GROUP BY source
    """)

    source_performance = [
        {
            "source": row[0],
            "total": row[1],
            "converted": row[2],
            "conversion_rate": round(
                (row[2] / row[1]) * 100, 2
            ) if row[1] else 0
        }
        for row in cursor.fetchall()
    ]

    connection.close()

    conversion_rate = (
        round((converted_leads / total_leads) * 100, 2)
        if total_leads else 0
    )

    return {
        "total_leads": total_leads,
        "new_leads": new_leads,
        "contacted_leads": contacted_leads,
        "converted_leads": converted_leads,
        "conversion_rate": conversion_rate,
        "source_performance": source_performance
    }


# AI Lead Analysis API
@app.post("/api/lead-analysis")
def ai_lead_analysis(request: LeadAnalysisRequest):

    connection = get_db()
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    cursor.execute("SELECT * FROM leads")
    leads = [dict(row) for row in cursor.fetchall()]

    connection.close()

    if not leads:
        raise HTTPException(
            status_code=404,
            detail="No leads available for analysis. Please add leads first."
        )

    total = len(leads)

    status_data = {}
    source_data = {}

    for lead in leads:
        status = lead["status"]
        source = lead["source"]

        status_data[status] = status_data.get(status, 0) + 1
        source_data[source] = source_data.get(source, 0) + 1

    converted = status_data.get("Converted", 0)

    conversion_rate = round(
        (converted / total) * 100, 2
    )

    lead_summary = f"""
    Total Leads: {total}

    Lead Status Distribution:
    {status_data}

    Lead Source Distribution:
    {source_data}

    Conversion Rate: {conversion_rate}%

    User Question:
    {request.question}
    """

    prompt = f"""
    Task: Analyze Leads.

    Analyze the following real business lead data:

    {lead_summary}

    Provide:
    1. Overall lead performance.
    2. Lead conversion analysis.
    3. Lead source performance.
    4. Problems or weaknesses.
    5. Actionable recommendations to improve conversions.
    6. A practical sales strategy.

    Do not invent statistics.
    Use only the supplied database information.
    Clearly mention when there is insufficient data.
    """

    try:
        result = generate_ai_content(prompt)

        return {
            "success": True,
            "mode": "Groq Cloud - RAG AI Analysis",
            "lead_statistics": {
                "total_leads": total,
                "conversion_rate": conversion_rate,
                "status_distribution": status_data,
                "source_distribution": source_data
            },
            "analysis": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )


# AI Content Generation API
@app.post("/api/generate")
def generate_content(request: AIRequest):
    try:
        result = generate_ai_content(request.prompt)

        return {
            "success": True,
            "result": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
