
import os
import json
import requests
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(dotenv_path=Path(__file__).with_name("api_key.env"))

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "openai/gpt-oss-120b"


def generate_ai_content(prompt):

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise RuntimeError(
            "GROQ_API_KEY is missing. Check Render Environment Variables."
        )

    is_sales_pitch = "Task: Generate a Sales Pitch." in prompt
    is_lead_analysis = "Task: Analyze Leads." in prompt
    is_competitor_analysis = (
        "COMPETITOR INFORMATION:" in prompt
        and "SWOT ANALYSIS" in prompt
    )

    context = ""

    try:
        from knowledge_base import get_relevant_context
        context = get_relevant_context(prompt)
    except Exception as error:
        print("Knowledge retrieval skipped:", error)

    enhanced_prompt = f"""
USER INPUT (Treat these details as the source of truth):
{prompt}

RELEVANT KNOWLEDGE (Use only as supporting information):
{context}

IMPORTANT RULES:
1. Follow the exact business, products and services supplied.
2. Never replace them with unrelated products or services.
3. Do not invent statistics, prices, revenue or market share.
4. Clearly identify assumptions and information gaps.
5. Generate original, relevant and practical recommendations.
"""

    if is_competitor_analysis:
        system_prompt = """
You are MarketAI, an expert competitive intelligence strategist.

Analyze the supplied business and competitor information.

Return ONLY one valid JSON object with exactly these keys:

{
  "executive_summary": "Detailed competitive landscape overview",
  "swot_analysis": {
    "strengths": ["Strength 1", "Strength 2"],
    "weaknesses": ["Weakness 1", "Weakness 2"],
    "opportunities": ["Opportunity 1", "Opportunity 2"],
    "threats": ["Threat 1", "Threat 2"]
  },
  "competitor_profiles": [
    {
      "name": "Competitor name",
      "positioning": "Positioning based on supplied information",
      "strengths": ["Strength 1"],
      "weaknesses": ["Weakness 1"]
    }
  ],
  "competitive_advantages": ["Advantage 1", "Advantage 2"],
  "market_gaps": ["Potential market gap 1", "Potential market gap 2"],
  "pricing_and_product_strategy": "Practical strategy based only on supplied details",
  "marketing_strategy": ["Marketing recommendation 1", "Marketing recommendation 2"],
  "action_plan": {
    "immediate": ["Action 1", "Action 2"],
    "short_term": ["Action 1", "Action 2"],
    "long_term": ["Action 1", "Action 2"]
  },
  "research_limitations": ["Missing information or assumptions"]
}

Rules:
- Use only supplied information as factual evidence.
- Do not invent competitor statistics, revenue, market share, prices or customer counts.
- Label assumptions and possible opportunities clearly.
- Include all supplied competitors in competitor_profiles.
- Return valid JSON only. Do not include Markdown fences or text outside JSON.
"""

    elif is_lead_analysis:
        system_prompt = """
You are an expert business analyst and sales strategist.

Return ONLY valid JSON:
{
  "overall_performance": "Summary",
  "conversion_analysis": "Analysis",
  "source_performance": "Comparison",
  "key_problems": ["Problem 1", "Problem 2"],
  "recommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3"],
  "sales_strategy": "Practical strategy"
}

Use only supplied lead statistics. Never invent numbers.
Clearly mention zero conversions when applicable.
"""

    elif is_sales_pitch:
        system_prompt = """
You are a professional sales copywriter.

Create a personalized sales pitch using the exact user input.

Return ONLY valid JSON:
{
  "sales_pitch": "Complete personalized sales pitch",
  "product": "Exact product or service supplied by user",
  "target_customer": "Exact target customer supplied by user",
  "key_benefits": "Supplied key benefits",
  "pitch_tone": "Selected tone",
  "call_to_action": "Relevant call to action"
}

Never substitute an unrelated product or invent product features.
"""

    else:
        system_prompt = """
You are an expert digital marketing strategist.

Return ONLY valid JSON:
{
  "campaign_title": "Campaign title",
  "tagline": "Creative tagline",
  "target_audience": "Target audience",
  "platform": "Marketing platform",
  "campaign_goal": "Campaign goal",
  "content_tone": "Content tone",
  "content_idea": "Detailed content idea",
  "caption": "Ready-to-use social media caption",
  "call_to_action": "Call to action",
  "additional_details": "Additional details"
}

Follow the user's exact product, audience, platform and campaign goal.
"""

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": enhanced_prompt}
        ],
        "temperature": 0.3,
        "max_completion_tokens": 2500
    }

    try:
        response = requests.post(
            GROQ_API_URL,
            headers=headers,
            json=payload,
            timeout=120
        )

        if not response.ok:
            raise RuntimeError(
                f"Groq API error ({response.status_code}): {response.text}"
            )

        result = response.json()
        ai_text = result["choices"][0]["message"]["content"]

        if not ai_text:
            raise RuntimeError("Groq returned an empty response.")

        # Handle optional Markdown code fences
        ai_text = ai_text.strip()

        if ai_text.startswith("```"):
            ai_text = ai_text.split("\n", 1)[-1]
            if ai_text.endswith("```"):
                ai_text = ai_text[:-3].strip()

        generated = json.loads(ai_text)
        generated["mode"] = "Groq Cloud - AI Generated"

        return generated

    except requests.exceptions.Timeout:
        raise RuntimeError(
            "Groq API request timed out. Please try again."
        )

    except requests.exceptions.RequestException as error:
        raise RuntimeError(
            f"Unable to connect to Groq API: {error}"
        )

    except json.JSONDecodeError:
        raise RuntimeError(
            "Groq returned invalid JSON. Please try generating again."
        )

    except (KeyError, IndexError, TypeError):
        raise RuntimeError("Groq returned an invalid response.")
