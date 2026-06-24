import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../Assets/css/navbar.css";
import { toast } from "react-toastify";

import { Bell, User as UserIcon, LogOut, LayoutDashboard, ClipboardList, BookOpen, FileText } from "lucide-react";

const Navbar = ({ user, logout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleHomeClick = () => navigate("/home");
  const handleProfileClick = () => navigate("/profile");
  const handleReportsClick = () => navigate("/reports");
  const handelCart = () => {
    if (user.userType === "student" || user.userType === "user") {
      navigate("/cart");
    } else { 
      navigate("/borrower");
    }
  };

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/signin");
  };

  const isLinkActive = (path) => location.pathname === path;
  const unreadCount = user.notifications?.filter(n => !n.isRead).length || 0;

  return (
    <nav className="navbar-modern">
      <div className="nav-logo" onClick={handleHomeClick}>
        <img src="/assets/logo/college_logo.png" alt="Logo" className="navbar-logo-img" />
        <span className="logo-text">ENTC <span className="logo-sub">Smart Library</span></span>
      </div>
      
      <div className="nav-links">
        <div className={`nav-item ${isLinkActive("/home") ? "active" : ""}`} onClick={handleHomeClick}>
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </div>
        <div className={`nav-item ${isLinkActive("/reports") ? "active" : ""}`} onClick={handleReportsClick}>
          <FileText size={18} />
          <span>Reports</span>
        </div>
        {user.userType !== "admin" && (
          <div className={`nav-item ${isLinkActive("/cart") || isLinkActive("/borrower") ? "active" : ""}`} onClick={handelCart}>
            {user.userType === "librarian" ? <BookOpen size={18} /> : <ClipboardList size={18} />}
            <span>{user.userType === "librarian" ? "Manage Fines" : "My Requests"}</span>
          </div>
        )}
        <div className={`nav-item ${isLinkActive("/profile") ? "active" : ""}`} onClick={handleProfileClick}>
          <UserIcon size={18} />
          <span>Profile</span>
        </div>
        
        <div className="nav-actions">
          <div className="notif-badge-container" onClick={() => navigate("/profile")}>
            <Bell size={20} />
            {unreadCount > 0 && <span className="notif-count">{unreadCount}</span>}
          </div>
          
          <div className="user-info-nav">
            <span className={`role-badge ${user.userType}`}>{user.userType.toUpperCase()}</span>
            <button className="logout-btn" onClick={handleLogout} title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
