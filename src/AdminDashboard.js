import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import "./AdminDashboard.css";

function AdminDashboard({ goBack }) {
  const [buses, setBuses] = useState([]);
  const [bookings, setBookings] = useState([]);

  const [busData, setBusData] = useState({
    bus_name: "",
    from_location: "",
    to_location: "",
    departure_time: "",
    arrival: "",
    price: "",
    available_seats: 20,
  });

  // ✅ useCallback prevents function re-creation issues
  const loadBuses = useCallback(async () => {
    try {
      const res = await axios.get("http://127.0.0.1:5001/all-buses");
      setBuses(res.data || []);
    } catch (error) {
      console.error("loadBuses error:", error);
    }
  }, []);

  const loadBookings = useCallback(async () => {
    try {
      const res = await axios.get("http://127.0.0.1:5001/all-bookings");
      setBookings(res.data || []);
    } catch (error) {
      console.error("loadBookings error:", error);
    }
  }, []);

  // ✅ SAFE useEffect (no memory leaks, no "" function crash)
  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (!isMounted) return;
      await loadBuses();
      await loadBookings();
    };

    fetchData();

    const interval = setInterval(() => {
      fetchData();
    }, 3000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [loadBuses, loadBookings]);

  // ---------------- ADD BUS ----------------
  const addBus = async (e) => {
    e.preventDefault();

    try {
      await axios.post("http://127.0.0.1:5001/add-bus", busData);

      alert("Bus Added Successfully");

      setBusData({
        bus_name: "",
        from_location: "",
        to_location: "",
        departure_time: "",
        arrival: "",
        price: "",
        available_seats: 20,
      });

      loadBuses();
    } catch (error) {
      console.error(error);
      alert("Failed to Add Bus");
    }
  };

  // ---------------- DELETE BUS ----------------
  const deleteBus = async (busId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this bus?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `http://127.0.0.1:5001/delete-bus/${busId}`
      );

      alert("Bus Deleted Successfully");
      loadBuses();
    } catch (error) {
      console.error(error);
      alert("Failed to Delete Bus");
    }
  };

  return (
    <div className="admin-dashboard">
      <button className="back-btn" onClick={goBack}>
        Logout
      </button>

      <h1>Admin Dashboard</h1>

      {/* ---------------- ADD BUS ---------------- */}
      <div className="section">
        <h2>Add Bus</h2>

        <form className="bus-form" onSubmit={addBus}>
          <input
            placeholder="Bus Name"
            value={busData.bus_name}
            onChange={(e) =>
              setBusData({ ...busData, bus_name: e.target.value })
            }
            required
          />

          <input
            placeholder="From Location"
            value={busData.from_location}
            onChange={(e) =>
              setBusData({
                ...busData,
                from_location: e.target.value,
              })
            }
            required
          />

          <input
            placeholder="To Location"
            value={busData.to_location}
            onChange={(e) =>
              setBusData({
                ...busData,
                to_location: e.target.value,
              })
            }
            required
          />

          <input
            placeholder="Departure Time"
            value={busData.departure_time}
            onChange={(e) =>
              setBusData({
                ...busData,
                departure_time: e.target.value,
              })
            }
            required
          />

          <input
            placeholder="Arrival Time"
            value={busData.arrival}
            onChange={(e) =>
              setBusData({ ...busData, arrival: e.target.value })
            }
            required
          />

          <input
            type="number"
            placeholder="Price"
            value={busData.price}
            onChange={(e) =>
              setBusData({ ...busData, price: e.target.value })
            }
            required
          />

          <button type="submit">Add Bus</button>
        </form>
      </div>

      {/* ---------------- BUS LIST ---------------- */}
      <div className="section">
        <h2>Bus List</h2>

        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Bus Name</th>
              <th>From</th>
              <th>To</th>
              <th>Departure</th>
              <th>Arrival</th>
              <th>Seats</th>
              <th>Price</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {buses.length > 0 ? (
              buses.map((bus) => (
                <tr key={bus.bus_id}>
                  <td>{bus.bus_id}</td>
                  <td>{bus.bus_name}</td>
                  <td>{bus.from_location}</td>
                  <td>{bus.to_location}</td>
                  <td>{bus.departure_time}</td>
                  <td>{bus.arrival}</td>

                  <td
                    style={{
                      color:
                        bus.available_seats <= 5
                          ? "red"
                          : "green",
                      fontWeight: "bold",
                    }}
                  >
                    {bus.available_seats}
                  </td>

                  <td>₹{bus.price}</td>

                  <td>
                    <button
                      className="delete-btn"
                      onClick={() => deleteBus(bus.bus_id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="9">No buses available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ---------------- BOOKINGS ---------------- */}
      <div className="section">
        <h2>Booking Details</h2>

        <table>
          <thead>
            <tr>
              <th>Passenger</th>
              <th>Bus</th>
              <th>Seat</th>
              <th>Time</th>
              <th>Amount</th>
            </tr>
          </thead>

          <tbody>
            {bookings.length > 0 ? (
              bookings.map((b, index) => (
                <tr key={index}>
                  <td>{b.passenger_name}</td>
                  <td>{b.bus_name}</td>
                  <td>{b.seat_number}</td>
                  <td>{b.departure_time}</td>
                  <td>₹{b.amount}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5">No bookings available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminDashboard;