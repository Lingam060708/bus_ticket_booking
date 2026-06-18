from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)

db_config = {
    "host": "localhost",
    "user": "root",
    "password": "Dharshini@2006",
    "database": "bus_ticket_booking"
}


def get_db_connection():
    return mysql.connector.connect(**db_config)


# ---------------- LOGIN ----------------

@app.route('/login', methods=['POST'])
def login():

    try:

        data = request.get_json()

        email = data.get("email")
        password = data.get("password")

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM user WHERE email=%s AND password=%s",
            (email, password)
        )

        user = cursor.fetchone()

        cursor.close()
        conn.close()

        if user:
            return jsonify({
                "message": "success",
                "name": user["name"],
                "email": user["email"]
            })

        return jsonify({"message": "failure"})

    except Exception as e:
        return jsonify({"message": str(e)}), 500


# ---------------- REGISTER ----------------

@app.route('/register', methods=['POST'])
def register():

    try:

        data = request.get_json()

        name = data.get("name")
        email = data.get("email")
        password = data.get("password")

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            "INSERT INTO user(name,email,password) VALUES(%s,%s,%s)",
            (name, email, password)
        )

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({"message": "success"})

    except Exception as e:
        return jsonify({"message": str(e)}), 500

@app.route('/admin-login', methods=['POST'])
def admin_login():
    try:
        data = request.get_json()

        if not data:
            return jsonify({"message": "No data received"}), 400

        username = data.get("username")
        password = data.get("password")

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        query = """
            SELECT *
            FROM admin
            WHERE username=%s
            AND password=%s
        """

        cursor.execute(query, (username, password))
        admin = cursor.fetchone()

        cursor.close()
        conn.close()

        if admin:
            return jsonify({
                "message": "success"
            })

        return jsonify({
            "message": "failure"
        })

    except Exception as e:
        print("ERROR:", str(e))
        return jsonify({
            "message": str(e)
        }), 500


@app.route('/all-buses', methods=['GET'])
def all_buses():

    try:

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                b.bus_id,
                b.bus_name,
                b.from_location,
                b.to_location,
                b.departure_time,
                b.arrival,
                b.price,

                (
                    20 - (
                        SELECT COUNT(*)
                        FROM bookings bk
                        WHERE bk.bus_id = b.bus_id
                    )
                ) AS available_seats

            FROM buses b
            ORDER BY b.bus_id ASC
            """
        )

        buses = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify(buses)

    except Exception as e:
        return jsonify({"message": str(e)}), 500

@app.route('/add-bus', methods=['POST'])
def add_bus():

    try:

        data = request.get_json()

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO buses
            (
                bus_name,
                from_location,
                to_location,
                departure_time,
                arrival,
                price,
                available_seats
            )
            VALUES(%s,%s,%s,%s,%s,%s,%s)
            """,
            (
                data["bus_name"],
                data["from_location"],
                data["to_location"],
                data["departure_time"],
                data["arrival"],
                data["price"],
                20
            )
        )

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Bus Added Successfully"
        })

    except Exception as e:
        return jsonify({"message": str(e)}), 500
@app.route('/all-bookings', methods=['GET'])
def all_bookings():

    try:

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                b.booking_id,
                b.passenger_name,
                b.seat_number,
                b.amount,
                bs.bus_name,
                bs.departure_time,
                bs.from_location,
                bs.to_location
            FROM bookings b
            INNER JOIN buses bs
            ON b.bus_id = bs.bus_id
            ORDER BY b.booking_id DESC
            """
        )

        bookings = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify(bookings)

    except Exception as e:
        return jsonify({"message": str(e)}), 500

@app.route('/seat-count/<int:bus_id>', methods=['GET'])
def seat_count(bus_id):

    try:

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            """
            SELECT COUNT(*)
            FROM bookings
            WHERE bus_id=%s
            """,
            (bus_id,)
        )

        booked = cursor.fetchone()[0]

        cursor.close()
        conn.close()

        return jsonify({
            "booked": booked,
            "available": 20 - booked,
            "total": 20
        })

    except Exception as e:
        return jsonify({"message": str(e)}), 500

@app.route('/delete-bus/<int:bus_id>', methods=['DELETE'])
def delete_bus(bus_id):

    try:

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            "DELETE FROM buses WHERE bus_id=%s",
            (bus_id,)
        )

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Bus deleted successfully"
        })

    except Exception as e:
        return jsonify({
            "message": str(e)
        }), 500
                                        
# ---------------- SEARCH BUSES ----------------

@app.route('/search-buses', methods=['GET'])
def search_buses():

    try:

        from_location = request.args.get("from")
        to_location = request.args.get("to")

        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT *
            FROM buses
            WHERE from_location=%s
            AND to_location=%s
            """,
            (from_location, to_location)
        )

        buses = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify(buses)

    except Exception as e:
        return jsonify({"message": str(e)}), 500


# ---------------- BOOK SEAT ----------------

