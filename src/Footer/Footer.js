'use client';
import React from "react";
import logo from "../images/careerfastlogofinal.png";
import { useNavigate } from "@/routing-shim";
// Footer.css already in layout.jsx
import { getImageUrl } from "../utils/getImageUrl";

export default function Footer() {
  const navigate = useNavigate();
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-grid">
          {/* Brand Section */}
          <div className="footer-brand">
            <div className="footer-logo">
              <img
                style={{ cursor: "pointer" }}
                onClick={() => navigate("/")}
                src={getImageUrl(logo)}
                alt="CareerFast Logo"
                className="main-logo"
              />
            </div>
            <p className="footer-description">
              Crafting digital excellence for tomorrow's visionaries.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="footer-nav-col">
            <h4 className="footer-menu-title">Company</h4>
            <ul className="footer-menu-list">
              <li><a style={{ cursor: "pointer" }} onClick={() => navigate("/about")} className="footer-menu-link">About Us</a></li>
              <li><a style={{ cursor: "pointer" }} onClick={() => navigate("/jobs")} className="footer-menu-link">Careers</a></li>
              <li><a style={{ cursor: "pointer" }} onClick={() => navigate("/blogs")} className="footer-menu-link">Blog</a></li>
            </ul>
          </div>

          <div className="footer-nav-col">
            <h4 className="footer-menu-title">Apply</h4>
            <ul className="footer-menu-list">
              <li><a style={{ cursor: "pointer" }} onClick={() => navigate("/jobs")} className="footer-menu-link">Jobs</a></li>
              <li><a style={{ cursor: "pointer" }} onClick={() => navigate("/internships")} className="footer-menu-link">Internship</a></li>
              <li><a style={{ cursor: "pointer" }} onClick={() => navigate("/scholarship")} className="footer-menu-link">Scholarship</a></li>
            </ul>
          </div>

          <div className="footer-nav-col">
            <h4 className="footer-menu-title">Resources</h4>
            <ul className="footer-menu-list">
              <li><a style={{ cursor: "pointer" }} onClick={() => navigate("/help")} className="footer-menu-link">Help Center</a></li>
              <li><a style={{ cursor: "pointer" }} onClick={() => navigate("/docs")} className="footer-menu-link">API Docs</a></li>
              <li><a style={{ cursor: "pointer" }} onClick={() => navigate("/community")} className="footer-menu-link">Community</a></li>
            </ul>
          </div>

          {/* Newsletter Section */}
          <div className="footer-newsletter">
            <h4 className="newsletter-title">Stay Updated</h4>
            <p className="newsletter-description">
              Subscribe to our newsletter for the latest updates.
            </p>
            <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Your email"
                className="newsletter-input"
                required
              />
              <button type="submit" className="newsletter-button">
                Join
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            © 2025 careerfast.in. All rights reserved.
          </p>

          <div className="footer-legal">
            <a style={{ cursor: "pointer" }} onClick={() => navigate("/privacy")} className="footer-legal-link">Privacy Policy</a>
            <a style={{ cursor: "pointer" }} onClick={() => navigate("/terms")} className="footer-legal-link">Terms of Service</a>
            <a style={{ cursor: "pointer" }} onClick={() => navigate("/cookies")} className="footer-legal-link">Cookies</a>
          </div>

          <div className="footer-social">
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="footer-social-link">Twitter</a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="footer-social-link">LinkedIn</a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="footer-social-link">GitHub</a>
            <a href="https://dribbble.com" target="_blank" rel="noopener noreferrer" className="footer-social-link">Dribbble</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
