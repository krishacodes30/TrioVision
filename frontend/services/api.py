import requests

BASE_URL = "http://localhost:5000/api"


def get_users():
    response = requests.get(
        f"{BASE_URL}/users"
    )
    return response.json()


def create_user(data):
    response = requests.post(
        f"{BASE_URL}/users",
        json=data
    )
    return response.json()