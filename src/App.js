import React, { useState } from "react";
import Login from "./Login";
import AdminLogin from "./AdminLogin";
import AdminDashboard from "./AdminDashboard";
import Register from "./Register";
import BusSearch from "./BusSearch";
import SeatBooking from "./SeatBooking";
import PassengerDetails from "./PassengerDetails";
import TicketPage from "./TicketPage";
import "./App.css";
import "./Auth.css";

function App() {
  const [page, setPage] = useState("login");
  const [ticketId, setTicketId] = useState(null);

  return (
    <div className="app">
      <h1>Bus Ticket Booking System</h1>

      {page === "login" && (
        <Login
          onLogin={() => setPage("bussearch")}
          goToRegister={() => setPage("register")}
          goToAdminLogin={() => setPage("adminlogin")}
        />
      )}

      {page === "register" && (
        <Register
          goToLogin={() => setPage("login")}
        />
      )}
      {page === "adminlogin" && (
        <AdminLogin
          onAdminLogin={() => setPage("admindashboard")}
          goBack={() => setPage("login")}
        />
      )}

      {page === "admindashboard" && (
        <AdminDashboard
          goBack={() => setPage("login")}
        />
      )}

      {page === "bussearch" && (
        <BusSearch
          goToSeatBooking={() => setPage("seatbooking")}
          goBack={() => setPage("login")}
        />
      )}

       {page === "seatbooking" && (
        <SeatBooking
          goBack={() => setPage("bussearch")}
          goToPassengerDetails={() => setPage("passengerdetails")}
        />
      )}

      {page === "passengerdetails" && (
        <PassengerDetails
          onTicketGenerated={(id) => {
            setTicketId(id);
            setPage("ticket");
          }}
        />
      )}

      {page === "ticket" && (
        <TicketPage
          ticketId={ticketId}
        />
      )}

    </div>
  );
}

export default App;