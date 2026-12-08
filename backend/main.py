
import sqlite3
import os
import json
import time
import hmac
import hashlib
import base64
import secrets
from ai_service import generate_support_answer

from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from ai_service import generate_ai_content


# ==================================================
# INITIALIZE APPLICATION
# ==================================================

app = FastAPI(
    title="MarketAI Backend",
    description="AI-powered Sales and Marketing Assistant",
    version="3.3.0"
)


# ==================================================
# CORS CONFIGURATION
# ==================================================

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


# ==================================================
# DATABASE CONFIGURATION
# ==================================================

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

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS support_messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL,
            subject TEXT NOT NULL,
            message TEXT NOT NULL,
            status TEXT DEFAULT 'Pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS sales_pitches (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            product TEXT NOT NULL,
            customer TEXT NOT NULL,
            benefits TEXT NOT NULL,
            tone TEXT NOT NULL,
            pitch TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS campaigns (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            campaign_title TEXT NOT NULL,
            product TEXT DEFAULT '',
            audience TEXT DEFAULT '',
            platform TEXT DEFAULT '',
            goal TEXT DEFAULT '',
            campaign_data TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # MARKETING CALENDAR TABLE
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS marketing_calendar (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            platform TEXT NOT NULL,
            date TEXT NOT NULL,
            time TEXT NOT NULL,
            type TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Planned',
            description TEXT DEFAULT '',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


create_tables()


# ==================================================
# REQUEST MODELS
# ==================================================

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


class SalesPitchCreate(BaseModel):
    product: str = Field(min_length=1)
    customer: str = Field(min_length=1)
    benefits: str = Field(min_length=1)
    tone: str = Field(min_length=1)
    pitch: str = Field(min_length=1)


class CampaignCreate(BaseModel):
    campaign_title: str = Field(min_length=1)
    product: str = ""
    audience: str = ""
    platform: str = ""
    goal: str = ""
    campaign_data: dict


class MarketingCalendarCreate(BaseModel):
    title: str = Field(min_length=1)
    platform: str
    date: str
    time: str
    type: str
    status: str = "Planned"
    description: str = ""


class MarketingCalendarUpdate(BaseModel):
    title: str = Field(min_length=1)
    platform: str
    date: str
    time: str
    type: str
    status: str = "Planned"
    description: str = ""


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


class SupportMessageCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=150)
    subject: str = Field(min_length=3, max_length=200)
    message: str = Field(min_length=5, max_length=3000)


class SupportMessageStatusUpdate(BaseModel):
    status: str


class AdminLoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=100)
    password: str = Field(min_length=1, max_length=200)


# ==================================================
# ADMIN AUTHENTICATION
# ==================================================

TOKEN_EXPIRY = 8 * 60 * 60


def create_admin_token(username: str):
    secret = os.getenv("ADMIN_SECRET_KEY")

    if not secret:
        raise HTTPException(
            status_code=503,
            detail="Admin authentication is not configured."
        )

    payload = {
        "username": username,
        "expires": int(time.time()) + TOKEN_EXPIRY
    }

    encoded = base64.urlsafe_b64encode(
        json.dumps(payload).encode()
    ).decode().rstrip("=")

    signature = hmac.new(
        secret.encode(),
        encoded.encode(),
        hashlib.sha256
    ).hexdigest()

    return f"{encoded}.{signature}"


def require_admin(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=401,
            detail="Admin login required."
        )

    token = authorization[len("Bearer "):].strip()

    try:
        encoded, received_signature = token.split(".", 1)

        secret = os.getenv("ADMIN_SECRET_KEY")
        configured_username = os.getenv("ADMIN_USERNAME")

        if not secret or not configured_username:
            raise ValueError("Admin authentication is not configured.")

        expected_signature = hmac.new(
            secret.encode(),
            encoded.encode(),
            hashlib.sha256
        ).hexdigest()

        if not hmac.compare_digest(
            received_signature,
            expected_signature
        ):
            raise ValueError("Invalid token signature.")

        padded = encoded + "=" * (-len(encoded) % 4)

        payload = json.loads(
            base64.urlsafe_b64decode(padded)
        )

        if payload.get("expires", 0) < int(time.time()):
            raise ValueError("Token expired.")

        if not hmac.compare_digest(
            str(payload.get("username", "")),
            configured_username
        ):
            raise ValueError("Invalid admin user.")

        return configured_username

    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired admin session."
        )


