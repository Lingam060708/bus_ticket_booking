import React, { useState } from "react";
import axios from "axios";
import "./PassengerDetails.css";

function PassengerDetails({ onTicketGenerated }) {
  const selectedSeats =
    JSON.parse(localStorage.getItem("selectedSeats")) || [];

  const bus =
    JSON.parse(localStorage.getItem("selectedBus"));

  const [contact, setContact] = useState("");

  const [passengers, setPassengers] = useState(
    selectedSeats.map((seat) => ({
      seat_number: seat,
      passenger_name: "",
      age: "",
      gender: "Male",
    }))
  );

  if (!bus) {
    return <h2>Session expired. Please book again.</h2>;
  }

  const handleChange = (
    index,
    field,
    value
  ) => {
    const updated = [...passengers];
    updated[index][field] = value;
    setPassengers(updated);
  };

  const saveBookingAndTicket = async (
    paymentId
  ) => {
    try {
      let firstTicketId = null;

      for (const seat of selectedSeats) {
        await axios.post(
          "http://127.0.0.1:5001/book-seat",
          {
            bus_id: bus.bus_id,
            seat_number: seat,
            passenger_name:
              localStorage.getItem("userName"),
            amount: bus.price,
          }
        );
      }

      for (let p of passengers) {
        const res = await axios.post(
          "http://127.0.0.1:5001/save-ticket",
          {
            payment_id: paymentId,
            bus_id: bus.bus_id,
            passenger_name:
              p.passenger_name,
            age: p.age,
            gender: p.gender,
            contact_number: contact,
            seat_number: p.seat_number,
            amount: bus.price,
          }
        );

        if (!firstTicketId) {
          firstTicketId =
            res.data.ticket_id;
        }
      }

      alert("Ticket Generated Successfully");

      onTicketGenerated(firstTicketId);
    } catch (err) {
      console.error(err);

      alert(
        err?.response?.data?.message ||
          "Booking Failed"
      );
    }
  };

  const proceedPayment = () => {
    if (!contact.trim()) {
      alert("Enter Contact Number");
      return;
    }

    if (contact.length < 10) {
      alert("Enter Valid Contact Number");
      return;
    }

    for (let p of passengers) {
      if (!p.passenger_name.trim()) {
        alert(
          `Enter name for seat ${p.seat_number}`
        );
        return;
      }

      if (!p.age) {
        alert(
          `Enter age for seat ${p.seat_number}`
        );
        return;
      }
    }

    const options = {
      key: "rzp_test_SyEake7SXg5SeL",

      amount:
        selectedSeats.length *
        bus.price *
        100,

      currency: "INR",

      name: "Bus Ticket Booking",

      description:
        "Seat Booking Payment",

      handler: function (response) {
        saveBookingAndTicket(
          response.razorpay_payment_id
        );
      },

      prefill: {
        name:
          localStorage.getItem(
            "userName"
          ) || "",
        email: "test@gmail.com",
        contact: contact,
      },

      theme: {
        color: "#3399cc",
      },
    };

    const rzp =
      new window.Razorpay(options);

    rzp.open();
  };

  return (
    <div className="passenger-container">
      <h2>Passenger Details</h2>

      <div className="contact-section">
        <input
          type="text"
          placeholder="Contact Number"
          value={contact}
          onChange={(e) =>
            setContact(e.target.value)
          }
        />
      </div>

      {passengers.map((p, index) => (
        <div
          key={index}
          className="passenger-card"
        >
          <h3>
            Seat: {p.seat_number}
          </h3>

          <input
            type="text"
            placeholder="Passenger Name"
            value={p.passenger_name}
            onChange={(e) =>
              handleChange(
                index,
                "passenger_name",
                e.target.value
              )
            }
          />

          <input
            type="number"
            placeholder="Age"
            value={p.age}
            onChange={(e) =>
              handleChange(
                index,
                "age",
                e.target.value
              )
            }
          />

          <select
            value={p.gender}
            onChange={(e) =>
              handleChange(
                index,
                "gender",
                e.target.value
              )
            }
          >
            <option value="Male">
              Male
            </option>

            <option value="Female">
              Female
            </option>

            <option value="Other">
              Other
            </option>
          </select>
        </div>
      ))}

      <button
        className="generate-btn"
        onClick={proceedPayment}
      >
        Proceed To Payment
      </button>
    </div>
  );
}

export default PassengerDetails;