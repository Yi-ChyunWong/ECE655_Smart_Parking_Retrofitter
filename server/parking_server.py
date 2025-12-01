from flask import Flask, request, jsonify
import psycopg2
from psycopg2.extras import RealDictCursor

app = Flask(__name__)

DB_HOST = "127.0.0.1"       # Local PostgreSQL on your AWS EC2
DB_NAME = "parking_info_db"
DB_USER = "postgres"
DB_PASS = "ECE655_SQL_Backend"

# --- Database helper ---
def get_db_connection():
    return psycopg2.connect(
        host=DB_HOST,
        dbname=DB_NAME,
        user=DB_USER,
        password=DB_PASS
    )

# -----------------------------------------------------------
# 🔹 GET Endpoint: Return latest parking data
# -----------------------------------------------------------
@app.route('/parking/latest', methods=['GET'])
def get_latest_parking():
    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)

        cur.execute("""
            SELECT * FROM parking_levels
            ORDER BY id DESC
            LIMIT 1;
        """)

        row = cur.fetchone()
        cur.close()
        conn.close()

        if row is None:
            return jsonify({"message": "No data found"}), 404

        return jsonify(row), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# -----------------------------------------------------------
# 🔹 POST Endpoint: Insert new parking data
# -----------------------------------------------------------
@app.route('/parking/update', methods=['POST'])
def insert_parking():
    try:
        data = request.get_json()

        l1 = data.get("level_1")
        l2 = data.get("level_2")
        l3 = data.get("level_3")
        l4 = data.get("level_4")
        l5 = data.get("level_5")

        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO parking_levels 
            (level_1_vehicles, level_2_vehicles, level_3_vehicles, level_4_vehicles, level_5_vehicles)
            VALUES (%s, %s, %s, %s, %s);
        """, (l1, l2, l3, l4, l5))

        conn.commit()
        cur.close()
        conn.close()

        return jsonify({"status": "success"}), 201

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500


# -----------------------------------------------------------
# Run server
# -----------------------------------------------------------
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
