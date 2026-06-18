import React, { useEffect, useState } from "react";
import axios from "axios";
import "./SeatBooking.css";

function SeatBooking({ goBack, goToPassengerDetails }) {
  const [bus, setBus] = useState(null);
  const [bookedSeats, setBookedSeats] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);

  const storedBus = localStorage.getItem("selectedBus")
    ? JSON.parse(localStorage.getItem("selectedBus"))
    : null;

  useEffect(() => {
    if (!storedBus) {
      alert("No Bus Selected");
      return;
    }

    setBus(storedBus);
    loadBookedSeats(storedBus.bus_id);
  }, []);

  const loadBookedSeats = async (busId) => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:5001/booked-seats/${busId}`
      );

      setBookedSeats(res.data);
    } catch (err) {
      console.error(err);
      alert("Unable to load booked seats");
    }
  };

  const seats = [];

  for (let i = 1; i <= 20; i++) {
    seats.push(`A${i}`);
  }

  const handleSeatClick = (seat) => {
    if (bookedSeats.includes(seat)) return;

    if (selectedSeats.includes(seat)) {
      setSelectedSeats(
        selectedSeats.filter((s) => s !== seat)
      );
      return;
    }

    if (selectedSeats.length >= 6) {
      alert("Maximum 6 seats allowed");
      return;
    }

    setSelectedSeats([...selectedSeats, seat]);
  };

  const continueBooking = () => {
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat");
      return;
    }

    localStorage.setItem(
      "selectedSeats",
      JSON.stringify(selectedSeats)
    );

    localStorage.setItem(
      "selectedBus",
      JSON.stringify(bus)
    );

    goToPassengerDetails();
  };

  if (!bus) {
    return <h2>Loading Bus...</h2>;
  }

  return (
    <div className="seat-container">
      <button
        className="back-btn"
        onClick={goBack}
      >
        ← Back
      </button>

      <div className="bus-card">
        <h2>{bus.bus_name}</h2>

        <p>
          {bus.from_location} → {bus.to_location}
        </p>

        <p>Price: ₹{bus.price}</p>

        <p>
          Selected Seats: {selectedSeats.join(", ")}
        </p>

        <p>
          Total: ₹
          {selectedSeats.length * bus.price}
        </p>
      </div>

      <div className="seat-grid">
        {seats.map((seat) => {
          const isBooked =
            bookedSeats.includes(seat);

          const isSelected =
            selectedSeats.includes(seat);

          return (
            <button
              key={seat}
              disabled={isBooked}
              onClick={() =>
                handleSeatClick(seat)
              }
              className={
                isBooked
                  ? "booked"
                  : isSelected
                  ? "selected"
                  : "available"
              }
            >
              {seat}
            </button>
          );
        })}
      </div>

      <button
        className="pay-btn"
        onClick={continueBooking}
      >
        Continue
      </button>
    </div>
  );
}

export default SeatBooking;