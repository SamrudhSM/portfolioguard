import requests
import json

data = {
    "messages": [{"role": "user", "content": "What is 2+2?"}],
    "portfolio": []
}

try:
    response = requests.post("http://localhost:8000/api/chat", json=data)
    print("Status Code:", response.status_code)
    print("Response:", response.text)
except Exception as e:
    print("Error:", e)
