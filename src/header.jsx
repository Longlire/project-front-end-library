import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import api from "./axois";
import "./header.css";

const getNavLinkClass = ({ isActive }) =>
  `header-nav-link${isActive ? " active" : ""}`;

export default function Header() {
  const [role, setRole] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen,setAccountOpen] = useState(false);
  const location = useLocation();
  const [user,setUser] =useState({
    first_name : "",
    last_name:"",
    email:"",
    image:""
  })
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let ignore = false;

    api.get("/me")
      .then((response) => {
        const data = response.data.user;
        if (!ignore) setRole(response.data.user.role);
        setUser({
          first_name: data.prenom,
          last_name: data.nom,
          email: data.email,
          image: data.adherent?.image || "",
        });
        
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

  useEffect(() => {
    const handleAccountUpdated = (event) => {
      const data = event.detail || {};
      setUser((currentUser) => ({ ...currentUser, ...data }));
    };

    window.addEventListener("account-updated", handleAccountUpdated);
    return () => window.removeEventListener("account-updated", handleAccountUpdated);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = async () => {
    await api.post("/logout").catch(() => null);
    localStorage.removeItem("token");
    setRole(null);
    setMenuOpen(false);
    navigate("/login");
  };

  const avatarUrl = user.image
    ? (/^https?:\/\//i.test(user.image) ? user.image : `http://127.0.0.1:8000/storage/${user.image.replace(/^\/+/, "")}`)
    : "/book-placeholder.svg";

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
            {role ? (<>
              <button className="header-auth-button header-logout-button" type="button" onClick={handleLogout}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M10 5H5v14h5m4-3 4-4-4-4m4 4H9" />
                </svg>
                Log out
              </button>
              <li>
                  <button className="circle" type="button" aria-label="Account menu" aria-expanded={accountOpen} onClick={() => setAccountOpen((o) => !o)}>
                    <img
                      src={avatarUrl}
                      alt={`${user.first_name} ${user.last_name}`.trim() || "Profile"}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = "/book-placeholder.svg";
                      }}
                    />
                  </button>
                  {accountOpen &&(
      
                    <ul className="account-dropdown">
                      <li className="nav-item item">{user.email}</li>
                      <li className="nav-item item">{user.first_name} {user.last_name}</li>
                     <li className="nav-item"><a className="nav-link" href="/AccountUpdate">Account</a></li>
                    </ul>
                    )
                   }
                </li>
                </>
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
