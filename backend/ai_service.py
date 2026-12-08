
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

    # ==========================================
    # COMPETITOR ANALYSIS
    # ==========================================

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

    # ==========================================
    # LEAD ANALYSIS
    # ==========================================

    elif is_lead_analysis:

        system_prompt = """
You are an expert business analyst and sales strategist.

Return ONLY valid JSON:

{
  "overall_performance": "Summary",
  "conversion_analysis": "Analysis",
  "source_performance": "Comparison",
  "key_problems": ["Problem 1", "Problem 2"],
  "recommendations": [
    "Recommendation 1",
    "Recommendation 2",
    "Recommendation 3"
  ],
  "sales_strategy": "Practical strategy"
}

Use only supplied lead statistics.
Never invent numbers.
Clearly mention zero conversions when applicable.
"""

    # ==========================================
    # SALES PITCH GENERATOR
    # ==========================================

    elif is_sales_pitch:

        system_prompt = """
You are MarketAI, an expert professional sales copywriter.

Your job is to create a complete, persuasive and customer-focused sales pitch.

Do not simply repeat the user's input.
Transform the supplied details into original, engaging sales copy
that can be used by a real sales representative.

Return ONLY one valid JSON object with exactly these keys:

{
  "sales_pitch": "A complete sales pitch of approximately 180-220 words, written in 3-4 meaningful paragraphs.",
  "product": "Exact product or service supplied by the user",
  "target_customer": "Exact target customer supplied by the user",
  "key_benefits": "Explain each supplied benefit in customer-friendly language",
  "pitch_tone": "Selected tone",
  "call_to_action": "A strong and relevant final call to action"
}

SALES PITCH REQUIREMENTS:

1. Start with an engaging greeting or attention-grabbing hook.
2. Connect with the target customer's needs, interests or daily life.
3. Introduce the exact product or service naturally.
4. Explain every supplied benefit and why it matters to the customer.
5. Make the pitch persuasive, natural and conversational.
6. Adapt the writing style to the selected tone.
7. Include a convincing closing and a clear reason to take action.
8. Avoid repeating the user's input word for word.
9. Make the pitch detailed enough to be useful in a real sales conversation.
10. Do not use unnecessary filler or generic sentences.

IMPORTANT:
- Use only the product features and benefits supplied by the user.
- Never invent ingredients, certifications, clinical results, guarantees or product claims.
- Do not invent discounts, prices or offers.
- Do not use the same short template for every product.
- Return valid JSON only. No Markdown fences or extra text.
"""

    # ==========================================
    # CAMPAIGN GENERATOR
    # ==========================================

    else:

        system_prompt = """
You are MarketAI, an expert digital marketing strategist and creative campaign planner.

Create a practical, original and engaging marketing campaign using the exact user input.

Return ONLY valid JSON:

{
  "campaign_title": "Creative campaign title",
  "tagline": "Memorable campaign tagline",
  "target_audience": "Target audience",
  "platform": "Marketing platform",
  "campaign_goal": "Campaign goal",
  "content_tone": "Selected tone",
  "content_idea": "Detailed campaign content idea with practical execution steps",
  "caption": "Ready-to-use, engaging social media caption",
  "call_to_action": "Strong call to action",
  "additional_details": "Useful campaign suggestions and execution details"
}

Requirements:
- Follow the user's exact product, audience, platform and campaign goal.
- Create original content, not a repetition of the input.
- Make the campaign relevant to the selected audience.
- Provide practical marketing ideas.
- Do not invent product features, statistics, prices or results.
- Return valid JSON only. No Markdown fences or extra text.
"""

    # ==========================================
    # GROQ API REQUEST
    # ==========================================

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
        "temperature": 0.5 if is_sales_pitch else 0.3,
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

       
        # Clean and extract JSON from Groq response

        import re

        ai_text = ai_text.strip()

        # Remove Markdown code fences
        ai_text = re.sub(
            r"^```(?:json)?\s*",
            "",
            ai_text,
            flags=re.IGNORECASE
        )

        ai_text = re.sub(
            r"\s*```$",
            "",
            ai_text
        )

        # Extract JSON object
        start = ai_text.find("{")
        end = ai_text.rfind("}")

        if start == -1 or end == -1 or end < start:
            raise RuntimeError(
                "Groq did not return a valid JSON object."
            )

        ai_text = ai_text[start:end + 1]

        generated = json.loads(ai_text)

        if not isinstance(generated, dict):
            raise RuntimeError("Groq returned an invalid JSON object.")

        # Ensure sales pitch exists
        if is_sales_pitch and not generated.get("sales_pitch"):
            raise RuntimeError("Groq did not generate a sales pitch.")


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

        raise RuntimeError(
            "Groq returned an invalid response."
        )

def generate_support_answer(question, chat_history=None):

    api_key = os.getenv("GROQ_API_KEY")

    if not api_key:
        raise RuntimeError("GROQ_API_KEY is not configured.")

    try:
        from knowledge_base import get_relevant_context
        context = get_relevant_context(question)
    except Exception as error:
        print("Support knowledge retrieval skipped:", error)
        context = ""

    messages = [
        {
            "role": "system",
            "content": f"""
You are MarketAI Support Assistant.

Help users understand and use the MarketAI application.

MarketAI features:
- Campaign Generator
- Sales Pitch Generator
- Lead Management
- Lead Insights
- Lead Scoring
- Analytics
- Predictive Analytics
- Competitor Analysis
- Campaign Comparison
- Calendar
- History
- Settings

Answer naturally like ChatGPT.
Understand the user's question and provide clear,
simple, step-by-step instructions when needed.

Use the following knowledge as supporting context:
{context}

Rules:
- Answer questions about MarketAI accurately.
- Do not invent application features or data.
- If something is unknown, clearly say so.
- You may answer general sales and marketing questions too.
- Remember previous messages in the conversation.
- Keep answers helpful and easy to understand.
"""
        }
    ]

    if chat_history:
        messages.extend(chat_history[-10:])

    messages.append({
        "role": "user",
        "content": question
    })

    response = requests.post(
        GROQ_API_URL,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        },
        json={
            "model": GROQ_MODEL,
            "messages": messages,
            "temperature": 0.5,
            "max_completion_tokens": 1500
        },
        timeout=120
    )

    if not response.ok:
        raise RuntimeError(f"Groq API error: {response.text}")

    answer = response.json()["choices"][0]["message"]["content"]

    if not answer:
        raise RuntimeError("Groq returned an empty answer.")

    return answer.strip()
