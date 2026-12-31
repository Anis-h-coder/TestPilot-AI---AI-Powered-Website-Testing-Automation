# TestPilot AI 🚀
### AI-Powered Website Testing Automation

TestPilot AI is a web-based testing automation platform that combines **Playwright, Pytest, FastAPI, React, and Groq-powered AI analysis**. It helps users inspect websites, generate and execute basic browser test cases, run predefined test suites, review execution history, and understand test failures through AI-generated explanations.

> **Project type:** Full-stack QA automation and AI-assisted testing portfolio project  
> **Version:** 1.0.0

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Application Workflow](#application-workflow)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation and Setup](#installation-and-setup)
- [Running the Application](#running-the-application)
- [Using TestPilot AI](#using-testpilot-ai)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [Reports and Artifacts](#reports-and-artifacts)
- [Environment Variables](#environment-variables)
- [Security Notes](#security-notes)
- [Limitations and Future Improvements](#limitations-and-future-improvements)
- [Author](#author)

---

## Overview

Traditional website testing often involves repeating the same browser actions, checking page behavior manually, and investigating failures from test logs. TestPilot AI brings several of these activities into one dashboard.

The application supports two main testing paths:

1. **Website inspection and generated tests** — enter a public website URL, inspect its visible structure, select suggested checks, and execute the selected tests.
2. **Predefined Pytest suites** — run the project's existing login, functional, and API test groups.

When a test fails, the application can use a Groq-hosted language model to explain the failure, suggest possible root causes, and recommend debugging steps using Playwright Python.

---

## Key Features

### 1. Website Inspection
- Accepts a website URL for inspection.
- Uses Playwright Chromium in headless mode to load the page.
- Inspects the page title, main heading, visible forms and fields, buttons, internal links, and discovered same-origin API links.
- Presents suggested test checks based on the inspected page.
- Supports an optional user-provided testing requirement.

**Safety behavior:** Inspection is read-only. It does not submit forms or click website buttons.

### 2. Generated Website Tests
- Generates a Python test file based on the selected checks.
- Uses Playwright and Pytest to execute the generated tests.
- Supports page-load, page-title, form-presence, interactive-control, navigation-link, and discovered API-endpoint checks.
- Returns execution counts and console output to the dashboard.
- Saves generated test execution details in the SQLite history.

### 3. Predefined Test Suites
The dashboard can execute the project's existing test groups:

| Suite | What it runs |
|---|---|
| Login | Valid and invalid login tests |
| Functional | Product display, add-to-cart, and logout tests |
| API | FastAPI health, home, history, unknown-route, and response-time checks |
| All | Login and API test files |

### 4. AI-Powered Failure Analysis
- Uses the Groq API and the `openai/gpt-oss-120b` model.
- Analyzes failure output from Playwright/Pytest.
- Produces a failure explanation, possible root cause, debugging steps, and a suggested Playwright Python fix.
- Can analyze a saved failed execution from the dashboard.
- Stores generated analysis with the corresponding execution when available.

AI output is an assistant for debugging; it should be reviewed and verified by a developer.

### 5. Execution History and Dashboard
- Stores website test execution records in SQLite.
- Displays execution status, website details, and timestamps.
- Shows dashboard metrics such as total runs, passed tests, failed tests, and success rate.
- Visualizes test activity and execution health.
- Provides access to AI analysis and related test reports.

### 6. Reports and Screenshots
- Generates self-contained HTML reports for Pytest runs when the required reporting plugin is installed.
- Makes report files available through the backend.
- Supports CSV export from the Reports page.
- Captures screenshots for failed browser tests when a usable page is available.
- Saves AI failure-analysis text reports for failed Pytest tests when AI analysis succeeds.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite |
| UI and charts | Tailwind CSS, Lucide React, Recharts |
| HTTP communication | Axios |
| Backend API | Python, FastAPI, Uvicorn |
| Browser automation | Playwright for Python |
| Test framework | Pytest |
| HTML test reports | pytest-html |
| AI failure analysis | Groq API, `openai/gpt-oss-120b` |
| Database | SQLite |
| Environment configuration | python-dotenv |
| Version control | Git and GitHub |

---

## System Architecture

The following diagram shows the main components and how they communicate.

```mermaid
flowchart TB
    U([User])
    subgraph UI["Frontend — React + Vite"]
        DASH["Dashboard"]
        TC["Test Cases / Website Inspection"]
        AN["AI Analysis"]
        REP["Reports"]
        SET["Settings"]
        APIJS["Axios API Service"]
        DASH --> TC
        DASH --> AN
        DASH --> REP
        DASH --> SET
        TC --> APIJS
        AN --> APIJS
        REP --> APIJS
    end

    subgraph BE["Backend — FastAPI"]
        ROUTES["REST API Routes"]
        INSPECT["Website Inspector"]
        GEN["Generated Test Builder"]
        RUNNER["Test Runner"]
        SUITES["Predefined Pytest Suite Runner"]
        DBL["Database Access Layer"]
        ROUTES --> INSPECT
        ROUTES --> GEN
        ROUTES --> RUNNER
        ROUTES --> SUITES
        ROUTES --> DBL
    end

    subgraph QA["Testing Layer"]
        PW["Playwright Chromium"]
        PY["Pytest Test Suites"]
        GENFILE["generated_website_tests.py"]
        HTML["HTML Test Reports"]
        SHOTS["Failure Screenshots"]
        PY --> PW
        GEN --> GENFILE
        GENFILE --> PY
        PY --> HTML
        PY --> SHOTS
        RUNNER --> PW
    end

    subgraph DATA["Persistence and AI Services"]
        SQLITE[("SQLite Database")]
        GROQ["Groq API"]
        MODEL["openai/gpt-oss-120b"]
        ANALYZER["AI Failure Analyzer"]
        DBL --> SQLITE
        ANALYZER --> GROQ
        GROQ --> MODEL
    end

    U --> UI
    APIJS <-->|HTTP / JSON| ROUTES
    INSPECT --> PW
    RUNNER --> ANALYZER
    PY --> ANALYZER
    ROUTES --> ANALYZER
    SUITES --> PY
    ROUTES --> HTML
    ROUTES --> SHOTS
```

### Architecture responsibilities

| Component | Responsibility |
|---|---|
| React dashboard | User interface for inspection, test execution, analysis, history, and reports |
| Axios API service | Sends requests from the frontend to FastAPI |
| FastAPI | Validates requests, coordinates test execution, and exposes API endpoints |
| Website inspector | Reads public website structure using Playwright |
| Generated test builder | Creates a Pytest file from selected inspection checks |
| Playwright | Opens websites and interacts with browser pages |
| Pytest | Executes generated and predefined test cases |
| SQLite | Persists test execution history and analysis |
| AI failure analyzer | Sends failure details to the Groq model and returns debugging guidance |
| Reports and screenshots | Store test output artifacts for later review |

---

## Application Workflow

```mermaid
flowchart TD
    A([Open TestPilot AI]) --> B[Enter a website URL]
    B --> C[Inspect website with Playwright]
    C --> D[Collect page title, forms, controls and links]
    D --> E[Display suggested test checks]
    E --> F[Select checks to execute]
    F --> G[Generate Python Pytest file]
    G --> H[Run tests with Playwright]
    H --> I{Tests passed?}
    I -->|Yes| J[Save successful execution]
    I -->|No| K[Capture failure details and screenshot]
    K --> L[Send failure details to Groq AI]
    L --> M[Generate explanation and debugging suggestions]
    M --> N[Save analysis with execution]
    J --> O[Update dashboard and reports]
    N --> O
    O --> P([Review history and download report])
```

---

## Project Structure

```text
AI-Website-Testing/
│
├── ai_analyzer/
│   ├── __init__.py
│   └── failure_analyzer.py       # Groq-powered failure analysis
│
├── backend/
│   ├── main.py                   # FastAPI application and API routes
│   ├── database.py               # SQLite operations
│   ├── test_runner.py            # Direct website test execution
│   └── requirements.txt          # Backend Python dependencies
│
├── dashboard/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   └── HtmlReports.jsx
│   │   ├── pages/
│   │   │   ├── TestCases.jsx
│   │   │   ├── AIAnalysis.jsx
│   │   │   ├── Reports.jsx
│   │   │   └── Settings.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── reports/                      # Generated HTML and AI analysis reports
├── screenshots/                  # Failure screenshots
├── conftest.py                   # Shared Pytest fixtures and failure hook
├── test_login.py                 # Website login and functional tests
├── test_api.py                   # FastAPI endpoint tests
├── first_test.py                 # Standalone Playwright demonstration
├── generated_website_tests.py    # Generated test file (created at runtime)
├── .env.example                  # Environment variable template
├── .gitignore
└── README.md
```

Runtime files such as the SQLite database, generated reports, screenshots, virtual environment, and `node_modules` may be created locally and are not required to be committed to GitHub.

---

## Prerequisites

Install the following before setting up the project:

- Python 3.10 or later
- Node.js and npm
- Git
- Internet access for the target website and Groq API
- A Groq API key for AI failure analysis

The project was developed and tested in a Windows environment. The commands below use PowerShell.

---

## Installation and Setup

### 1. Clone the repository

Replace the placeholder with your GitHub repository URL.

```powershell
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd AI-Website-Testing
```

### 2. Create and activate a Python virtual environment

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
```

If PowerShell blocks activation, use the following command for the current terminal session:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\venv\Scripts\Activate.ps1
```

### 3. Install Python dependencies

```powershell
pip install -r backend\requirements.txt
pip install pytest pytest-html requests
```

Install the Playwright Chromium browser:

```powershell
playwright install chromium
```

### 4. Configure the Groq API key

Create a `.env` file in the project root (the same directory as `conftest.py`).

```env
GROQ_API_KEY=your_groq_api_key_here
```

Do not commit the real `.env` file or expose the API key publicly. See [Security Notes](#security-notes).

### 5. Install frontend dependencies

```powershell
cd dashboard
npm install
```

Return to the project root when finished:

```powershell
cd ..
```

---

## Running the Application

Run the backend and frontend in two separate terminals.

### Terminal 1 — Start the FastAPI backend

From the project root:

```powershell
.\venv\Scripts\Activate.ps1
python -m uvicorn main:app --app-dir .\backend --host 127.0.0.1 --port 8000
```

Backend base URL:

```text
http://127.0.0.1:8000
```

Interactive API documentation:

```text
http://127.0.0.1:8000/docs
```

### Terminal 2 — Start the React dashboard

```powershell
cd dashboard
npm run dev
```

Open the Vite URL shown in the terminal. The default development URL is:

```text
http://localhost:5173
```

The frontend API service uses `http://127.0.0.1:8000` by default. To override it, create `dashboard/.env` with:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Restart the Vite server after changing frontend environment variables.

---

## Using TestPilot AI

### Website inspection and generated tests

1. Open the dashboard and navigate to **Test Cases**.
2. Enter a publicly accessible website URL.
3. Optionally enter a testing requirement.
4. Start website inspection.
5. Review the discovered website details and suggested tests.
6. Select the checks you want to execute.
7. Run the generated tests.
8. Review passed and failed counts, execution output, screenshots, and available AI analysis reports.

The generated checks currently cover:

- Website page load
- Page title presence
- Visible form presence
- Visible interactive controls
- Internal navigation links
- Discovered same-origin API endpoints

### Predefined Pytest suites

Use the Pytest runner in the dashboard to select a suite:

- **Login:** valid and invalid login scenarios
- **Functional:** product visibility, cart behavior, and logout
- **API:** backend API checks
- **All:** login and API test files

### AI failure analysis

When a test fails, open its AI analysis from the relevant execution entry. The analyzer sends the failure details to Groq and requests:

1. Failure explanation
2. Possible root cause
3. Debugging steps
4. Recommended fix using Playwright Python

A valid `GROQ_API_KEY` is required for this functionality.

### Reports

Open the Reports section to review execution records, export available execution data as CSV, and download HTML reports when a report file is available.

---

## API Endpoints

The backend exposes the following main endpoints:

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | Backend running status |
| `GET` | `/api/health` | Health check |
| `POST` | `/api/run-test?url=<URL>` | Run a direct website browser test |
| `GET` | `/api/test-history` | Retrieve saved execution history |
| `POST` | `/api/test-history/{execution_id}/analyze` | Generate or retrieve AI analysis for a saved execution |
| `POST` | `/api/analyze-failure` | Analyze a supplied failure message |
| `POST` | `/api/inspect-website?url=<URL>` | Inspect a website and suggest checks |
| `POST` | `/api/run-generated-tests` | Execute selected generated website tests |
| `POST` | `/api/pytest/run?group=<GROUP>` | Run a predefined Pytest suite |
| `GET` | `/api/pytest/reports` | List generated Pytest HTML reports |

Available `group` values for `/api/pytest/run` are `login`, `functional`, `api`, and `all`.

FastAPI's interactive documentation is available at `http://127.0.0.1:8000/docs` while the backend is running.

---

## Testing

### Run the login tests

From the project root, with the virtual environment activated:

```powershell
pytest -v test_login.py
```

### Run the API tests

Start the backend first, then run:

```powershell
pytest -v test_api.py
```

### Run all project tests

```powershell
pytest -v
```

### Generate an HTML report manually

```powershell
pytest -v test_login.py --html=reports/login_test_report.html --self-contained-html
```

Make sure the `reports` directory exists before running the command:

```powershell
New-Item -ItemType Directory -Force reports
```

---

## Reports and Artifacts

The application can create the following local artifacts:

| Artifact | Location | Description |
|---|---|---|
| SQLite database | `backend/testpilot.db` | Saved website test executions and AI analysis |
| HTML reports | `reports/` | Self-contained Pytest reports |
| Failure screenshots | `screenshots/` | Screenshots captured for failed browser tests |
| AI analysis files | `reports/` | Text reports generated for failed Pytest tests |
| Generated test file | `generated_website_tests.py` | Pytest source generated from website inspection |

These files are generated during execution. They may contain website details, error output, or screenshots, so review them before sharing publicly.

---

## Environment Variables

| Variable | Used by | Description |
|---|---|---|
| `GROQ_API_KEY` | Backend / AI analyzer | API key used to access Groq AI |
| `VITE_API_BASE_URL` | Frontend | Optional FastAPI base URL; defaults to `http://127.0.0.1:8000` |
| `TESTPILOT_API_URL` | API tests | Optional backend URL used by `test_api.py`; defaults to `http://127.0.0.1:8000` |
| `PLAYWRIGHT_HEADLESS` | Pytest fixture | Controls browser visibility; set to `1` for headless execution |

Example `.env.example`:

```env
GROQ_API_KEY=
```

---

## Security Notes

- Never commit `.env`, API keys, access tokens, or credentials.
- Use only websites you are authorized to test.
- Website inspection is designed to be read-only; generated checks should still be reviewed before running against production systems.
- The generated API checks are limited to same-origin API URLs discovered during inspection.
- Do not use real customer credentials or sensitive production data in test cases.
- Review generated AI suggestions before applying them.

---

## Limitations and Future Improvements

Current implementation and potential enhancements:

- Add Firefox and WebKit browser execution alongside Chromium.
- Add user authentication and role-based access.
- Add configurable test scheduling.
- Add CI/CD integration with GitHub Actions.
- Add richer test coverage and trend analytics.
- Add configurable timeouts and retry strategies.
- Add more robust test generation for complex workflows and authenticated websites.
- Add stronger validation and isolation for user-supplied test targets.

---

## Author

**Anish Fathima**  
B.Tech — Artificial Intelligence and Data Science

---

## Disclaimer

TestPilot AI is an independent portfolio project created for learning and demonstrating browser automation, software testing, and AI-assisted failure analysis. It is not affiliated with Sauce Labs, Groq, or any website used for testing.

**Built with Python, Playwright, Pytest, FastAPI, React, SQLite, and Groq AI.**
