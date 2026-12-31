import os
from datetime import datetime
from pathlib import Path
from uuid import uuid4

import pytest
from playwright.sync_api import sync_playwright

from ai_analyzer.failure_analyzer import analyze_failure


PROJECT_DIR = Path(__file__).resolve().parent
SCREENSHOT_DIR = PROJECT_DIR / "screenshots"
REPORT_DIR = PROJECT_DIR / "reports"


@pytest.fixture
def page():
    """Provide a fresh Playwright page; dashboard runs use headless Chromium."""
    headless = os.getenv("PLAYWRIGHT_HEADLESS", "0").lower() in {"1", "true", "yes"}
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=headless)
        browser_page = browser.new_page()
        try:
            yield browser_page
        finally:
            browser.close()


@pytest.hookimpl(hookwrapper=True)
def pytest_runtest_makereport(item, call):
    outcome = yield
    report = outcome.get_result()

    if report.when != "call" or not report.failed:
        return

    SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)
    REPORT_DIR.mkdir(parents=True, exist_ok=True)

    browser_page = item.funcargs.get("page")
    screenshot_path = None
    if browser_page is not None:
        try:
            if not browser_page.is_closed():
                name = f"failure_{item.name}_{datetime.now().strftime('%Y%m%d_%H%M%S')}_{uuid4().hex[:6]}.png"
                target = SCREENSHOT_DIR / name
                browser_page.screenshot(path=str(target), full_page=True, timeout=15000)
                screenshot_path = f"screenshots/{name}"
                print(f"\nFAILURE_SCREENSHOT={screenshot_path}")
        except Exception as error:
            print(f"\nFailure screenshot unavailable: {error}")

    error_message = str(report.longrepr)
    try:
        ai_result = analyze_failure(error_message)
        analysis_name = f"{item.name}_{datetime.now().strftime('%Y%m%d_%H%M%S')}_ai_analysis.txt"
        analysis_path = REPORT_DIR / analysis_name
        analysis_path.write_text(str(ai_result), encoding="utf-8")
        print(f"\nAI_ANALYSIS_REPORT=reports/{analysis_name}")
    except Exception as error:
        print(f"\nAI analysis unavailable: {error}")
