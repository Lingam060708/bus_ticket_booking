import React, { useEffect, useState } from "react";
import axios from "axios";
import "./BusSearch.css";

function BusSearch({ goToSeatBooking, goBack }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [buses, setBuses] = useState([]);
  const [error, setError] = useState("");
  const [seatInfo, setSeatInfo] = useState({});

  useEffect(() => {
    loadAllBuses();
  }, []);

  const loadAllBuses = async () => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:5001/all-buses"
      );

      setBuses(res.data);

      res.data.forEach((bus) => {
        loadSeatCount(bus.bus_id);
      });
    } catch (err) {
      console.error(err);
      setError("Unable to load buses");
    }
  };

  const loadSeatCount = async (busId) => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:5001/seat-count/${busId}`
      );

      setSeatInfo((prev) => ({
        ...prev,
        [busId]: res.data,
      }));
    } catch (err) {
      console.error(err);
    }
  };

  const searchBuses = async (e) => {
    e.preventDefault();

    if (!from.trim() || !to.trim()) {
      setError("Please enter both locations");
      return;
    }

    try {
      const res = await axios.get(
        "http://127.0.0.1:5001/search-buses",
        {
          params: {
            from,
            to,
          },
        }
      );

      setBuses(res.data);

      res.data.forEach((bus) => {
        loadSeatCount(bus.bus_id);
      });

      setError("");
    } catch (err) {
      console.error(err);
      setError("Unable to fetch buses");
    }
  };

  const selectBus = (bus) => {
    localStorage.setItem(
      "selectedBus",
      JSON.stringify(bus)
    );

    goToSeatBooking();
  };

  return (
    <div className="search-container">
      <button
        className="back-btn"
        onClick={goBack}
      >
        ← Back
      </button>

      <h2>Available Buses</h2>

      <form
        className="search-form"
        onSubmit={searchBuses}
      >
        <input
          type="text"
          placeholder="From"
          value={from}
          onChange={(e) =>
            setFrom(e.target.value)
          }
        />

        <input
          type="text"
          placeholder="To"
          value={to}
          onChange={(e) =>
            setTo(e.target.value)
          }
        />

        <button type="submit">
          Search
        </button>
      </form>

      {error && (
        <p className="error">
          {error}
        </p>
      )}

      <div className="bus-list">
        {buses.length > 0 ? (
          buses.map((bus) => {
            const seat =
              seatInfo[bus.bus_id];

            return (
              <div
                key={bus.bus_id}
                className="bus-card"
              >
                <h3>{bus.bus_name}</h3>

                <p>
                  {bus.from_location} →{" "}
                  {bus.to_location}
                </p>

                <p>
                  Departure:{" "}
                  {bus.departure_time}
                </p>

                <p>
                  Arrival: {bus.arrival}
                </p>

                <p>
                  Fare: ₹{bus.price}
                </p>

                <p
                  style={{
                    color:
                      seat &&
                      seat.available <= 5
                        ? "red"
                        : "green",
                    fontWeight: "bold",
                  }}
                >
                  Seats Available:{" "}
                  {seat
                    ? `${seat.available}/${seat.total}`
                    : "Loading..."}
                </p>

                <button
                  onClick={() =>
                    selectBus(bus)
                  }
                >
                  Select Bus
                </button>
              </div>
            );
          })
        ) : (
          <p>No buses found</p>
        )}
      </div>
    </div>
  );
}

export default BusSearch;