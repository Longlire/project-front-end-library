import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "./axois";
import "./signup.css";

export default function Signin() {
  const [user, setUser] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await api.post("/login", user);

      localStorage.setItem("token", response.data.token);
      const me = await api.get('/me');
      const statut = me.data.user.statut;

      if(statut == "actif"){
      navigate("/home");
      }
      if(statut == "suspendu"){
        navigate("/suspendu");
      }
    } catch (error) {
      if (error.response?.status === 401) {
        setMessage("Email or password is incorrect.");
      } else {
        setMessage(error.response?.data?.message || "Something went wrong. Please try again.");
      }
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
          <span className="auth-eyebrow">Welcome back</span>
          <h1>Sign in to your account</h1>
          <p>Enter your details to continue exploring the library.</p>
        </div>

        <form className="auth-form" onSubmit={handleLogin}>
          <div className="auth-field">
            <label htmlFor="login-email">Email address</label>
            <input
              id="login-email"
              type="email"
              name="email"
              value={user.email}
              onChange={(event) => setUser({ ...user, email: event.target.value })}
              placeholder="name@example.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              name="password"
              value={user.password}
              onChange={(event) => setUser({ ...user, password: event.target.value })}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />
          </div>
          <p className="fg-password " >
          <Link to="/forgetpassword">Forgot password ?</Link>
          </p>
          {message && <div className="auth-message auth-message-error" role="alert">{message}</div>}
          
          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

          <p className="auth-switch">
            New to Falasteen? <Link to="/signup">Create an account</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
