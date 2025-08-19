import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Signup = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async () => {
    setError("");

    if (!formData.username || !formData.email || !formData.password) {
      setError("⚠️ All fields are required.");
      return;
    }

    if (formData.password.length < 6) {
      setError("❌ Password must be at least 6 characters.");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/register-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Registration failed.");
        return;
      }

      alert("✅ Registered successfully! Please login.");
      navigate("/"); // or /login
    } catch (err) {
      console.error("Signup error:", err);
      setError("❌ Something went wrong.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <h1 className="text-3xl font-bold text-blue-600 mb-6">Create an Account</h1>

      <input 
        type="text" 
        name="username"
        value={formData.username}
        onChange={handleChange}
        placeholder="Username" 
        className="p-3 mb-4 border rounded w-80"
      />
      <input 
        type="email" 
        name="email"
        value={formData.email}
        onChange={handleChange}
        placeholder="Email" 
        className="p-3 mb-4 border rounded w-80"
      />
      <input 
        type="password" 
        name="password"
        value={formData.password}
        onChange={handleChange}
        placeholder="Password" 
        className="p-3 mb-4 border rounded w-80"
      />

      <button
        onClick={handleSubmit}
        className="p-3 bg-green-500 text-white rounded w-80 hover:bg-green-700"
      >
        Sign Up
      </button>

      {error && <p className="mt-4 text-red-600 font-medium">{error}</p>}
    </div>
  );
};

export default Signup;
