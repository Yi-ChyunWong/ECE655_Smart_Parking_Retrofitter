from flask import Flask, request, jsonify
import psycopg2
from psycopg2.extras import RealDictCursor
import base64
from flask import send_file
from io import BytesIO
from flask import render_template_string

app = Flask(__name__)

DB_HOST = "127.0.0.1"
DB_NAME = "parking_info_db"
DB_USER = "postgres"
DB_PASS = "ECE655_SQL_Backend"

def get_db_connection():
    return psycopg2.connect(
        host=DB_HOST,
        dbname=DB_NAME,
        user=DB_USER,
        password=DB_PASS
    )

@app.route('/parking/latest', methods=['GET'])
def get_latest_parking():
    garage_id = request.args.get("id")
    if not garage_id:
        return jsonify({"error": "Missing 'id' query parameter"}), 400

    try:
        conn = get_db_connection()
        cur = conn.cursor(cursor_factory=RealDictCursor)

        cur.execute("""
            SELECT * FROM garages
            WHERE id = %s
            LIMIT 1;
        """, (garage_id,))

        row = cur.fetchone()
        cur.close()
        conn.close()

        if row is None:
            return jsonify({"message": f"No data found for garage id '{garage_id}'"}), 404

        return jsonify(row), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/parking/update', methods=['POST'])
def upsert_parking():
    try:
        data = request.get_json()
        garage_id = data.get("id")
        if not garage_id:
            return jsonify({"error": "Missing 'id' in request body"}), 400

        state = data.get("state")
        country = data.get("country")
        address = data.get("address")
        latitude = data.get("latitude")
        longitude = data.get("longitude")
        capacity = data.get("capacity")
        vehicles = data.get("vehicles")
        vacancies = data.get("vacancies")
        levels = data.get("levels")
        level_capacity = data.get("level_capacity")
        level_vehicles = data.get("level_vehicles")
        level_vacancies = data.get("level_vacancies")

        conn = get_db_connection()
        cur = conn.cursor()

        # Check if garage exists
        cur.execute("SELECT 1 FROM garages WHERE id = %s;", (garage_id,))
        exists = cur.fetchone()

        if exists:
            # Update existing garage
            cur.execute("""
                UPDATE garages
                SET state=%s, country=%s, address=%s, latitude=%s, longitude=%s,
                    capacity=%s, vehicles=%s, vacancies=%s,
                    levels=%s, level_capacity=%s, level_vehicles=%s, level_vacancies=%s
                WHERE id=%s;
            """, (state, country, address, latitude, longitude, capacity,
                  vehicles, vacancies, levels, level_capacity, level_vehicles,
                  level_vacancies, garage_id))
            action = "updated"
        else:
            # Insert new garage
            cur.execute("""
                INSERT INTO garages
                (id, state, country, address, latitude, longitude, capacity, vehicles, vacancies,
                 levels, level_capacity, level_vehicles, level_vacancies)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s);
            """, (garage_id, state, country, address, latitude, longitude, capacity, vehicles,
                  vacancies, levels, level_capacity, level_vehicles, level_vacancies))
            action = "inserted"

        conn.commit()
        cur.close()
        conn.close()

        return jsonify({"status": "success", "action": action}), 200

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/parking/image', methods=['POST'])
def post_image():
    try:
        data = request.get_json()
        image_id = data.get("id")        
        filename = data.get("filename")
        image_bytes = base64.b64decode(data.get("image_b64"))

        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute("""
            INSERT INTO garage_images (id, filename, image_data)
            VALUES (%s, %s, %s)
            ON CONFLICT (id) DO UPDATE
            SET filename = EXCLUDED.filename,
                image_data = EXCLUDED.image_data;
        """, (image_id, filename, image_bytes))

        conn.commit()
        cur.close()
        conn.close()

        return jsonify({"status": "success"}), 201

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/parking/image/<string:image_id>', methods=['GET'])
def get_image(image_id):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("SELECT filename, image_data FROM garage_images WHERE id=%s", (image_id,))
        row = cur.fetchone()
        cur.close()
        conn.close()

        if row is None:
            return jsonify({"error": "Image not found"}), 404

        return send_file(
                BytesIO(row[1]),
                mimetype='application/octet-stream' 
            )

    except Exception as e:
        return jsonify({"error": str(e)}), 500
        
@app.route("/parking/image_page/<string:image_id>")
def serve_image_page(image_id):
    html = f"""
    <html>
        <body style="margin:0; padding:0; background:black;">
            <img src="http://3.151.51.243:5000/parking/image/{image_id}" 
                 style="width:100%; height:auto; display:block;" />
        </body>
    </html>
    """
    return render_template_string(html)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000)
