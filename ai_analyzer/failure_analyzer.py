import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)


def analyze_failure(error_message):

    prompt = f"""
    You are an expert Playwright QA Automation Engineer.

    Our project uses:
    - Python
    - Playwright
    - Pytest

    Analyze this test failure:

    {error_message}

    Provide:

    1. Failure explanation
    2. Possible root cause
    3. Debugging steps
    4. Recommended fix using ONLY Playwright Python code.

    Do not use Selenium or WebDriver.
    If the available information is insufficient,
    clearly mention what needs verification.
    """

    response = client.chat.completions.create(
        model="openai/gpt-oss-120b",
        messages=[
            {
                "role": "user",
                "content": prompt
            }
        ],
        temperature=0.2
    )

    return response.choices[0].message.content