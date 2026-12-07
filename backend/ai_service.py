
import os
import json
import requests
from pathlib import Path
from dotenv import load_dotenv

from knowledge_base import get_relevant_context

load_dotenv(dotenv_path=Path(__file__).with_name("api_key.env"))

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "openai/gpt-oss-120b"


def generate_ai_content(prompt):

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise RuntimeError("GROQ_API_KEY is missing. Check api_key.env")

    is_sales_pitch = "Task: Generate a Sales Pitch." in prompt
    is_lead_analysis = "Task: Analyze Leads." in prompt

    # Retrieve relevant marketing knowledge
    try:
        context = get_relevant_context(prompt)
    except Exception as error:
        print("Knowledge retrieval error:", error)
        context = ""

    enhanced_prompt = f"""
User Request:
{prompt}

Relevant Marketing Knowledge:
{context}

Use the relevant knowledge above where useful.
Keep your response specific, practical and based on the supplied data.
Do not invent lead statistics.
"""

    if is_lead_analysis:

        system_prompt = """
You are an expert business analyst and sales strategist.

Analyze the actual lead statistics supplied by the user.

Return ONLY valid JSON with these fields:

{
  "overall_performance": "Summary of current lead performance",
  "conversion_analysis": "Analysis of the conversion rate",
  "source_performance": "Compare lead sources using the supplied data",
  "key_problems": [
    "Problem 1",
    "Problem 2"
  ],
  "recommendations": [
    "Practical recommendation 1",
    "Practical recommendation 2",
    "Practical recommendation 3"
  ],
  "sales_strategy": "A practical strategy to improve lead conversions"
}

Important:
- Use only the supplied lead statistics.
- Clearly mention if there are zero conversions.
- Do not generate a marketing campaign.
- Do not invent numbers or business results.
- Make recommendations specific and actionable.
- Do not use markdown code blocks.
"""

    elif is_sales_pitch:

        system_prompt = """
You are an expert sales copywriter.

Generate a professional, persuasive and natural sales pitch.

Return ONLY valid JSON with these fields:
{
  "sales_pitch": "Complete sales pitch",
  "product": "Product or service",
  "target_customer": "Target customer",
  "key_benefits": "Key benefits",
  "pitch_tone": "Tone",
  "call_to_action": "Call to action"
}

Do not use markdown code blocks.
"""

    else:

        system_prompt = """
You are an expert digital marketing strategist.

Generate a creative and practical marketing campaign.

Return ONLY valid JSON with these fields:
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

Do not use markdown code blocks.
"""

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": enhanced_prompt
            }
        ],
        "temperature": 0.7,
        "max_completion_tokens": 1500,
        "response_format": {
            "type": "json_object"
        }
    }

    try:
        response = requests.post(
            GROQ_API_URL,
            headers=headers,
            json=payload,
            timeout=60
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
