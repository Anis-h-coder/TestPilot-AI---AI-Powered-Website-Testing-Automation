
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from test_runner import run_website_test
from database import (
    create_table, save_test_result, get_test_history,
    get_test_execution, update_test_analysis,
)
from ai_analyzer.failure_analyzer import analyze_failure


# Project paths
BASE_DIR = Path(__file__).resolve().parent.parent
SCREENSHOT_DIR = BASE_DIR / "screenshots"

# Create screenshots directory if it does not exist
SCREENSHOT_DIR.mkdir(parents=True, exist_ok=True)


# FastAPI application
app = FastAPI(
    title="TestPilot AI",
    description="AI-Powered Website Testing Automation Platform",
    version="1.0.0"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Serve failure screenshots
app.mount(
    "/screenshots",
    StaticFiles(directory=str(SCREENSHOT_DIR)),
    name="screenshots"
)


# Request model
class FailureRequest(BaseModel):
    error_message: str


# Initialize database
@app.on_event("startup")
def startup_event():
    create_table()
    print("TestPilot AI database initialized successfully!")


# Home endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to TestPilot AI Backend!",
        "status": "running"
    }


# Health check
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "TestPilot AI"
    }


# Execute Playwright website test
@app.post("/api/run-test")
def run_test(url: str):

    result = run_website_test(url)

    execution_id = save_test_result(result)

    result["execution_id"] = execution_id

    return result


# Retrieve test execution history
@app.get("/api/test-history")
def test_history():

    history = get_test_history()

    return {
        "total": len(history),
        "executions": history
    }


@app.post("/api/test-history/{execution_id}/analyze")
def analyze_saved_execution(execution_id: int):
    """Generate and save AI failure analysis when the user opens a failed run."""
    execution = get_test_execution(execution_id)
    if not execution:
        raise HTTPException(status_code=404, detail="Test execution was not found.")

    if execution.get("test_status") != "Failed":
        raise HTTPException(status_code=400, detail="AI analysis is only available for failed executions.")

    # Reuse the stored report if this execution has already been analyzed.
    saved_analysis = (execution.get("ai_analysis") or "").strip()
    # Older generated runs may contain a report file path in ai_analysis rather
    # than the actual Markdown analysis. Treat those values as unanalyzed.
    is_report_path = saved_analysis.startswith(("reports/", "reports\\"))
    if saved_analysis and not is_report_path:
        return {"status": "success", "analysis": saved_analysis, "cached": True}

    error_message = (execution.get("message") or "").strip()
    if not error_message:
        raise HTTPException(
            status_code=422,
            detail="This execution does not contain a saved failure message, so it cannot be analyzed.",
        )

    try:
        analysis = analyze_failure(
            f"Test execution #{execution_id}\nWebsite: {execution.get('url', 'Unknown URL')}\n\nFailure details:\n{error_message}"
        )
        if not analysis or not str(analysis).strip():
            raise RuntimeError("The AI analyzer returned an empty report.")
        analysis = str(analysis)
        update_test_analysis(execution_id, analysis)
        return {"status": "success", "analysis": analysis, "cached": False}
    except Exception as error:
        raise HTTPException(status_code=500, detail=f"AI failure analysis failed: {error}")


# Manually analyze test failure
@app.post("/api/analyze-failure")
def analyze_test_failure(request: FailureRequest):

    if not request.error_message.strip():
        raise HTTPException(
            status_code=400,
            detail="Error message cannot be empty."
        )

    try:
        analysis = analyze_failure(request.error_message)

        return {
            "status": "success",
            "analysis": analysis
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"AI analysis failed: {str(error)}"
        )


# Intelligent website inspection and generated Pytest execution
import json
import os
import re
import sqlite3
import subprocess
import sys
from datetime import datetime
from urllib.parse import urljoin, urlparse
from fastapi.responses import FileResponse
from fastapi import Query

REPORT_DIR = BASE_DIR / "reports"
REPORT_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/reports", StaticFiles(directory=str(REPORT_DIR)), name="reports")