@app.post("/api/admin/login")
def admin_login(request: AdminLoginRequest):
    admin_username = os.getenv("ADMIN_USERNAME")
    admin_password = os.getenv("ADMIN_PASSWORD")

    if not admin_username or not admin_password:
        raise HTTPException(
            status_code=503,
            detail="Admin credentials are not configured."
        )

    username_valid = secrets.compare_digest(
        request.username,
        admin_username
    )

    password_valid = secrets.compare_digest(
        request.password,
        admin_password
    )

    if not username_valid or not password_valid:
        raise HTTPException(
            status_code=401,
            detail="Incorrect username or password."
        )

    return {
        "success": True,
        "access_token": create_admin_token(admin_username),
        "token_type": "bearer",
        "expires_in": TOKEN_EXPIRY
    }


@app.get("/api/admin/me")
def verify_admin(admin: str = Depends(require_admin)):
    return {
        "authenticated": True,
        "username": admin
    }


# ==================================================
# HOME AND HEALTH
# ==================================================

@app.get("/")
def home():
    return {
        "message": "Welcome to MarketAI Backend!",
        "status": "Running"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


# ==================================================
# LEAD MANAGEMENT APIs
# ==================================================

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


# ==================================================
# LEAD INSIGHTS API
# ==================================================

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
    conversion_rate = round(
        (converted / total) * 100, 2
    ) if total else 0

    return {
        "total_leads": total,
        "new_leads": status_data.get("New", 0),
        "contacted_leads": status_data.get("Contacted", 0),
        "converted_leads": converted,
        "conversion_rate": conversion_rate,
        "status_distribution": status_data,
        "source_distribution": source_data
    }


# ==================================================
# ANALYTICS API
# ==================================================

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


# ==================================================
# AI LEAD ANALYSIS API
# ==================================================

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


# ==================================================
# AI CONTENT GENERATION API
# ==================================================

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
# CAMPAIGN MANAGEMENT APIs
# ==================================================

@app.post("/api/campaigns")
def save_campaign(request: CampaignCreate):
    connection = get_db()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            INSERT INTO campaigns (
                campaign_title,
                product,
                audience,
                platform,
                goal,
                campaign_data
            )
            VALUES (?, ?, ?, ?, ?, ?)
        """, (
            request.campaign_title.strip(),
            request.product.strip(),
            request.audience.strip(),
            request.platform.strip(),
            request.goal.strip(),
            json.dumps(request.campaign_data)
        ))

        connection.commit()
        campaign_id = cursor.lastrowid

        return {
            "success": True,
            "message": "Campaign saved successfully.",
            "id": campaign_id
        }

    finally:
        connection.close()


@app.get("/api/campaigns")
def get_campaigns():
    connection = get_db()
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    try:
        cursor.execute("""
            SELECT * FROM campaigns
            ORDER BY created_at DESC, id DESC
        """)

        campaigns = []

        for row in cursor.fetchall():
            campaign = dict(row)

            try:
                campaign["campaign_data"] = json.loads(
                    campaign["campaign_data"]
                )
            except (json.JSONDecodeError, TypeError):
                campaign["campaign_data"] = {}

            campaigns.append(campaign)

        return campaigns

    finally:
        connection.close()


@app.delete("/api/campaigns/{campaign_id}")
def delete_campaign(campaign_id: int):
    connection = get_db()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "DELETE FROM campaigns WHERE id = ?",
            (campaign_id,)
        )

        deleted = cursor.rowcount
        connection.commit()

        if deleted == 0:
            raise HTTPException(
                status_code=404,
                detail="Campaign not found."
            )

        return {
            "success": True,
            "message": "Campaign deleted successfully."
        }

    finally:
        connection.close()


# ==================================================
# MARKETING CALENDAR APIs
# ==================================================

@app.get("/api/marketing-calendar")
def get_marketing_calendar():
    connection = get_db()
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    try:
        cursor.execute("""
            SELECT * FROM marketing_calendar
            ORDER BY date ASC, time ASC, id DESC
        """)

        events = [dict(row) for row in cursor.fetchall()]
        return events

    finally:
        connection.close()


@app.post("/api/marketing-calendar")
def create_marketing_calendar_event(
    request: MarketingCalendarCreate
):
    if request.status not in ["Planned", "In Progress", "Completed"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid calendar event status."
        )

    connection = get_db()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            INSERT INTO marketing_calendar (
                title, platform, date, time, type, status, description
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            request.title.strip(),
            request.platform.strip(),
            request.date,
            request.time,
            request.type.strip(),
            request.status,
            request.description.strip()
        ))

        connection.commit()
        event_id = cursor.lastrowid

        return {
            "success": True,
            "message": "Calendar event created successfully.",
            "id": event_id
        }

    finally:
        connection.close()


@app.put("/api/marketing-calendar/{event_id}")
def update_marketing_calendar_event(
    event_id: int,
    request: MarketingCalendarUpdate
):
    if request.status not in ["Planned", "In Progress", "Completed"]:
        raise HTTPException(
            status_code=400,
            detail="Invalid calendar event status."
        )

    connection = get_db()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            UPDATE marketing_calendar
            SET title = ?,
                platform = ?,
                date = ?,
                time = ?,
                type = ?,
                status = ?,
                description = ?
            WHERE id = ?
        """, (
            request.title.strip(),
            request.platform.strip(),
            request.date,
            request.time,
            request.type.strip(),
            request.status,
            request.description.strip(),
            event_id
        ))

        updated = cursor.rowcount
        connection.commit()

        if updated == 0:
            raise HTTPException(
                status_code=404,
                detail="Calendar event not found."
            )

        return {
            "success": True,
            "message": "Calendar event updated successfully."
        }

    finally:
        connection.close()


