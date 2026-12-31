
from pathlib import Path
from datetime import datetime
from uuid import uuid4

from playwright.sync_api import sync_playwright
from ai_analyzer.failure_analyzer import analyze_failure


# Project screenshots directory
BASE_DIR = Path(__file__).resolve().parent.parent
SCREENSHOT_DIR = BASE_DIR / "screenshots"
SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)


def capture_failure_screenshot(page):
    """Capture a useful rendered page; skip blank browser error pages."""
    try:
        if page.is_closed():
            return None

        page_state = page.evaluate("""() => {
            const body = document.body;
            if (!body) return { useful: false };

            const text = (body.innerText || '').trim();
            const visibleContent = [...body.querySelectorAll(
                'img, canvas, video, svg, button, input, a, iframe'
            )].some((element) => {
                const style = window.getComputedStyle(element);
                const rect = element.getBoundingClientRect();
                return style.display !== 'none' &&
                    style.visibility !== 'hidden' &&
                    rect.width > 0 && rect.height > 0;
            });

            return {
                useful: text.length > 0 || visibleContent,
                textLength: text.length,
                visibleContent
            };
        }""")

        if not page_state.get("useful"):
            print("Screenshot skipped: browser page is blank or did not finish loading.")
            return None

        filename = (
            f"failure_{datetime.now().strftime('%Y%m%d_%H%M%S')}_"
            f"{uuid4().hex[:8]}.png"
        )
        screenshot_path = SCREENSHOT_DIR / filename

        page.screenshot(
            path=str(screenshot_path),
            full_page=True,
            timeout=15000
        )

        print(f"Failure screenshot saved: {screenshot_path}")
        return f"screenshots/{filename}"

    except Exception as error:
        print(f"Screenshot capture failed: {error}")
        return None


def run_website_test(url: str):

    screenshot_path = None
    title = None
    status_code = None
    error_message = None

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)

            try:
                page = browser.new_page()

                try:
                    response = page.goto(
                        url,
                        wait_until="domcontentloaded",
                        timeout=30000
                    )

                    title = page.title()
                    status_code = response.status if response else None

                    if response and response.ok:
                        return {
                            "url": url,
                            "title": title,
                            "status_code": status_code,
                            "test_status": "Passed",
                            "message": "Website opened successfully",
                            "ai_analysis": None,
                            "screenshot_path": None
                        }

                    error_message = (
                        "Website returned an unsuccessful HTTP response. "
                        f"URL: {url}. HTTP status: {status_code}."
                    )

                except Exception as navigation_error:
                    error_message = str(navigation_error)

                # Capture the page before closing the browser.
                screenshot_path = capture_failure_screenshot(page)

            finally:
                browser.close()

        # Generate AI analysis after browser cleanup.
        try:
            analysis = analyze_failure(error_message)
        except Exception as ai_error:
            analysis = f"AI analysis unavailable: {str(ai_error)}"

        return {
            "url": url,
            "title": title,
            "status_code": status_code,
            "test_status": "Failed",
            "message": error_message,
            "ai_analysis": analysis,
            "screenshot_path": screenshot_path
        }

    except Exception as error:
        error_message = str(error)

        try:
            analysis = analyze_failure(error_message)
        except Exception as ai_error:
            analysis = f"AI analysis unavailable: {str(ai_error)}"

        return {
            "url": url,
            "title": title,
            "status_code": status_code,
            "test_status": "Failed",
            "message": error_message,
            "ai_analysis": analysis,
            "screenshot_path": screenshot_path
        }
