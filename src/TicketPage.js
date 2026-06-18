import React, { useEffect, useState } from "react";
import axios from "axios";
import "./TicketPage.css";

function TicketPage({ ticketId }) {
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!ticketId) {
      setError("Invalid Ticket ID");
      return;
    }

    loadTicket();
  }, [ticketId]);

  const loadTicket = async () => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:5001/ticket/${ticketId}`
      );

      if (!res.data) {
        setError("Ticket not found");
        return;
      }

      setTicket(res.data);
    } catch (err) {
      console.error("Ticket Load Error:", err);
      setError("Failed to load ticket from server");
    }
  };

  if (error) {
    return (
      <div className="ticket-page">
        <h2 style={{ color: "red" }}>{error}</h2>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="ticket-page">
        <h2>Loading Ticket...</h2>
      </div>
    );
  }

  const passengers = ticket.passengers || [];

  const passengerText = passengers
    .map(
      (p, index) => `
Passenger ${index + 1}

Name: ${p.passenger_name}
Seat: ${p.seat_number}
Age: ${p.age}
Gender: ${p.gender}
`
    )
    .join("\n");

  const whatsappText = `
🎫 BUS TICKET

Ticket ID: ${ticket.ticket_id}
Payment ID: ${ticket.payment_id}

Bus Name: ${ticket.bus_name}

Route:
${ticket.from_location} → ${ticket.to_location}

Departure:
${ticket.departure_time}

Arrival:
${ticket.arrival}

--------------------------------

${passengerText}

--------------------------------

Contact:
${ticket.contact_number}

Amount Paid:
₹${ticket.amount}
`;

  const whatsappUrl = `https://wa.me/91${ticket.contact_number}?text=${encodeURIComponent(
    whatsappText
  )}`;

  return (
    <div className="ticket-page">
      <div className="ticket-card">

        <div className="ticket-header">
          <h2>🎫 Bus Ticket</h2>
          <p>Safe Journey</p>
        </div>

        <div className="ticket-body">

          <h3>Bus Information</h3>

          <div className="ticket-row">
            <span>Bus Name</span>
            <span>{ticket.bus_name}</span>
          </div>

          <div className="ticket-row">
            <span>Route</span>
            <span>
              {ticket.from_location} → {ticket.to_location}
            </span>
          </div>

          <div className="ticket-row">
            <span>Departure</span>
            <span>{ticket.departure_time}</span>
          </div>

          <div className="ticket-row">
            <span>Arrival</span>
            <span>{ticket.arrival}</span>
          </div>

          <hr />

          <h3>Passenger Information</h3>

          {passengers.length > 0 ? (
            passengers.map((passenger, index) => (
              <div key={index} className="passenger-block">

                <h4>
                  Passenger {index + 1}
                </h4>

                <div className="ticket-row">
                  <span>Name</span>
                  <span>{passenger.passenger_name}</span>
                </div>

                <div className="ticket-row">
                  <span>Age</span>
                  <span>{passenger.age}</span>
                </div>

                <div className="ticket-row">
                  <span>Gender</span>
                  <span>{passenger.gender}</span>
                </div>

                <div className="ticket-row">
                  <span>Seat Number</span>
                  <span>{passenger.seat_number}</span>
                </div>

                {index !== passengers.length - 1 && <hr />}
              </div>
            ))
          ) : (
            <p>No Passenger Data Found</p>
          )}

          <div className="ticket-row">
            <span>Contact Number</span>
            <span>{ticket.contact_number}</span>
          </div>

          <hr />

          <h3>Booking Information</h3>

          <div className="ticket-row">
            <span>Ticket ID</span>
            <span>{ticket.ticket_id}</span>
          </div>

          <div className="ticket-row">
            <span>Payment ID</span>
            <span>{ticket.payment_id}</span>
          </div>

          <div className="ticket-row">
            <span>Amount Paid</span>
            <span>₹{ticket.amount}</span>
          </div>

        </div>

        <div className="ticket-footer">
          <button
            className="whatsapp-btn"
            onClick={() => window.open(whatsappUrl, "_blank")}
          >
            Share Ticket on WhatsApp
          </button>
        </div>

      </div>
    </div>
  );
}

export default TicketPage;