@app.delete("/api/marketing-calendar/{event_id}")
def delete_marketing_calendar_event(event_id: int):
    connection = get_db()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "DELETE FROM marketing_calendar WHERE id = ?",
            (event_id,)
        )

        deleted = cursor.rowcount
        connection.commit()

        if deleted == 0:
            raise HTTPException(
                status_code=404,
                detail="Calendar event not found."
            )

        return {
            "success": True,
            "message": "Calendar event deleted successfully."
        }

    finally:
        connection.close()


# ==================================================
# SALES PITCH MANAGEMENT APIs
# ==================================================

@app.post("/api/sales-pitches")
def save_sales_pitch(request: SalesPitchCreate):
    connection = get_db()
    cursor = connection.cursor()

    try:
        cursor.execute("""
            INSERT INTO sales_pitches (
                product, customer, benefits, tone, pitch
            )
            VALUES (?, ?, ?, ?, ?)
        """, (
            request.product.strip(),
            request.customer.strip(),
            request.benefits.strip(),
            request.tone.strip(),
            request.pitch.strip()
        ))

        connection.commit()
        pitch_id = cursor.lastrowid

        return {
            "success": True,
            "message": "Sales pitch saved successfully.",
            "id": pitch_id
        }

    finally:
        connection.close()


@app.get("/api/sales-pitches")
def get_sales_pitches():
    connection = get_db()
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    try:
        cursor.execute("""
            SELECT * FROM sales_pitches
            ORDER BY created_at DESC, id DESC
        """)

        pitches = [dict(row) for row in cursor.fetchall()]
        return pitches

    finally:
        connection.close()


