import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useState, useEffect } from "react";
import socket from "../socket.js";

const navItems = [
  { path: "/", label: "Dashboard" },
  { path: "/employees", label: "Employees" },
  { path: "/employees/create", label: "Add Employee" },
  { path: "/time-tracking", label: "Time Management" },
  { path: "/chat", label: "Chat" },
];

export default function Sidebar() {
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [showTooltip, setShowTooltip] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    socket.on("private-message", () => {
      if (pathname !== "/chat") {
        setUnreadCount((prev) => prev + 1);
      }
    });

    return () => {
      socket.off("private-message");
    };
  }, [pathname]);

  useEffect(() => {
    if (pathname === "/chat") {
      setUnreadCount(0);
    }
  }, [pathname]);

  const handleLogout = () => {
    socket.disconnect();
    logout();
    navigate("/login");
  };

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logo}>
        <span style={styles.logoText}>Admin Portal</span>
      </div>

      <nav style={styles.nav}>
        <p style={styles.navLabel}>MAIN MENU</p>

        {navItems.map(({ path, label }) => {
          const isActive = pathname === path;

          return (
            <Link
              key={path}
              to={path}
              style={isActive ? styles.linkActive : styles.link}
            >
              <span
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                {label}
                {path === "/chat" && unreadCount > 0 && (
                  <span style={styles.badge}>{unreadCount}</span>
                )}
              </span>
              {isActive && <span style={styles.activeDot} />}
            </Link>
          );
        })}
      </nav>

      <div style={styles.bottom}>
        <div style={styles.adminCard}>
          <div style={styles.adminCard}>
            <div style={styles.avatar}>A</div>
            <div
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              style={{ cursor: "pointer" }}
            >
              <p style={styles.adminName}>Administrator</p>
              {showTooltip && (
                <p style={styles.adminEmail}>admin@company.com</p>
              )}
            </div>
          </div>
        </div>

        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: "250px",
    minHeight: "100vh",
    background: "#0f172a",
    display: "flex",
    flexDirection: "column",
    position: "fixed",
    left: 0,
    top: 0,
    bottom: 0,
  },
  logo: {
    padding: "24px 20px",
    borderBottom: "1px solid #1e293b",
  },
  logoText: {
    color: "#fff",
    fontSize: "18px",
    fontWeight: "700",
  },
  nav: {
    flex: 1,
    padding: "20px 12px",
  },
  navLabel: {
    color: "#475569",
    fontSize: "11px",
    fontWeight: "700",
    marginBottom: "8px",
  },
  link: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px",
    borderRadius: "6px",
    textDecoration: "none",
    color: "#94a3b8",
    marginBottom: "5px",
  },
  linkActive: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "10px",
    borderRadius: "6px",
    textDecoration: "none",
    color: "#fff",
    background: "#1e40af",
    marginBottom: "5px",
  },
  activeDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "#60a5fa",
  },

  badge: {
    background: "#dc2626",
    color: "#fff",
    fontSize: "11px",
    fontWeight: "700",
    padding: "1px 7px",
    borderRadius: "999px",
    minWidth: "18px",
    textAlign: "center",
  },

  bottom: {
    padding: "15px",
    borderTop: "1px solid #1e293b",
  },
  adminCard: {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
    background: "#1e293b",
    padding: "10px",
    borderRadius: "8px",
    marginBottom: "10px",
  },
  avatar: {
    width: "35px",
    height: "35px",
    borderRadius: "50%",
    background: "#1e40af",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: "700",
  },
  adminName: {
    color: "#fff",
    fontSize: "13px",
    margin: 0,
    cursor: "pointer",
  },
  adminEmail: {
    color: "#64748b",
    fontSize: "11px",
    margin: 0,
  },
  logoutBtn: {
    width: "100%",
    padding: "10px",
    border: "none",
    background: "#7f1d1d",
    color: "#fff",
    borderRadius: "6px",
    cursor: "pointer",
  },
};
