
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import sqlite3

from ai_service import generate_ai_content


# --------------------------------------------------
# INITIALIZE APPLICATION
# --------------------------------------------------

app = FastAPI(
    title="MarketAI Backend",
    description="AI-powered Sales and Marketing Assistant",
    version="2.0.1"
)


# --------------------------------------------------
# CORS CONFIGURATION - FIXED
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://market-bv5qrmktu-market-ai3.vercel.app",
        "https://market-ai-blue.vercel.app",
    ],
    allow_origin_regex=r"https://.*-market-ai3\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# DATABASE CONFIGURATION
# --------------------------------------------------

DATABASE = "marketai.db"


def get_db():
    return sqlite3.connect(DATABASE)


def create_tables():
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

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS competitors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            website TEXT DEFAULT '',
            industry TEXT DEFAULT '',
            products TEXT DEFAULT '',
            pricing TEXT DEFAULT '',
            strengths TEXT DEFAULT '',
            weaknesses TEXT DEFAULT '',
            notes TEXT DEFAULT '',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


create_tables()


# --------------------------------------------------
# REQUEST MODELS
# --------------------------------------------------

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


class CompetitorCreate(BaseModel):
    name: str
    website: str = ""
    industry: str = ""
    products: str = ""
    pricing: str = ""
    strengths: str = ""
    weaknesses: str = ""
    notes: str = ""


class CompetitorUpdate(BaseModel):
    name: str
    website: str = ""
    industry: str = ""
    products: str = ""
    pricing: str = ""
    strengths: str = ""
    weaknesses: str = ""
    notes: str = ""


class CompetitorAnalysisRequest(BaseModel):
    business_name: str
    business_description: str
    competitor_ids: list[int] = Field(default_factory=list)


# --------------------------------------------------
# HOME API
# --------------------------------------------------

@app.get("/")
def home():
    return {
        "message": "Welcome to MarketAI Backend!",
        "status": "Running"
    }


# --------------------------------------------------
# HEALTH CHECK
# --------------------------------------------------

@app.get("/health")
def health():
    return {"status": "healthy"}


# --------------------------------------------------
# LEAD MANAGEMENT APIs
# --------------------------------------------------

@app.get("/api/leads")
def get_leads():
    connection = get_db()
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    cursor.execute("SELECT * FROM leads")
    leads = [dict(row) for row in cursor.fetchall()]

    connection.close()
    return leads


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
        raise HTTPException(status_code=404, detail="Lead not found")

    return {"message": "Lead status updated successfully"}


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
        raise HTTPException(status_code=404, detail="Lead not found")

    return {"message": "Lead deleted successfully"}


# --------------------------------------------------
# LEAD INSIGHTS API
# --------------------------------------------------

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
        status: count for status, count in cursor.fetchall()
    }

    cursor.execute("""
        SELECT source, COUNT(*)
        FROM leads
        GROUP BY source
    """)

    source_data = {
        source: count for source, count in cursor.fetchall()
    }

    connection.close()

    converted = status_data.get("Converted", 0)
    conversion_rate = round((converted / total) * 100, 2) if total else 0

    return {
        "total_leads": total,
        "new_leads": status_data.get("New", 0),
        "contacted_leads": status_data.get("Contacted", 0),
        "converted_leads": converted,
        "conversion_rate": conversion_rate,
        "status_distribution": status_data,
        "source_distribution": source_data
    }


# --------------------------------------------------
# ANALYTICS API
# --------------------------------------------------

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
            "conversion_rate": round((row[2] / row[1]) * 100, 2) if row[1] else 0
        }
        for row in cursor.fetchall()
    ]

    connection.close()

    conversion_rate = round(
        (converted_leads / total_leads) * 100, 2
    ) if total_leads else 0

    return {
        "total_leads": total_leads,
        "new_leads": new_leads,
        "contacted_leads": contacted_leads,
        "converted_leads": converted_leads,
        "conversion_rate": conversion_rate,
        "source_performance": source_performance
    }


# --------------------------------------------------
# AI LEAD ANALYSIS API
# --------------------------------------------------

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
    conversion_rate = round((converted / total) * 100, 2)

    lead_summary = f"""
    Total Leads: {total}
    Lead Status Distribution: {status_data}
    Lead Source Distribution: {source_data}
    Conversion Rate: {conversion_rate}%
    User Question: {request.question}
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
        raise HTTPException(status_code=500, detail=str(error))


# --------------------------------------------------
# AI CONTENT GENERATION API
# --------------------------------------------------

@app.post("/api/generate")
def generate_content(request: AIRequest):
    try:
        result = generate_ai_content(request.prompt)

        return {
            "success": True,
            "result": result
        }

    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))


# ==================================================
# COMPETITOR ANALYSIS MODULE
# ==================================================

@app.get("/api/competitors")
def get_competitors():
    connection = get_db()
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    cursor.execute("""
        SELECT * FROM competitors
        ORDER BY created_at DESC
    """)

    competitors = [dict(row) for row in cursor.fetchall()]

    connection.close()
    return competitors


@app.post("/api/competitors")
def add_competitor(competitor: CompetitorCreate):
    if not competitor.name.strip():
        raise HTTPException(
            status_code=400,
            detail="Competitor name is required."
        )

    connection = get_db()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO competitors (
            name, website, industry, products, pricing,
            strengths, weaknesses, notes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        competitor.name.strip(),
        competitor.website,
        competitor.industry,
        competitor.products,
        competitor.pricing,
        competitor.strengths,
        competitor.weaknesses,
        competitor.notes
    ))

    connection.commit()
    competitor_id = cursor.lastrowid
    connection.close()

    return {
        "success": True,
        "message": "Competitor added successfully.",
        "id": competitor_id
    }


@app.put("/api/competitors/{competitor_id}")
def update_competitor(
    competitor_id: int,
    competitor: CompetitorUpdate
):
    connection = get_db()
    cursor = connection.cursor()

    cursor.execute("""
        UPDATE competitors
        SET name = ?, website = ?, industry = ?, products = ?,
            pricing = ?, strengths = ?, weaknesses = ?, notes = ?
        WHERE id = ?
    """, (
        competitor.name.strip(),
        competitor.website,
        competitor.industry,
        competitor.products,
        competitor.pricing,
        competitor.strengths,
        competitor.weaknesses,
        competitor.notes,
        competitor_id
    ))

    updated = cursor.rowcount
    connection.commit()
    connection.close()

    if updated == 0:
        raise HTTPException(
            status_code=404,
            detail="Competitor not found."
        )

    return {
        "success": True,
        "message": "Competitor updated successfully."
    }


@app.delete("/api/competitors/{competitor_id}")
def delete_competitor(competitor_id: int):
    connection = get_db()
    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM competitors WHERE id = ?",
        (competitor_id,)
    )

    deleted = cursor.rowcount
    connection.commit()
    connection.close()

    if deleted == 0:
        raise HTTPException(
            status_code=404,
            detail="Competitor not found."
        )

    return {
        "success": True,
        "message": "Competitor deleted successfully."
    }


# --------------------------------------------------
# GROQ-POWERED COMPETITOR ANALYSIS
# --------------------------------------------------

@app.post("/api/competitor-analysis")
def analyze_competitors(request: CompetitorAnalysisRequest):
    connection = get_db()
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    if request.competitor_ids:
        placeholders = ",".join("?" for _ in request.competitor_ids)

        cursor.execute(
            f"""
            SELECT * FROM competitors
            WHERE id IN ({placeholders})
            """,
            request.competitor_ids
        )
    else:
        cursor.execute("SELECT * FROM competitors")

    competitors = [dict(row) for row in cursor.fetchall()]
    connection.close()

    if not competitors:
        raise HTTPException(
            status_code=404,
            detail="Please add at least one competitor before analysis."
        )

    competitor_information = ""

    for index, competitor in enumerate(competitors, start=1):
        competitor_information += f"""
        Competitor {index}:
        Name: {competitor['name']}
        Website: {competitor['website']}
        Industry: {competitor['industry']}
        Products/Services: {competitor['products']}
        Pricing: {competitor['pricing']}
        Known Strengths: {competitor['strengths']}
        Known Weaknesses: {competitor['weaknesses']}
        Additional Notes: {competitor['notes']}
        """

    prompt = f"""
    You are MarketAI, an expert business and competitive intelligence
    strategist.

    Analyze the following business and its competitors.

    OUR BUSINESS:
    Name: {request.business_name}
    Description: {request.business_description}

    COMPETITOR INFORMATION:
    {competitor_information}

    Prepare a detailed professional competitor analysis with these sections:

    1. EXECUTIVE SUMMARY
    Give an overview of the competitive landscape.

    2. SWOT ANALYSIS
    Analyze our business:
    - Strengths
    - Weaknesses
    - Opportunities
    - Threats

    3. COMPETITOR PROFILES
    Explain each competitor's positioning using the supplied information.

    4. COMPETITIVE ADVANTAGES
    Identify possible areas where our business can differentiate itself.

    5. MARKET GAPS
    Identify potential opportunities that appear underserved.

    6. PRICING AND PRODUCT STRATEGY
    Provide suggestions based on the information supplied.
    Do not assume unknown prices or product details.

    7. MARKETING STRATEGY
    Suggest practical marketing approaches to compete effectively.

    8. ACTION PLAN
    Provide immediate, short-term and long-term recommendations.

    IMPORTANT RULES:
    - Use the supplied information as the factual basis.
    - Do not invent competitor statistics, revenue, market share,
      customer counts, prices or website findings.
    - Clearly label assumptions and possible opportunities.
    - If information is missing, state that more research is needed.
    - Provide practical, specific and professional recommendations.
    """

    try:
        result = generate_ai_content(prompt)

        return {
            "success": True,
            "mode": "Groq Cloud - AI Competitor Analysis",
            "competitors_analyzed": len(competitors),
            "competitors": [
                {
                    "id": item["id"],
                    "name": item["name"]
                }
                for item in competitors
            ],
            "analysis": result
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Competitor analysis failed: {str(error)}"
        )