@app.delete("/api/sales-pitches/{pitch_id}")
def delete_sales_pitch(pitch_id: int):
    connection = get_db()
    cursor = connection.cursor()

    try:
        cursor.execute(
            "DELETE FROM sales_pitches WHERE id = ?",
            (pitch_id,)
        )

        deleted = cursor.rowcount
        connection.commit()

        if deleted == 0:
            raise HTTPException(
                status_code=404,
                detail="Sales pitch not found."
            )

        return {
            "success": True,
            "message": "Sales pitch deleted successfully."
        }

    finally:
        connection.close()


# ==================================================
# COMPETITOR MANAGEMENT APIs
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


# ==================================================
# GROQ-POWERED COMPETITOR ANALYSIS
# ==================================================


@app.post("/api/competitor-analysis")
def analyze_competitors(request: CompetitorAnalysisRequest):
    connection = get_db()
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    # Create analysis history table if it does not exist
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS competitor_analysis_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            business_name TEXT,
            business_description TEXT,
            competitors TEXT,
            analysis TEXT,
            mode TEXT,
            created_at TEXT DEFAULT (datetime('now', 'localtime'))
        )
    """)

    if request.competitor_ids:
        placeholders = ",".join("?" for _ in request.competitor_ids)
        cursor.execute(
            f"SELECT * FROM competitors WHERE id IN ({placeholders})",
            request.competitor_ids
        )
    else:
        cursor.execute("SELECT * FROM competitors")

    competitors = [dict(row) for row in cursor.fetchall()]

    if not competitors:
        connection.close()
        raise HTTPException(
            status_code=404,
            detail="Please add at least one competitor before analysis."
        )

    competitor_information = ""

    for index, competitor in enumerate(competitors, start=1):
        competitor_information += f"""
        Competitor {index}:
        Name: {competitor.get('name', '')}
        Website: {competitor.get('website', '')}
        Industry: {competitor.get('industry', '')}
        Products/Services: {competitor.get('products', '')}
        Pricing: {competitor.get('pricing', '')}
        Known Strengths: {competitor.get('strengths', '')}
        Known Weaknesses: {competitor.get('weaknesses', '')}
        Additional Notes: {competitor.get('notes', '')}
        """

    prompt = f"""
    You are MarketAI, an expert business and competitive intelligence strategist.

    Analyze the following business and its competitors.

    OUR BUSINESS:
    Name: {request.business_name}
    Description: {request.business_description}

    COMPETITOR INFORMATION:
    {competitor_information}

    Prepare a detailed professional competitor analysis with these sections:

    1. EXECUTIVE SUMMARY
    2. SWOT ANALYSIS
    3. COMPETITOR PROFILES
    4. COMPETITIVE ADVANTAGES
    5. MARKET GAPS
    6. PRICING AND PRODUCT STRATEGY
    7. MARKETING STRATEGY
    8. ACTION PLAN

    IMPORTANT RULES:
    - Use supplied information as the factual basis.
    - Do not invent statistics, revenue, market share or customer counts.
    - Clearly label assumptions and possible opportunities.
    - State when more research is needed.
    - Provide practical recommendations.
    """

    try:
        result = generate_ai_content(prompt)

        mode = "Groq Cloud - AI Competitor Analysis"

        # Save complete analysis and competitor details
        cursor.execute("""
            INSERT INTO competitor_analysis_history (
                business_name,
                business_description,
                competitors,
                analysis,
                mode
            )
            VALUES (?, ?, ?, ?, ?)
        """, (
            request.business_name,
            request.business_description,
            json.dumps(competitors),
            json.dumps(result),
            mode
        ))

        connection.commit()
        history_id = cursor.lastrowid
        connection.close()

        return {
            "success": True,
            "history_id": history_id,
            "mode": mode,
            "competitors_analyzed": len(competitors),
            "competitors": [
                {"id": item["id"], "name": item["name"]}
                for item in competitors
            ],
            "analysis": result
        }

    except Exception as error:
        connection.close()
        raise HTTPException(
            status_code=500,
            detail=f"Competitor analysis failed: {str(error)}"
        )


@app.get("/api/competitor-analysis-history")
def get_competitor_analysis_history():
    connection = get_db()
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS competitor_analysis_history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            business_name TEXT,
            business_description TEXT,
            competitors TEXT,
            analysis TEXT,
            mode TEXT,
            created_at TEXT DEFAULT (datetime('now', 'localtime'))
        )
    """)

    cursor.execute("""
        SELECT * FROM competitor_analysis_history
        ORDER BY id DESC
    """)

    records = [dict(row) for row in cursor.fetchall()]
    connection.close()

    for record in records:
        record["competitors"] = json.loads(record["competitors"] or "[]")
        record["analysis"] = json.loads(record["analysis"] or "null")

    return records


