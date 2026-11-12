// components/Navbar.tsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SearchBar from "./SearchBar";
import UserMenu from "./UserMenu";
import "./Navbar.css";

export default function Navbar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function toggleMenu() {
    setMenuOpen((prev) => !prev);
  }

  return (
    <nav className="navbar">
      <div className="navbar-top">
        <button
          className="navbar-hamburger"
          onClick={toggleMenu}
          aria-label="Abrir menu"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="navbar-logo" onClick={() => navigate("/")}>
          Palm Pass
        </div>

        <div className="navbar-search">
          <SearchBar />
        </div>

        <div className={`navbar-links ${menuOpen ? "open" : ""}`}>
          <button onClick={() => navigate("/events/manage")}>
            Gerenciar Eventos
          </button>
          <button onClick={() => navigate("/tickets")}>Meus Ingressos</button>

          <UserMenu />
        </div>
      </div>
    </nav>
  );
}