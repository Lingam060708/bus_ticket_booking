import React, { useState } from "react";
import "./Auth.css";
import axios from "axios";

function Login({
  onLogin,
  goToRegister,
  goToAdminLogin
}) {

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      const response = await axios.post(
        "http://127.0.0.1:5001/login",
        {
          email: formData.email,
          password: formData.password,
        }
      );

      if (response.data.message === "success") {

        localStorage.setItem(
          "userName",
          response.data.name
        );

        localStorage.setItem(
          "userEmail",
          response.data.email
        );

        alert(
          `Welcome ${response.data.name}`
        );

        setFormData({
          email: "",
          password: "",
        });

        onLogin();

      } else {

        alert(
          "Invalid Email or Password"
        );

      }

    } catch (error) {

      console.error(error);

      alert(
        "Unable to connect to server"
      );

    }
  };

  return (
    <div className="auth-card">

      <h2>User Login</h2>

      <form onSubmit={handleSubmit}>

        <input
          type="email"
          placeholder="Email"
          value={formData.email}
          onChange={(e) =>
            setFormData({
              ...formData,
              email: e.target.value,
            })
          }
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={formData.password}
          onChange={(e) =>
            setFormData({
              ...formData,
              password: e.target.value,
            })
          }
          required
        />

        <button
          type="submit"
          className="login-btn"
        >
          Login
        </button>

      </form>

      <p>
        Don't have an account?{" "}
        <span
          className="link"
          onClick={goToRegister}
        >
          Register
        </span>
      </p>

      <hr />

      <button
        className="admin-btn"
        onClick={goToAdminLogin}
      >
        Admin Login
      </button>

    </div>
  );
}

export default Login;