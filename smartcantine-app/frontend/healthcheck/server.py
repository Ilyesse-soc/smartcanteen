"""
healthcheck/server.py — Minimal health dashboard that aggregates service status
"""

import os
import json
import urllib.request
from datetime import datetime, timezone
from flask import Flask

app = Flask(__name__)

API_URL = os.environ.get("API_URL", "http://api:8000/api/health")
DB_HOST = os.environ.get("DB_HOST", "mariadb")
DB_PORT = int(os.environ.get("DB_PORT", "3306"))
DB_USER = os.environ.get("DB_USER", "smartcanteen")
DB_PASSWORD = os.environ.get("DB_PASSWORD", "smartcanteen")
DB_NAME = os.environ.get("DB_NAME", "smartcanteen")


def check_api() -> str:
    try:
        req = urllib.request.Request(API_URL, method="GET")
        with urllib.request.urlopen(req, timeout=5) as resp:
            if resp.status == 200:
                return "ok"
        return "down"
    except Exception:
        return "down"


def check_db() -> str:
    try:
        import pymysql
        conn = pymysql.connect(
            host=DB_HOST,
            port=DB_PORT,
            user=DB_USER,
            password=DB_PASSWORD,
            database=DB_NAME,
            connect_timeout=5,
        )
        conn.ping()
        conn.close()
        return "ok"
    except Exception:
        return "down"


@app.route("/status")
def status():
    api_status = check_api()
    db_status = check_db()
    data = {
        "api": api_status,
        "db": db_status,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    status_code = 200 if api_status == "ok" and db_status == "ok" else 503
    return json.dumps(data), status_code, {"Content-Type": "application/json"}


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)
