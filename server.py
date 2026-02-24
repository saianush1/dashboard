from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from datetime import datetime
from lead_intelligence import calculate_lead_score

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

DB = "crm_pipeline.db"

def init_db():
    conn = sqlite3.connect(DB)
    c = conn.cursor()
    c.execute("""
        CREATE TABLE IF NOT EXISTS leads (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            score INTEGER,
            priority TEXT,
            reasons TEXT,
            action TEXT,
            created_at TEXT
        )
    """)
    conn.commit()
    conn.close()

@app.route("/api/v1/leads/evaluate", methods=["POST"])
def evaluate_lead():
    data = request.json

    if not data or not data.get("name"):
        return jsonify({"error": "Lead name required"}), 400

    result = calculate_lead_score(data)

    conn = sqlite3.connect(DB)
    c = conn.cursor()
    c.execute("""
        INSERT INTO leads
        (name, score, priority, reasons, action, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    """, (
        data.get("name"),
        result["score"],
        result["priority"],
        ", ".join(result["reasons"]),
        result["next_action"],
        datetime.utcnow().isoformat()
    ))
    conn.commit()
    conn.close()

    return jsonify(result)

@app.route("/api/v1/leads", methods=["GET"])
def get_leads():
    conn = sqlite3.connect(DB)
    c = conn.cursor()
    c.execute("SELECT * FROM leads ORDER BY id DESC")
    rows = c.fetchall()
    conn.close()
    return jsonify(rows)

if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=5000, debug=True)