def _save_generated_execution(url: str, title: str, status_code, test_status: str,
                             message: str, report_url: str | None,
                             screenshot_path: str | None = None,
                             ai_analysis: str | None = None) -> int:
    """Persist generated browser runs in the same SQLite history as normal runs."""
    database_path = BASE_DIR / "backend" / "testpilot.db"
    with sqlite3.connect(database_path) as connection:
        columns = {row[1] for row in connection.execute("PRAGMA table_info(test_executions)")}
        if "report_url" not in columns:
            connection.execute("ALTER TABLE test_executions ADD COLUMN report_url TEXT")
        cursor = connection.execute(
            """INSERT INTO test_executions
               (url, title, status_code, test_status, message, ai_analysis,
                screenshot_path, report_url)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (url, title, status_code, test_status, message, ai_analysis,
             screenshot_path, report_url),
        )
        return int(cursor.lastrowid)


def _validate_public_url(url: str) -> str:
    from urllib.parse import urlparse
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.hostname:
        raise HTTPException(status_code=400, detail="Enter a valid http or https website URL.")
    if parsed.username or parsed.password:
        raise HTTPException(status_code=400, detail="URLs containing credentials are not allowed.")
    return url


@app.post("/api/inspect-website")
def inspect_website(url: str, requirements: str = ""):
    url = _validate_public_url(url)
    from playwright.sync_api import sync_playwright
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page()
            response = page.goto(url, wait_until="domcontentloaded", timeout=30000)
            page.wait_for_timeout(800)
            info = page.evaluate("""() => {
              const visible = el => {
                const s=getComputedStyle(el), r=el.getBoundingClientRect();
                return s.display!=='none' && s.visibility!=='hidden' && r.width>0 && r.height>0;
              };
              const forms=[...document.querySelectorAll('form')].filter(visible).map((f,i)=>({
                index:i, method:(f.method||'get').toUpperCase(),
                action:f.action||location.href,
                fields:[...f.querySelectorAll('input,select,textarea')].filter(visible).map(e=>({
                  type:e.type||e.tagName.toLowerCase(), name:e.name||e.id||'', label:e.getAttribute('aria-label')||e.placeholder||e.name||e.id||''
                }))
              }));
              const buttons=[...document.querySelectorAll('button,[role=button],input[type=submit]')].filter(visible).slice(0,40).map(e=>(e.innerText||e.value||e.getAttribute('aria-label')||'Button').trim().slice(0,100));
              const links=[...document.querySelectorAll('a[href]')].filter(visible).map(a=>a.href).filter(h=>h.startsWith(location.origin)).slice(0,50);
              const apiLinks=[...new Set([...document.querySelectorAll('a[href]')].map(a=>a.href).filter(h=>h.startsWith(location.origin) && /\\/api\\//i.test(new URL(h).pathname)))];
              const inputs=[...document.querySelectorAll('input,select,textarea')].filter(visible).length;
              return {title:document.title, heading:document.querySelector('h1')?.innerText||'', forms, buttons, links:[...new Set(links)], apiLinks, inputCount:inputs, bodyText:(document.body?.innerText||'').slice(0,1500)};
            }""")
            browser.close()
        tests=[
          {"id":"page_load","name":"Website loads successfully","type":"browser","description":"Open the URL and verify a successful page response."},
          {"id":"page_title","name":"Page title is present","type":"functional","description":"Check that the page has a meaningful document title."},
        ]
        if info["forms"]:
            tests.append({"id":"form_presence","name":f"Form and input inspection ({len(info['forms'])} form(s))","type":"functional","description":"Verify discovered forms and their fields are present."})
        if info["buttons"]:
            tests.append({"id":"interactive_controls","name":f"Interactive controls ({len(info['buttons'])} button(s))","type":"functional","description":"Verify discovered visible buttons and controls."})
        if info["links"]:
            tests.append({"id":"navigation_links","name":f"Internal navigation ({len(info['links'])} link(s))","type":"functional","description":"Check discovered internal navigation links are valid."})
        if info["apiLinks"]:
            tests.append({"id":"api_endpoints","name":f"Discovered API links ({len(info['apiLinks'])})","type":"api","description":"Check discovered same-origin API URLs respond."})
        if requirements.strip():
            tests.append({"id":"custom_requirement","name":"User testing requirement","type":"manual_review","description":requirements.strip()})
        return {"url":url,"status_code":response.status if response else None,"website":info,"tests":tests,
                "note":"Inspection is read-only. Forms are not submitted and buttons are not clicked to avoid unintended changes."}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502,detail=f"Website inspection failed: {exc}")


@app.post("/api/run-generated-tests")
def run_generated_tests(payload: dict):
    url = _validate_public_url(str(payload.get("url","")))
    selected = payload.get("selected_tests", [])
    if not isinstance(selected,list) or not selected:
        raise HTTPException(status_code=400,detail="Select at least one generated test.")
    allowed={"page_load","page_title","form_presence","interactive_controls","navigation_links","api_endpoints"}
    selected=[x for x in selected if x in allowed]
    api_urls = payload.get("api_urls", [])
    if not isinstance(api_urls, list):
        api_urls = []
    if not selected:
        raise HTTPException(status_code=400,detail="No executable tests were selected.")

    # Capture the website's real HTTP response status for the saved history row.
    # The generated pytest suite may contain checks that do not expose this value
    # to the parent process, so perform a small Playwright navigation probe here.
    website_status_code = None
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as playwright:
            status_browser = playwright.chromium.launch(headless=True)
            try:
                status_page = status_browser.new_page()
                status_response = status_page.goto(
                    url,
                    wait_until="domcontentloaded",
                    timeout=30000,
                )
                website_status_code = (
                    status_response.status if status_response else None
                )
                print(f"DEBUG: Website URL: {url}")
                print(f"DEBUG: Captured HTTP Status: {website_status_code}")
            finally:
                status_browser.close()
    except Exception as status_error:
        # Keep the test run going; None means no HTTP response was captured.
        print(f"HTTP status probe unavailable: {status_error}")

    from urllib.parse import urlparse
    safe_url=repr(url)
    test_lines=["from playwright.sync_api import expect", f"TARGET = {safe_url}"]
    if "page_load" in selected:
      test_lines += ["def test_page_load(page):","    response = page.goto(TARGET, wait_until='domcontentloaded', timeout=30000)","    assert response is not None and response.status < 400, f'Unexpected response: {response.status if response else None}'"]
    if "page_title" in selected:
      test_lines += ["def test_page_title(page):","    page.goto(TARGET, wait_until='domcontentloaded', timeout=30000)","    assert page.title().strip(), 'Page title is empty'"]
    if "form_presence" in selected:
      test_lines += ["def test_form_presence(page):","    page.goto(TARGET, wait_until='domcontentloaded', timeout=30000)","    assert page.locator('form:visible').count() > 0, 'No visible forms found during inspection'"]
    if "interactive_controls" in selected:
      test_lines += ["def test_interactive_controls(page):","    page.goto(TARGET, wait_until='domcontentloaded', timeout=30000)","    controls=page.locator('button:visible, [role=button]:visible, input[type=submit]:visible')","    assert controls.count() > 0, 'No visible interactive controls found during inspection'"]
    if "navigation_links" in selected:
      test_lines += ["def test_navigation_links(page):","    page.goto(TARGET, wait_until='domcontentloaded', timeout=30000)","    links=page.locator('a[href]:visible')","    assert links.count() > 0, 'No visible links found during inspection'"]
    if "api_endpoints" in selected:
      safe_api_urls = [u for u in api_urls if isinstance(u, str) and urlparse(u).netloc == urlparse(url).netloc and urlparse(u).scheme in ("http","https")]
      test_lines += ["import requests", f"API_URLS = {repr(safe_api_urls)}", "def test_discovered_api_endpoints():", "    assert API_URLS, 'No same-origin API endpoints were discovered'", "    for endpoint in API_URLS:", "        response = requests.get(endpoint, timeout=10)", "        assert response.status_code < 500, f'{endpoint} returned {response.status_code}'"]
    generated=BASE_DIR/"generated_website_tests.py"
    generated.write_text("\n\n".join(test_lines),encoding="utf-8")
    report_name=f"testpilot_{datetime.now().strftime('%Y%m%d_%H%M%S_%f')}.html"
    report_path=REPORT_DIR/report_name
    command = [
        sys.executable, "-m", "pytest", "-v", str(generated),
        "--html", str(report_path), "--self-contained-html",
    ]
    environment = dict(os.environ)
    environment["PLAYWRIGHT_HEADLESS"] = "1"
    try:
        completed = subprocess.run(
            command,
            cwd=str(BASE_DIR),
            capture_output=True,
            text=True,
            timeout=600,
            env=environment,
        )
    except subprocess.TimeoutExpired:
        raise HTTPException(status_code=504, detail="Test execution exceeded 10 minutes.")

    output = (completed.stdout or "") + (completed.stderr or "")
    # Count individual pytest outcomes, while retaining collection/startup errors.
    passed = len(re.findall(r"(?m)^.*::.*\sPASSED(?:\s|$)", output))
    failed = len(re.findall(r"(?m)^.*::.*\sFAILED(?:\s|$)", output))
    error_match = re.search(r"(\d+) error(?:s)?", output)
    errors = int(error_match.group(1)) if error_match else 0
    screenshot_paths = re.findall(r"FAILURE_SCREENSHOT=(screenshots/[^\s]+)", output)
    analysis_paths = re.findall(r"AI_ANALYSIS_REPORT=(reports/[^\s]+)", output)
    report_url = f"/reports/{report_name}" if report_path.exists() else None

    # A run that never reached pytest collection is a failed execution, not 0/0 success.
    if completed.returncode == 0 and passed > 0 and failed == 0 and errors == 0:
        test_status = "Passed"
    else:
        test_status = "Failed"
    website_title = urlparse(url).hostname or url
    failed_total = failed + errors
    if completed.returncode != 0 and passed == 0 and failed_total == 0:
        # Pytest startup/collection failures must not be presented as a 0 passed / 0 failed run.
        failed_total = 1
    execution_id = _save_generated_execution(
        url=url,
        title=website_title,
        status_code=website_status_code,
        test_status=test_status,
        message=output[-12000:],
        report_url=report_url,
        screenshot_path=screenshot_paths[0] if screenshot_paths else None,
        # AI analysis is generated on demand when the user clicks View in history.
        ai_analysis=None,
    )
    return {
        "execution_id": execution_id,
        "success": test_status == "Passed",
        "return_code": completed.returncode,
        "passed": passed,
        "failed": failed_total,
        "selected_tests": selected,
        "screenshots": screenshot_paths,
        "ai_analysis_reports": analysis_paths,
        "output": output[-12000:],
        "report_name": report_name,
        "report_url": report_url,
        "test_status": test_status,
        "status_code": website_status_code,
    }


# ---------------------------------------------------------------------------
# Dashboard Pytest suite endpoints
# ---------------------------------------------------------------------------

PYTEST_PROJECT_DIR = BASE_DIR


def _run_pytest_command(test_args, report_prefix: str):
    """Run a predefined project test selection and create a dashboard HTML report."""
    report_name = f"{report_prefix}_{datetime.now().strftime('%Y%m%d_%H%M%S_%f')}.html"
    report_path = REPORT_DIR / report_name
    command = [
        sys.executable, "-m", "pytest", "-v", *test_args,
        "--html", str(report_path), "--self-contained-html",
    ]
    environment = dict(__import__("os").environ)
    environment["PLAYWRIGHT_HEADLESS"] = "1"
    try:
        completed = subprocess.run(
            command,
            cwd=str(PYTEST_PROJECT_DIR),
            capture_output=True,
            text=True,
            timeout=600,
            env=environment,
        )
    except subprocess.TimeoutExpired:
        raise HTTPException(status_code=504, detail="Pytest execution exceeded 10 minutes.")

    output = (completed.stdout or "") + (completed.stderr or "")
    passed_match = re.search(r"(\d+) passed", output)
    failed_match = re.search(r"(\d+) failed", output)
    error_match = re.search(r"(\d+) error", output)
    passed = int(passed_match.group(1)) if passed_match else 0
    failed = (int(failed_match.group(1)) if failed_match else 0) + (int(error_match.group(1)) if error_match else 0)

    return {
        "success": completed.returncode == 0,
        "return_code": completed.returncode,
        "passed": passed,
        "failed": failed,
        "output": output[-16000:],
        "report_name": report_name,
        "report_url": f"/reports/{report_name}" if report_path.exists() else None,
    }


@app.post("/api/pytest/run")
def run_pytest_suite(group: str = Query(..., description="login, functional, api, or all")):
    """Run one of the repository's existing, predefined test groups."""
    group = group.strip().lower()
    if group == "login":
        test_args = ["test_login.py", "-k", "valid_login or invalid_login"]
    elif group == "functional":
        test_args = ["test_login.py", "-k", "products_are_displayed or add_product_to_cart or logout"]
    elif group == "api":
        test_args = ["test_api.py"]
    elif group == "all":
        test_args = ["test_login.py", "test_api.py"]
    else:
        raise HTTPException(status_code=400, detail="Unknown test group. Use login, functional, api, or all.")

    for filename in ("test_login.py", "test_api.py"):
        if filename in test_args and not (PYTEST_PROJECT_DIR / filename).is_file():
            raise HTTPException(status_code=500, detail=f"Required test file is missing: {filename}")

    return _run_pytest_command(test_args, f"pytest_{group}")


@app.get("/api/pytest/reports")
def list_pytest_reports():
    reports = []
    for report_path in sorted(REPORT_DIR.glob("*.html"), key=lambda item: item.stat().st_mtime, reverse=True):
        reports.append({
            "name": report_path.name,
            "url": f"/reports/{report_path.name}",
            "created_at": datetime.fromtimestamp(report_path.stat().st_mtime).isoformat(),
        })
    return {"total": len(reports), "reports": reports[:50]}