@app.delete("/api/competitor-analysis-history/{history_id}")
def delete_competitor_analysis_history(history_id: int):
    connection = get_db()
    cursor = connection.cursor()

    cursor.execute("""
        DELETE FROM competitor_analysis_history
        WHERE id = ?
    """, (history_id,))

    deleted = cursor.rowcount
    connection.commit()
    connection.close()

    if deleted == 0:
        raise HTTPException(
            status_code=404,
            detail="Competitor analysis history not found."
        )

    return {"success": True, "message": "Analysis history deleted."}



# ==================================================
# CONTACT SUPPORT - PUBLIC SUBMISSION
# ==================================================

@app.post("/api/support-messages")
def create_support_message(request: SupportMessageCreate):
    name = request.name.strip()
    email = request.email.strip()
    subject = request.subject.strip()
    message = request.message.strip()

    if not all([name, email, subject, message]):
        raise HTTPException(
            status_code=400,
            detail="All support form fields are required."
        )

    if (
        "@" not in email
        or "." not in email.split("@")[-1]
        or " " in email
    ):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address."
        )

    connection = get_db()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO support_messages (name, email, subject, message)
        VALUES (?, ?, ?, ?)
    """, (name, email, subject, message))

    connection.commit()
    message_id = cursor.lastrowid
    connection.close()

    return {
        "success": True,
        "message": "Your support message has been submitted successfully.",
        "id": message_id
    }


# ==================================================
# ADMIN-ONLY SUPPORT MESSAGE MANAGEMENT
# ==================================================

@app.get("/api/support-messages")
def get_support_messages(admin: str = Depends(require_admin)):
    connection = get_db()
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    cursor.execute("""
        SELECT * FROM support_messages
        ORDER BY created_at DESC
    """)

    messages = [dict(row) for row in cursor.fetchall()]
    connection.close()

    return messages


@app.put("/api/support-messages/{message_id}")
def update_support_message_status(
    message_id: int,
    request: SupportMessageStatusUpdate,
    admin: str = Depends(require_admin)
):
    if request.status not in [
        "Pending",
        "In Progress",
        "Resolved"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid support message status."
        )

    connection = get_db()
    cursor = connection.cursor()

    cursor.execute("""
        UPDATE support_messages
        SET status = ?
        WHERE id = ?
    """, (request.status, message_id))

    updated = cursor.rowcount
    connection.commit()
    connection.close()

    if updated == 0:
        raise HTTPException(
            status_code=404,
            detail="Support message not found."
        )

    return {
        "success": True,
        "message": "Support message status updated successfully."
    }


@app.delete("/api/support-messages/{message_id}")
def delete_support_message(
    message_id: int,
    admin: str = Depends(require_admin)
):
    connection = get_db()
    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM support_messages WHERE id = ?",
        (message_id,)
    )

    deleted = cursor.rowcount
    connection.commit()
    connection.close()

    if deleted == 0:
        raise HTTPException(
            status_code=404,
            detail="Support message not found."
        )

    return {
        "success": True,
        "message": "Support message deleted successfully."
    }
@app.post("/api/support-chat")
def support_chat(payload: dict):
    try:
        question = str(payload.get("question", "")).strip()
        chat_history = payload.get("history", [])

        if not question:
            raise HTTPException(
                status_code=400,
                detail="Please enter a question."
            )

        answer = generate_support_answer(question, chat_history)

        return {
            "answer": answer,
            "mode": "Groq Cloud - AI Generated"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
