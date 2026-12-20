import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import api from "./axois";
import "./header.css";

const getNavLinkClass = ({ isActive }) =>
  `header-nav-link${isActive ? " active" : ""}`;

export default function Header() {
  const [role, setRole] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let ignore = false;

    api.get("/me")
      .then((response) => {
        if (!ignore) setRole(response.data.user.role);
      })
      .catch(() => {
        if (!ignore) {
          localStorage.removeItem("token");
          setRole(null);
        }
      });

    return () => {
      ignore = true;
    };
  }, [location.pathname]);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    await api.post("/logout").catch(() => null);
    localStorage.removeItem("token");
    setRole(null);
    setMenuOpen(false);
    navigate("/login");
  };

  return (
    <nav className="site-header">
      <div className="container header-inner">
        <NavLink className="header-brand" to="/home" onClick={closeMenu}>
          <span className="header-brand-mark">F</span>
          <span className="header-brand-name">
            Resistance
            <small>Resistance Library</small>
          </span>
        </NavLink>

        <button
          className={`header-menu-toggle${menuOpen ? " is-open" : ""}`}
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>

        <div
          id="main-navigation"
          className={`header-navigation${menuOpen ? " is-open" : ""}`}
        >
          <ul className="header-nav-list">
            <li>
              <NavLink className={getNavLinkClass} to="/home" onClick={closeMenu}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink className={getNavLinkClass} to="/list" onClick={closeMenu}>
                List
              </NavLink>
            </li>
            {(role === "admin" || role === "bibliothecaire") && (
              <li>
                <NavLink className={getNavLinkClass} to="/loans" onClick={closeMenu}>
                  Loans
                </NavLink>
              </li>
            )}
            {role === "admin" && (
              <>
                <li>
                  <NavLink className={getNavLinkClass} to="/managebook" onClick={closeMenu}>
                    Manage books
                  </NavLink>
                </li>
                <li>
                  <NavLink className={getNavLinkClass} to="/users" onClick={closeMenu}>
                    Manage users
                  </NavLink>
                </li>
              </>
            )}
            {role === "adherent" && (
              <>
                <li>
                  <NavLink className={getNavLinkClass} to="/replay" onClick={closeMenu}>
                    Replay 
                  </NavLink>
                </li>
                
              </>
            )}
          </ul>

          <div className="header-auth">
            {role ? (
              <button className="header-auth-button header-logout-button" type="button" onClick={handleLogout}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M10 5H5v14h5m4-3 4-4-4-4m4 4H9" />
                </svg>
                Log out
              </button>
            ) : (
              <NavLink className="header-auth-button header-login-button" to="/login" onClick={closeMenu}>
                Log in
                <span aria-hidden="true">→</span>
              </NavLink>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
