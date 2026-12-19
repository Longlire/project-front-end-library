import { Link } from "react-router-dom";
import "./about.css";

const stats = [
  { value: "25K+", label: "Books in our collection" },
  { value: "4.8K", label: "Active library members" },
  { value: "12", label: "Years serving readers" },
];

const services = [
  {
    number: "01",
    title: "Discover your next book",
    text: "Explore a varied catalogue of fiction, history, science, and culture, with new titles added throughout the year.",
  },
  {
    number: "02",
    title: "Reserve with ease",
    text: "Find a book online, reserve it in a few clicks, and collect it from our welcome desk at a time that suits you.",
  },
  {
    number: "03",
    title: "Learn together",
    text: "Join monthly reading circles, creative workshops, and friendly events designed for curious minds of every age.",
  },
];

export default function About() {
  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="container position-relative">
          <div className="row align-items-center g-5">
            <div className="col-lg-7">
              <span className="about-eyebrow">Welcome to Falasteen Library</span>
              <h1>
                Where every page keeps <span>Palestine’s story alive.</span>
              </h1>
              <p className="about-hero-text">
                We are a library dedicated to Palestinian memory, culture, and
                hope. Discover books that amplify Palestinian voices, preserve
                our shared heritage, and inspire learning without barriers.
              </p>
              <Link className="btn about-primary-btn" to="/home">
                Explore our collection
              </Link>
            </div>
            <div className="col-lg-5">
              <div className="about-story-card">
                <span className="about-card-label">Our story since 2012</span>
                <blockquote>
                  “A library is not just a place to find books. It is a place to
                  find yourself.”
                </blockquote>
                <p>
                  What began as a small community reading room has grown into a
                  lively space dedicated to sharing knowledge without barriers.
                </p>
                <span className="about-signature">The Falasteen Team</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container about-stats" aria-label="Library statistics">
        <div className="row g-4">
          {stats.map((stat) => (
            <div className="col-md-4" key={stat.label}>
              <div className="about-stat">
                <strong>{stat.value}</strong>
                <span>{stat.label}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container about-section">
        <div className="row g-5 align-items-start">
          <div className="col-lg-5">
            <span className="about-section-kicker">Our purpose</span>
            <h2>Making knowledge feel close to home.</h2>
          </div>
          <div className="col-lg-7">
            <p className="about-lead">
              Our mission is to make reading accessible, enjoyable, and relevant
              to everyday life. We believe everyone deserves a space where they
              can ask questions, develop new skills, and feel part of a community.
            </p>
            <p>
              From a child’s first picture book to a student’s final research
              project, our team is here to help every visitor take the next step
              with confidence.
            </p>
          </div>
        </div>
      </section>

      <section className="about-services">
        <div className="container">
          <div className="about-section-heading">
            <span className="about-section-kicker">What we offer</span>
            <h2>More than shelves of books.</h2>
          </div>
          <div className="row g-4">
            {services.map((service) => (
              <div className="col-md-4" key={service.number}>
                <article className="about-service-card">
                  <span>{service.number}</span>
                  <h3>{service.title}</h3>
                  <p>{service.text}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container about-section">
        <div className="about-contact-card">
          <div className="row g-5">
            <div className="col-lg-6">
              <span className="about-section-kicker">Come and say hello</span>
              <h2>Your next chapter starts here.</h2>
              <p>
                Visit our reading room, speak with our team, or browse the
                catalogue online. Everyone is welcome.
              </p>
              <Link className="btn about-secondary-btn" to="/home">
                Browse the catalogue
              </Link>
            </div>
            <div className="col-lg-6">
              <address className="about-contact-details">
                <div>
                  <strong>Visit</strong>
                  <span>12 Knowledge Street, Book City</span>
                </div>
                <div>
                  <strong>Contact</strong>
                  <a href="tel:+15550142026">+1 (555) 014-2026</a>
                  <a href="mailto:hello@falasteenlibrary.example">
                    hello@falasteenlibrary.example
                  </a>
                </div>
                <div>
                  <strong>Opening hours</strong>
                  <span>Monday–Friday: 9:00 AM–7:00 PM</span>
                  <span>Saturday: 10:00 AM–4:00 PM</span>
                </div>
              </address>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
