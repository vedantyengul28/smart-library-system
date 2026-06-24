import React, { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import "../Assets/css/login.css";

const SignUp = () => {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    password: "",
    phone: "",
    userType: "student"
  });

  const handleInputs = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const submitForm = async () => {
    try {
      const res = await axios.post("https://smart-library-system-bhoy.onrender.com/register", formData);
      if (res.status === 200) {
        toast.success("Registration Successful! Please Login.");
        setTimeout(() => window.location.href = "/signin", 2000);
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Registration Failed");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Join ENTC Library</h2>
        <p>Access smart resources for your engineering journey.</p>
        
        <div className="auth-form">
          <div className="input-group">
            <label>Full Name</label>
            <input name="name" type="text" placeholder="Enter your name" onChange={handleInputs} />
          </div>
          <div className="input-group">
            <label>Email Address</label>
            <input name="username" type="email" placeholder="email@example.com" onChange={handleInputs} />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input name="password" type="password" placeholder="••••••••" onChange={handleInputs} />
          </div>
          <div className="input-group">
            <label>Phone Number</label>
            <input name="phone" type="text" placeholder="99xxxxxx" onChange={handleInputs} />
          </div>
          <div className="input-group">
            <label>Role</label>
            <select name="userType" onChange={handleInputs}>
              <option value="student">Student</option>
              <option value="librarian">Librarian</option>
            </select>
          </div>
          
          <button className="auth-btn" onClick={submitForm}>Create Account</button>
          <p className="auth-footer">Already have an account? <a href="/signin">Login here</a></p>
        </div>
      </div>
    </div>
  );
};

export default SignUp;
