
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
        raise RuntimeError("GROQ_API_KEY is missing. Check Render Environment Variables.")

    is_sales_pitch = "Task: Generate a Sales Pitch." in prompt
    is_lead_analysis = "Task: Analyze Leads." in prompt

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
1. Follow the exact product/service entered by the user.
2. Never replace it with another product or service.
3. Follow the exact target customer and key benefits provided.
4. Do not introduce unrelated products, features, prices or claims.
5. If a detail is not provided, do not invent specific facts.
6. Generate original, relevant and practical content.
"""

    if is_lead_analysis:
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

Your task is to create a personalized sales pitch using the user's exact input.

STRICT REQUIREMENTS:
- The Product / Service must match the user's input exactly.
- The pitch must be about that product/service from beginning to end.
- Address the specified target customer.
- Include the supplied key benefits naturally.
- Follow the selected pitch tone.
- Never substitute a smartwatch or any unrelated product unless explicitly requested.
- Do not invent product features or factual claims.

Return ONLY valid JSON:
{
  "sales_pitch": "Complete personalized sales pitch",
  "product": "Exact product or service supplied by user",
  "target_customer": "Exact target customer supplied by user",
  "key_benefits": "Supplied key benefits",
  "pitch_tone": "Selected tone",
  "call_to_action": "Relevant call to action"
}
"""

    else:
        system_prompt = """
You are an expert digital marketing strategist.

Follow the user's exact product, audience, platform and campaign goal.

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
        "temperature": 0.4,
        "max_completion_tokens": 1500,
        "response_format": {"type": "json_object"}
    }

    try:
        response = requests.post(
            GROQ_API_URL,
            headers=headers,
            json=payload,
            timeout=90
        )

        if not response.ok:
            raise RuntimeError(
                f"Groq API error ({response.status_code}): {response.text}"
            )

        result = response.json()
        ai_text = result["choices"][0]["message"]["content"]

        generated = json.loads(ai_text)
        generated["mode"] = "Groq Cloud - AI Generated"

        return generated

    except requests.exceptions.Timeout:
        raise RuntimeError("Groq API request timed out. Please try again.")

    except requests.exceptions.RequestException as error:
        raise RuntimeError(f"Unable to connect to Groq API: {error}")

    except (KeyError, IndexError, json.JSONDecodeError):
        raise RuntimeError("Groq returned an invalid response.")
