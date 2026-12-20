import { useState } from "react";
import { Link } from "react-router-dom";
import api from "./axois";
import "./signup.css";

const emptyUser = {
  nom: "",
  prenom: "",
  email: "",
  password: "",
  password_confirmation: "",
};

export default function Signup() {
  const [user, setUser] = useState(emptyUser);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      await api.post("/register", user);
      setUser(emptyUser);
      setMessage({ type: "success", text: "Your account has been created. You can now sign in." });
    } catch (error) {
      const validationErrors = error.response?.data?.errors;
      const firstValidationError = validationErrors
        ? Object.values(validationErrors)[0]?.[0]
        : null;
      setMessage({
        type: "error",
        text: firstValidationError || error.response?.data?.message || "Unable to create your account.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-signup-layout">
        <img
          src="/free_palestine.jpeg"
          alt="Free Palestine illustration"
          className="auth-side-image"
        />
        <section className="auth-card auth-card-wide">
          <div className="auth-card-header">
          
          <span className="auth-card-icon" aria-hidden="true">F</span>
          <span className="auth-eyebrow">Join Falasteen</span>
          <h1>Create your account</h1>
          <p>Become a member and start discovering your next favorite book.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-sm-6">
              <div className="auth-field">
                <label htmlFor="signup-first-name">First name</label>
                <input
                  id="signup-first-name"
                  name="prenom"
                  value={user.prenom}
                  onChange={(event) => setUser({ ...user, prenom: event.target.value })}
                  placeholder="First name"
                  autoComplete="given-name"
                  required
                />
              </div>
            </div>
            <div className="col-sm-6">
              <div className="auth-field">
                <label htmlFor="signup-last-name">Last name</label>
                <input
                  id="signup-last-name"
                  name="nom"
                  value={user.nom}
                  onChange={(event) => setUser({ ...user, nom: event.target.value })}
                  placeholder="Last name"
                  autoComplete="family-name"
                  required
                />
              </div>
            </div>
            <div className="col-12">
              <div className="auth-field">
                <label htmlFor="signup-email">Email address</label>
                <input
                  id="signup-email"
                  type="email"
                  name="email"
                  value={user.email}
                  onChange={(event) => setUser({ ...user, email: event.target.value })}
                  placeholder="name@example.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>
            <div className="col-sm-6">
              <div className="auth-field">
                <label htmlFor="signup-password">Password</label>
                <input
                  id="signup-password"
                  type="password"
                  name="password"
                  value={user.password}
                  onChange={(event) => setUser({ ...user, password: event.target.value })}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>
            <div className="col-sm-6">
              <div className="auth-field">
                <label htmlFor="signup-password-confirmation">Confirm password</label>
                <input
                  id="signup-password-confirmation"
                  type="password"
                  name="password_confirmation"
                  value={user.password_confirmation}
                  onChange={(event) => setUser({ ...user, password_confirmation: event.target.value })}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>
          </div>

          {message.text && (
            <div
              className={`auth-message ${message.type === "success" ? "auth-message-success" : "auth-message-error"}`}
              role="status"
            >
              {message.text}
            </div>
          )}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
