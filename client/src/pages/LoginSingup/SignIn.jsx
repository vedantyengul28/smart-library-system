import { useState } from "react";
import "../Assets/css/login.css";
import axios from "axios";
import { toast } from "react-toastify";
import { Navigate, useNavigate } from "react-router-dom";

const Signin = ({ onLogin }) => {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const navigate = useNavigate();
  
  const handleInputs = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const submitForm = async () => {
    try {
      const response = await axios.post(`https://smart-library-system-bhoy.onrender.com/login`, formData);

      if (response.status === 200) {
        toast.success("Login Successful!");
        onLogin(response.data.user, response.data.token);
        navigate("/home");
      }
    } catch (error) {
      toast.error(error.response?.data?.msg || "Invalid credentials");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h2>Welcome Back</h2>
        <p>Login to your ENTC Smart Library account.</p>
        
        <div className="auth-form">
          <div className="input-group">
            <label>Email Address</label>
            <input name="username" type="email" placeholder="email@example.com" onChange={handleInputs} />
          </div>
          <div className="input-group">
            <label>Password</label>
            <input name="password" type="password" placeholder="••••••••" onChange={handleInputs} />
          </div>
          
          <button className="auth-btn" onClick={submitForm}>Login Now</button>
          <p className="auth-footer">New student? <a href="/signup">Create account</a></p>
        </div>
      </div>
    </div>
  );
};

export default Signin;
