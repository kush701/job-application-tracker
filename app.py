
from flask import Flask, render_template, request, jsonify
import sqlite3

app = Flask(__name__)

DATABASE = "jobs.db"


# Connect to SQLite database
def get_db_connection():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


# Create database table
def create_table():
    conn = get_db_connection()

    conn.execute("""
        CREATE TABLE IF NOT EXISTS applications (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            company TEXT NOT NULL,
            role TEXT NOT NULL,
            date_applied TEXT NOT NULL,
            status TEXT NOT NULL
        )
    """)

    conn.commit()
    conn.close()


# Home page
@app.route("/")
def home():
    return render_template("index.html")


# Get all applications
@app.route("/api/applications", methods=["GET"])
def get_applications():
    conn = get_db_connection()

    applications = conn.execute(
        "SELECT * FROM applications ORDER BY id DESC"
    ).fetchall()

    conn.close()

    return jsonify([dict(row) for row in applications])


# Add a new application
@app.route("/api/applications", methods=["POST"])
def add_application():
    data = request.get_json()

    company = data.get("company", "").strip()
    role = data.get("role", "").strip()
    date_applied = data.get("date_applied", "").strip()
    status = data.get("status", "").strip()

    allowed_statuses = ["Applied", "Interview", "Rejected", "Selected"]

    if not company or not role or not date_applied or status not in allowed_statuses:
        return jsonify({"error": "Please provide valid application details."}), 400

    conn = get_db_connection()

    conn.execute("""
        INSERT INTO applications (company, role, date_applied, status)
        VALUES (?, ?, ?, ?)
    """, (company, role, date_applied, status))

    conn.commit()
    conn.close()

    return jsonify({"message": "Application added successfully!"}), 201


# Update an application
@app.route("/api/applications/<int:application_id>", methods=["PUT"])
def update_application(application_id):
    data = request.get_json()

    company = data.get("company", "").strip()
    role = data.get("role", "").strip()
    date_applied = data.get("date_applied", "").strip()
    status = data.get("status", "").strip()

    allowed_statuses = ["Applied", "Interview", "Rejected", "Selected"]

    if not company or not role or not date_applied or status not in allowed_statuses:
        return jsonify({"error": "Please provide valid application details."}), 400

    conn = get_db_connection()

    cursor = conn.execute("""
        UPDATE applications
        SET company = ?, role = ?, date_applied = ?, status = ?
        WHERE id = ?
    """, (company, role, date_applied, status, application_id))

    conn.commit()
    updated = cursor.rowcount
    conn.close()

    if updated == 0:
        return jsonify({"error": "Application not found."}), 404

    return jsonify({"message": "Application updated successfully!"})


# Delete an application
@app.route("/api/applications/<int:application_id>", methods=["DELETE"])
def delete_application(application_id):
    conn = get_db_connection()

    cursor = conn.execute(
        "DELETE FROM applications WHERE id = ?",
        (application_id,)
    )

    conn.commit()
    deleted = cursor.rowcount
    conn.close()

    if deleted == 0:
        return jsonify({"error": "Application not found."}), 404

    return jsonify({"message": "Application deleted successfully!"})


if __name__ == "__main__":
    create_table()
    app.run(debug=True, port=5002)
