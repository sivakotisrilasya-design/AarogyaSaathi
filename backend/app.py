
from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import os

# =====================================
# AAROGYASAATHI BACKEND
# =====================================

app = Flask(__name__)
CORS(app)

# Database location
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.path.join(BASE_DIR, "aarogya.db")


# =====================================
# DATABASE CONNECTION
# =====================================

def get_db_connection():

    connection = sqlite3.connect(DATABASE)

    connection.row_factory = sqlite3.Row

    return connection


# =====================================
# CREATE DATABASE TABLES
# =====================================

def create_database():

    connection = get_db_connection()

    cursor = connection.cursor()

    # Family Members Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS family_members (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            relationship TEXT NOT NULL,
            phone TEXT NOT NULL
        )
    """)

    # Medicine Reminders Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS medicine_reminders (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            date TEXT NOT NULL,
            time TEXT NOT NULL
        )
    """)

    # Health Check-up Table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS checkup_appointments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            doctor TEXT NOT NULL,
            date TEXT NOT NULL,
            time TEXT NOT NULL
        )
    """)

    connection.commit()

    connection.close()

    print("Database and tables created successfully!")


# =====================================
# HOME ROUTE
# =====================================

@app.route("/")
def home():

    return jsonify({
        "message": "Welcome to AarogyaSaathi Backend!",
        "status": "Running"
    })


# =====================================
# HEALTH CHECK ROUTE
# =====================================

@app.route("/health")
def health():

    return jsonify({
        "status": "success",
        "message": "Backend is working properly."
    })


# =====================================
# FAMILY MEMBERS - GET
# =====================================

@app.route("/api/family", methods=["GET"])
def get_family():

    connection = get_db_connection()

    members = connection.execute(
        "SELECT * FROM family_members ORDER BY id DESC"
    ).fetchall()

    connection.close()

    return jsonify([dict(member) for member in members])


# =====================================
# FAMILY MEMBERS - ADD
# =====================================

@app.route("/api/family", methods=["POST"])
def add_family():

    data = request.get_json(silent=True) or {}

    name = data.get("name", "").strip()
    relationship = data.get("relationship", "").strip()
    phone = data.get("phone", "").strip()

    if not name or not relationship or not phone:
        return jsonify({
            "message": "Please provide all family details."
        }), 400

    connection = get_db_connection()

    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO family_members
        (name, relationship, phone)
        VALUES (?, ?, ?)
    """, (name, relationship, phone))

    connection.commit()

    member_id = cursor.lastrowid

    connection.close()

    return jsonify({
        "message": "Family member added successfully!",
        "id": member_id
    }), 201


# =====================================
# FAMILY MEMBERS - DELETE
# =====================================

@app.route("/api/family/<int:member_id>", methods=["DELETE"])
def delete_family(member_id):

    connection = get_db_connection()

    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM family_members WHERE id = ?",
        (member_id,)
    )

    deleted = cursor.rowcount

    connection.commit()

    connection.close()

    if deleted == 0:
        return jsonify({
            "message": "Family member not found."
        }), 404

    return jsonify({
        "message": "Family member deleted successfully!"
    })


# =====================================
# MEDICINE REMINDERS - GET
# =====================================

@app.route("/api/medicines", methods=["GET"])
def get_medicines():

    connection = get_db_connection()

    medicines = connection.execute(
        "SELECT * FROM medicine_reminders ORDER BY id DESC"
    ).fetchall()

    connection.close()

    return jsonify([dict(item) for item in medicines])


# =====================================
# MEDICINE REMINDERS - ADD
# =====================================

@app.route("/api/medicines", methods=["POST"])
def add_medicine():

    data = request.get_json(silent=True) or {}

    name = data.get("name", "").strip()
    date = data.get("date", "").strip()
    time = data.get("time", "").strip()

    if not name or not date or not time:
        return jsonify({
            "message": "Please provide all medicine details."
        }), 400

    connection = get_db_connection()

    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO medicine_reminders
        (name, date, time)
        VALUES (?, ?, ?)
    """, (name, date, time))

    connection.commit()

    medicine_id = cursor.lastrowid

    connection.close()

    return jsonify({
        "message": "Medicine reminder added successfully!",
        "id": medicine_id
    }), 201


# =====================================
# MEDICINE REMINDERS - DELETE
# =====================================

@app.route("/api/medicines/<int:medicine_id>", methods=["DELETE"])
def delete_medicine(medicine_id):

    connection = get_db_connection()

    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM medicine_reminders WHERE id = ?",
        (medicine_id,)
    )

    deleted = cursor.rowcount

    connection.commit()

    connection.close()

    if deleted == 0:
        return jsonify({
            "message": "Medicine reminder not found."
        }), 404

    return jsonify({
        "message": "Medicine reminder deleted successfully!"
    })


# =====================================
# HEALTH CHECK-UPS - GET
# =====================================

@app.route("/api/checkups", methods=["GET"])
def get_checkups():

    connection = get_db_connection()

    appointments = connection.execute(
        "SELECT * FROM checkup_appointments ORDER BY id DESC"
    ).fetchall()

    connection.close()

    return jsonify([dict(item) for item in appointments])


# =====================================
# HEALTH CHECK-UPS - ADD
# =====================================

@app.route("/api/checkups", methods=["POST"])
def add_checkup():

    data = request.get_json(silent=True) or {}

    name = data.get("name", "").strip()
    doctor = data.get("doctor", "").strip()
    date = data.get("date", "").strip()
    time = data.get("time", "").strip()

    if not name or not doctor or not date or not time:
        return jsonify({
            "message": "Please provide all appointment details."
        }), 400

    connection = get_db_connection()

    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO checkup_appointments
        (name, doctor, date, time)
        VALUES (?, ?, ?, ?)
    """, (name, doctor, date, time))

    connection.commit()

    appointment_id = cursor.lastrowid

    connection.close()

    return jsonify({
        "message": "Health check-up appointment added successfully!",
        "id": appointment_id
    }), 201


# =====================================
# HEALTH CHECK-UPS - DELETE
# =====================================

@app.route("/api/checkups/<int:appointment_id>", methods=["DELETE"])
def delete_checkup(appointment_id):

    connection = get_db_connection()

    cursor = connection.cursor()

    cursor.execute(
        "DELETE FROM checkup_appointments WHERE id = ?",
        (appointment_id,)
    )

    deleted = cursor.rowcount

    connection.commit()

    connection.close()

    if deleted == 0:
        return jsonify({
            "message": "Appointment not found."
        }), 404

    return jsonify({
        "message": "Appointment deleted successfully!"
    })


# =====================================
# START BACKEND SERVER
# =====================================

if __name__ == "__main__":

    create_database()

    print("AarogyaSaathi Backend Started!")
    print("Server URL: http://127.0.0.1:5000")

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
