"""API tests for the TestPilot AI FastAPI backend."""
import os
import time

import requests

BASE_URL = os.getenv("TESTPILOT_API_URL", "http://127.0.0.1:8000").rstrip("/")


def test_health_endpoint_returns_healthy_status():
    response = requests.get(f"{BASE_URL}/api/health", timeout=10)

    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["service"] == "TestPilot AI"


def test_home_endpoint_returns_running_status():
    response = requests.get(f"{BASE_URL}/", timeout=10)

    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "running"
    assert "message" in data


def test_test_history_endpoint_returns_valid_structure():
    response = requests.get(f"{BASE_URL}/api/test-history", timeout=10)

    assert response.status_code == 200
    data = response.json()
    assert isinstance(data["total"], int)
    assert isinstance(data["executions"], list)
    assert data["total"] == len(data["executions"])


def test_test_history_records_have_expected_fields():
    response = requests.get(f"{BASE_URL}/api/test-history", timeout=10)
    assert response.status_code == 200

    executions = response.json()["executions"]
    if not executions:
        return  # A new installation may not have any saved executions yet.

    record = executions[0]
    for field in ("id", "url", "test_status", "executed_at"):
        assert field in record


def test_unknown_endpoint_returns_not_found():
    response = requests.get(f"{BASE_URL}/api/endpoint-that-does-not-exist", timeout=10)

    assert response.status_code == 404


def test_health_endpoint_responds_within_five_seconds():
    start = time.perf_counter()
    response = requests.get(f"{BASE_URL}/api/health", timeout=10)
    elapsed = time.perf_counter() - start

    assert response.status_code == 200
    assert elapsed < 5, f"Health endpoint took {elapsed:.2f} seconds"
