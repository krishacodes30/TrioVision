import os

import requests

try:
    from dotenv import load_dotenv

    load_dotenv()
except ModuleNotFoundError:
    pass

BASE_URL = os.getenv("API_BASE_URL", "http://localhost:5000/api")
TIMEOUT = 20


def _request(method, path, **kwargs):
    try:
        response = requests.request(
            method,
            f"{BASE_URL}{path}",
            timeout=TIMEOUT,
            **kwargs,
        )
        response.raise_for_status()
        return response.json()
    except requests.RequestException as exc:
        return {
            "success": False,
            "message": str(exc),
        }


def healthcheck():
    return _request("GET", "/health")


def run_review(repository, diff):
    return _request(
        "POST",
        "/reviews",
        json={
            "repository": repository,
            "diff": diff,
        },
    )


def list_reviews():
    return _request("GET", "/reviews")


def send_feedback(review_id, suggestion_id, action, note=""):
    return _request(
        "POST",
        f"/reviews/{review_id}/feedback",
        json={
            "suggestion_id": suggestion_id,
            "action": action,
            "note": note,
        },
    )


def get_memory():
    return _request("GET", "/memory")


def get_memory_status():
    return _request("GET", "/memory/status")


def seed_memory():
    return _request("POST", "/memory/seed")


def search_memory(repository, diff):
    return _request(
        "POST",
        "/memory/search",
        json={
            "repository": repository,
            "diff": diff,
        },
    )


def get_team_dna():
    return _request("GET", "/memory/team-dna")


def get_analytics():
    return _request("GET", "/analytics")


def get_compare_scenarios():
    return _request("GET", "/compare/scenarios")


def run_comparison(scenario):
    return _request(
        "POST",
        "/compare",
        json={
            "scenario": scenario,
        },
    )
