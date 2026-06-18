import React, { useState } from "react";
import axios from "axios";
import "./AdminLogin.css";

function AdminLogin({ onAdminLogin, goBack }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const loginAdmin = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(
        "http://127.0.0.1:5001/admin-login",
        {
          username,
          password,
        }
      );

      if (res.data.message === "success") {
        alert("Admin Login Successful");
        onAdminLogin();
      } else {
        alert("Invalid Admin Credentials");
      }
    } catch (error) {
      console.error("Login Error:", error);

      if (error.response) {
        alert(error.response.data.message);
      } else {
        alert("Cannot connect to Flask server");
      }
    }
  };

  return (
    <div className="admin-login-container">
      <button className="back-btn" onClick={goBack}>
        ← Back
      </button>

      <div className="admin-card">
        <h2>Admin Login</h2>

        <form onSubmit={loginAdmin}>
          <input
            type="text"
            placeholder="Admin Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}

export default AdminLogin;