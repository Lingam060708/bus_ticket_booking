import React, { useState } from "react";
import "./Auth.css";
import axios from "axios";

function Register({ goToLogin }) {

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const submitData = async (e) => {

    e.preventDefault();

    try {

      const response = await axios.post(
        "http://127.0.0.1:5001/register",
        {
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }
      );

      console.log(response.data);

      if (
        response.data === "success" ||
        response.data.message === "success"
      ) {

        alert("Registration Successful");

        setFormData({
          name: "",
          email: "",
          password: "",
        });

        if (goToLogin) {
          goToLogin();
        }

      } else {
        alert("Registration Failed");
      }

    } catch (error) {
      console.error(error);
      alert("Server Error");
    }
  };

  return (
    <div className="auth-card">
      <h2>Register</h2>

      <form onSubmit={submitData}>

        <input
          type="text"
          placeholder="Username"
          value={formData.name}
          onChange={(e) =>
            setFormData({
              ...formData,
              name: e.target.value,
            })
          }
          required
        />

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

        <button type="submit">
          Register
        </button>

      </form>

      <p>
        Already have an account?{" "}
        <span
          className="link"
          onClick={goToLogin}
        >
          Login
        </span>
      </p>
    </div>
  );
}

export default Register;