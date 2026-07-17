import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Landmark, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "../hooks/useTheme";

export function Layout({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">
            <Landmark size={18} />
          </span>
          Family Fund Monitor
        </Link>
        <div className="topbar-right">
          <nav className={`nav ${menuOpen ? "open" : ""}`}>
            <NavLink to="/" end onClick={() => setMenuOpen(false)}>
              ຫນ້າຫຼັກ
            </NavLink>
            <NavLink to="/about" onClick={() => setMenuOpen(false)}>
              ແນະນຳ
            </NavLink>
            <NavLink to="/privacy" onClick={() => setMenuOpen(false)}>
              ຄວາມປອດໄພ
            </NavLink>
          </nav>
          <button
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "ສະຫຼັບເປັນໂໝດແຈ້ງ" : "ສະຫຼັບເປັນໂໝດມືດ"}
            title={theme === "dark" ? "ໂໝດແຈ້ງ" : "ໂໝດມືດ"}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            className="icon-btn menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="ເປີດເມນູ"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>
      <main>{children}</main>
      <footer className="footer">
        <span>© {new Date().getFullYear()} Family Fund Monitor · ເຄື່ອງມືກວດສອບຄວາມໂປ່ງໃສເທົ່ານັ້ນ</span>
        <span>
          ຂໍ້ມູນອ່ານຢ່າງດຽວ ບໍ່ຮັບເງິນຜ່ານເວັບໄຊທ໌ · <Link to="/admin">ຜູ້ດູແລລະບົບ</Link>
        </span>
      </footer>
    </div>
  );
}