@app.route('/book-seat', methods=['POST'])
def book_seat():
    try:
        data = request.get_json()

        bus_id = data.get("bus_id")
        seat_number = data.get("seat_number")
        passenger_name = data.get("passenger_name")
        amount = data.get("amount")

        conn = get_db_connection()
        cursor = conn.cursor()

        # Check if seat is already booked
        cursor.execute(
            """
            SELECT * FROM bookings
            WHERE bus_id=%s AND seat_number=%s
            """,
            (bus_id, seat_number)
        )

        existing = cursor.fetchone()

        if existing:
            cursor.close()
            conn.close()
            return jsonify({
                "message": "Seat already booked"
            }), 400

        # Check available seats
        cursor.execute(
            """
            SELECT available_seats
            FROM buses
            WHERE bus_id=%s
            """,
            (bus_id,)
        )

        seat_data = cursor.fetchone()

        if not seat_data:
            cursor.close()
            conn.close()
            return jsonify({
                "message": "Bus not found"
            }), 404

        if seat_data[0] <= 0:
            cursor.close()
            conn.close()
            return jsonify({
                "message": "No seats available"
            }), 400

        # Insert booking
        cursor.execute(
            """
            INSERT INTO bookings
            (bus_id, seat_number, passenger_name, amount)
            VALUES (%s, %s, %s, %s)
            """,
            (bus_id, seat_number, passenger_name, amount)
        )

        # Reduce available seats
        cursor.execute(
            """
            UPDATE buses
            SET available_seats = available_seats - 1
            WHERE bus_id=%s
            """,
            (bus_id,)
        )

        conn.commit()

        cursor.close()
        conn.close()

        return jsonify({
            "message": "Booking Successful"
        })

    except Exception as e:
        print("BOOKING ERROR:", e)
        return jsonify({
            "message": str(e)
        }), 500

# ---------------- TEST ----------------

@app.route('/test')
def test():
    return "Server Working"

@app.route('/booked-seats/<int:bus_id>', methods=['GET'])
def get_booked_seats(bus_id):

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            """
            SELECT seat_number
            FROM bookings
            WHERE bus_id = %s
            """,
            (bus_id,)
        )

        rows = cursor.fetchall()

        cursor.close()
        conn.close()

        seats = [row[0] for row in rows]

        return jsonify(seats)

    except Exception as e:
        return jsonify({"message": str(e)}), 500

# ---------------- SAVE TICKET ----------------

@app.route('/save-ticket', methods=['POST'])
def save_ticket():
    try:
        data = request.get_json()

        conn = get_db_connection()
        cursor = conn.cursor()

        cursor.execute(
            """
            INSERT INTO tickets
            (
                payment_id,
                bus_id,
                passenger_name,
                age,
                gender,
                contact_number,
                seat_number,
                amount
            )
            VALUES (%s,%s,%s,%s,%s,%s,%s,%s)
            """,
            (
                data["payment_id"],
                data["bus_id"],
                data["passenger_name"],
                data["age"],
                data["gender"],
                data["contact_number"],
                data["seat_number"],
                data["amount"]
            )
        )

        conn.commit()

        ticket_id = cursor.lastrowid

        cursor.close()
        conn.close()

        return jsonify({
            "message": "success",
            "ticket_id": ticket_id
        })

    except Exception as e:
        print("ERROR:", e)
        return jsonify({"message": str(e)}), 500
# ---------------- GET TICKET ----------------

@app.route('/ticket/<int:ticket_id>', methods=['GET'])
def get_ticket(ticket_id):

    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM tickets WHERE ticket_id=%s",
            (ticket_id,)
        )

        first = cursor.fetchone()

        if not first:
            return jsonify({"message": "Ticket not found"}), 404

        payment_id = first["payment_id"]

        cursor.execute(
            """
            SELECT
                passenger_name,
                age,
                gender,
                seat_number
            FROM tickets
            WHERE payment_id=%s
            ORDER BY ticket_id
            """,
            (payment_id,)
        )

        passengers = cursor.fetchall()

        cursor.execute(
            """
            SELECT bus_name, from_location, to_location, departure_time, arrival
            FROM buses
            WHERE bus_id=%s
            """,
            (first["bus_id"],)
        )

        bus = cursor.fetchone()

        # ✅ FIXED INDENTATION HERE
        seat_count = len(passengers)
        total_amount = seat_count * first["amount"]

        result = {
            "ticket_id": first["ticket_id"],
            "payment_id": first["payment_id"],
            "contact_number": first["contact_number"],
            "amount": total_amount,
            "bus_name": bus["bus_name"],
            "from_location": bus["from_location"],
            "to_location": bus["to_location"],
            "departure_time": bus["departure_time"],
            "arrival": bus["arrival"],
            "passengers": passengers
        }

        return jsonify(result)

    except Exception as e:
        print("ERROR:", e)
        return jsonify({"message": str(e)}), 500
          
if __name__ == '__main__':
    app.run(port=5001, debug=True)