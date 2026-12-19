import { Link } from "react-router-dom";
import "./footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="row g-4 g-lg-5">
          <div className="col-lg-4">
            <Link className="footer-brand" to="/home">
              <span className="footer-brand-mark">F</span>
              <span className="footer-brand-name">
                Falasteen
                <small>Palestine Library</small>
              </span>
            </Link>
            <p className="footer-description">
              Sharing Palestinian stories, preserving our heritage, and keeping
              the cause alive through knowledge and learning.
            </p>
          </div>

          <div className="col-6 col-lg-2">
            <h2 className="footer-heading">Explore</h2>
            <div className="footer-links">
              <Link to="/home">All books</Link>
              <Link to="/list">Collections</Link>
              <Link to="/about">About us</Link>
            </div>
          </div>

          <div className="col-6 col-lg-3">
            <h2 className="footer-heading">Opening hours</h2>
            <div className="footer-hours">
              <span>Monday–Friday</span>
              <strong>9:00 AM–7:00 PM</strong>
              <span>Saturday</span>
              <strong>10:00 AM–4:00 PM</strong>
            </div>
          </div>

          <div className="col-lg-3">
            <h2 className="footer-heading">Get in touch</h2>
            <address className="footer-contact">
              <span>12 Knowledge Street, Book City</span>
              <a href="tel:+15550142026">+1 (555) 014-2026</a>
              <a href="mailto:hello@falasteenlibrary.example">
                hello@falasteenlibrary.example
              </a>
            </address>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Falasteen Library. All rights reserved.</span>
        <span>Made for curious minds.</span>
      </div>
    </footer>
  );
}
