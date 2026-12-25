import { useState } from "react";
import { Link } from "react-router-dom";
import api from "./axois";

export default function ForgetPassword() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [email, setEmail] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await api.post("/forgot-password", { email });
      setMessage({ type: "success", text: response.data.message || "Password reset link sent." });
    } catch (error) {
      const detail = error.response?.data?.detail;
      const summary = error.response?.data?.message || "An error occurred while sending the reset link.";
      setMessage({
        type: "error",
        text: detail ? `${summary}\n${detail}` : summary,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-signup-layout">
        <img src="/free_palestine.jpeg" alt="Free Palestine illustration" className="auth-side-image" />
        <section className="auth-card auth-card-wide">
          <div className="auth-card-header">
            <span className="auth-card-icon" aria-hidden="true">F</span>
            <h1>Enter your email</h1>
            <p>Enter your email to receive a password reset link.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="forgot-email">Email address</label>
              <input
                id="forgot-email"
                type="email"
                name="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                autoComplete="email"
                required
              />
            </div>

            {message.text && (
              <div
                className={`auth-message ${message.type === "success" ? "auth-message-success" : "auth-message-error"}`}
                role={message.type === "success" ? "status" : "alert"}
              >
                {message.text}
              </div>
            )}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send reset link"}
            </button>
          </form>

          <p className="auth-switch">
            Remember your password? <Link to="/login">Sign in</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
