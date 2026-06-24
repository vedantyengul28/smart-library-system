import { Routes, Route, BrowserRouter as Router, Navigate } from "react-router-dom";
import SignIn from "./pages/LoginSingup/SignIn.jsx";
import SignUp from "./pages/LoginSingup/SignUp.jsx";
import Profile from "./pages/Pages/Profile/Profile";
import { useEffect, useState } from "react";
import axios from "axios";
import Navbar from "./pages/Components/Navbar";
import LandingPage from "./pages/Pages/LandingPage";
import Cart from "./pages/Pages/Cart/Cart";
import EditProfile from "./pages/Pages/Profile/EditProfile"
import Borrower from "./pages/Pages/Cart/Borrower";
import AdminDashboard from "./pages/Pages/Admin/Dashboard";
import LibrarianDashboard from "./pages/Pages/Librarian/Dashboard";
import StudentDashboard from "./pages/Pages/Student/Dashboard";
import Chatbot from "./pages/Components/Chatbot";
import Reports from "./pages/Pages/Reports/Reports";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }
    setIsLoading(false);

    // Add axios interceptor for 401 errors
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          logout();
          window.location.href = "/signin";
        }
        return Promise.reject(error);
      }
    );

    return () => axios.interceptors.response.eject(interceptor);
  }, []);

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    delete axios.defaults.headers.common["Authorization"];
  };

  if (isLoading) return <div className="loader">Loading...</div>;

  const getDashboard = () => {
    if (!user) return <SignIn onLogin={login} />;
    switch (user.userType) {
      case "admin": return <AdminDashboard />;
      case "librarian": return <LibrarianDashboard />;
      default: return <StudentDashboard user={user} />;
    }
  };

  return (
    <div className="app-container">
      <Router>
        {user && <Navbar user={user} logout={logout} />}
        <Routes>
          <Route path="/" element={user ? <Navigate to="/home" /> : <LandingPage />} />
          <Route path="/home" element={getDashboard()} />
          <Route path="/signup" element={user ? <Navigate to="/home" /> : <SignUp />} />
          <Route path="/signin" element={user ? <Navigate to="/home" /> : <SignIn onLogin={login} />} />
          <Route path="/cart" element={user ? <Cart user={user} /> : <Navigate to="/signin" />} />
          <Route path="/profile" element={user ? <Profile user={user} /> : <Navigate to="/signin" />} />
          <Route path="/reports" element={user ? <Reports /> : <Navigate to="/signin" />} />
          <Route path="/borrower" element={user && (user.userType === "librarian" || user.userType === "admin") ? <Borrower user={user} /> : <Navigate to="/home" />} />
        </Routes>
        {user && (user.userType === "student" || user.userType === "user") && <Chatbot />}
        <ToastContainer position="top-center" autoClose={2000} />
      </Router>
    </div>
  );
}

export default App;
