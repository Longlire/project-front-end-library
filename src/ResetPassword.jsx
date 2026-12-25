import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "./axois";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage({ type: "", text: "" });

    if (password !== confirm) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/reset-password", {
        token,
        email,
        password,
        password_confirmation: confirm,
      });
      setMessage({ type: "success", text: response.data.message || "Your password has been reset." });
      setPassword("");
      setConfirm("");
    } catch (error) {
      const data = error.response?.data;
      const validation = data?.errors ? Object.values(data.errors).flat().join(" ") : null;
      setMessage({
        type: "error",
        text: validation || data?.message || "An error occurred while resetting your password.",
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
            <h1>Reset password</h1>
            <p>Enter your new password and confirm it.</p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-field">
              <label htmlFor="reset-email">Email address</label>
              <input
                id="reset-email"
                type="email"
                value={email}
                readOnly
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="reset-password">New password</label>
              <input
                id="reset-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 6 characters"
                autoComplete="new-password"
                minLength="6"
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="reset-password-confirmation">Confirm password</label>
              <input
                id="reset-password-confirmation"
                type="password"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                placeholder="Repeat your new password"
                autoComplete="new-password"
                minLength="6"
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

            <button className="auth-submit" type="submit" disabled={loading || !token || !email}>
              {loading ? "Resetting..." : "Reset password"}
            </button>
          </form>

          <p className="auth-switch">
            <Link to="/login">Back to sign in</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
