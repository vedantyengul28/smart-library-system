import React, { useState, useEffect } from "react";
import "../Assets/css/landing.css";

const LandingPage = () => {
  return (
    <div className="landing-container">
      <header className="landing-header">
        <div className="logo">
          <img src="/assets/logo/college_logo.png" alt="Logo" className="navbar-logo-img" />
          ENTC  <span className="highlight"> Smart Library - <span
    style={{
      fontSize: "1.25rem",
      color: "black",
      fontWeight: "700",
      fontStyle: "italic",
    }}
  >
    {" "}TSSM BSCOER
  </span></span>
        </div>
        <div className="nav-buttons">
          <a href="/signin" className="login-btn">Login</a>
          <a href="/signup" className="signup-btn">Get Started</a>
        </div>
      </header>

      <main className="hero-section">
        <div className="hero-content">
          <span className="badge">Electronics & Telecommunication Department</span>
          <h1>Advanced Knowledge Management for <span className="text-gradient">Future Engineers</span></h1>
          <p>Access 300+ technical books, research papers, and journals with our AI-powered smart library system. Designed for the ENTC community.</p>
          <div className="cta-group">
            <a href="/signin" className="cta-primary">Explore Books</a>
            <a href="#features" className="cta-secondary">Learn More</a>
          </div>
        </div>
        <div className="hero-image">
          <img src="https://raw.githubusercontent.com/AnuragRoshan/images/553c833e30f5c0a7b803ff548835b9e935cefc79/undraw_reading_time_re_phf7.svg" alt="Reading" />
        </div>
      </main>

      <section id="features" className="features-section">
        <div className="feature-card">
          <div className="icon">🤖</div>
          <h3>AI Assistant</h3>
          <p>Get instant book suggestions and answers to your technical queries using our Gemini-powered chatbot.</p>
        </div>
        <div className="feature-card">
          <div className="icon">📊</div>
          <h3>Smart Tracking</h3>
          <p>Track your borrowed books, due dates, and history with a professional dashboard.</p>
        </div>
        <div className="feature-card">
          <div className="icon">⚡</div>
          <h3>Quick Search</h3>
          <p>Find any book by title, author, or genre within seconds with our optimized search engine.</p>
        </div>
      </section>

      <footer className="landing-footer">
        <p>© 2026 ENTC Smart Library System
          Made by - Vaishnavi Yengul , Ashok Dhanesh (Batch - 2026 Department of Electronics & Telecommunication)</p>
      </footer>
    </div>
  );
};

export default LandingPage;
