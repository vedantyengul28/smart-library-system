import React from "react";
import Banner from "./Banner";
import "../../Assets/css/home.css";
import Lists from "./Lists";
import AllMember from "./AllMember";
import DummyData from "./DummyData";
const HomePage = ({ user }) => {
  return (
    <div className="home-container">
      <div className="home-hero">
        <div className="hero-text">
          <h1>Welcome, {user.name}</h1>
          <p>Explore the latest technical resources from the ENTC Department.</p>
        </div>
        <div className="hero-stats">
          <div className="hero-stat">
            <span className="stat-num">300+</span>
            <span className="stat-label">Books</span>
          </div>
          <div className="hero-stat">
            <span className="stat-num">24/7</span>
            <span className="stat-label">AI Support</span>
          </div>
        </div>
      </div>
      
      <div className="content-section">
        {user.userType === "user" ? (
          <Lists user={user} />
        ) : (
          <AllMember user={user} />
        )}
      </div>
    </div>
  );
};

export default HomePage;
