import React from "react";
import { NavLink } from "react-router-dom";
import HomeIcon from "@mui/icons-material/Home";
import PeopleIcon from "@mui/icons-material/People";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";

function Sidebar({ onLogout, user }) {
  const linkStyle = ({ isActive }) => ({
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 20px",
    textDecoration: "none",
    color: isActive ? "#00ADB5" : "white",
    backgroundColor: isActive ? "rgba(0, 173, 181, 0.1)" : "transparent",
    transition: "0.3s",
    borderLeft: isActive ? "4px solid #00ADB5" : "4px solid transparent",
  });

  return (
    <aside
      style={{
        width: "260px",
        backgroundColor: "#112D4E",
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
      }}
    >
      <h2
        style={{
          color: "#00ADB5",
          padding: "20px",
          textAlign: "center",
          fontWeight: "bold",
          margin: 0,
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
      >
        DASHBOARD
      </h2>

      {user && (
        <div
          style={{
            padding: "12px 20px",
            color: "#98A1BC",
            fontSize: "13px",
            borderBottom: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          👤 {user.name}
        </div>
      )}

      <nav style={{ display: "flex", flexDirection: "column", flex: 1 }}>
        <NavLink to="/" style={linkStyle} end>
          <HomeIcon /> Home
        </NavLink>
        <NavLink to="/students" style={linkStyle}>
          <PeopleIcon /> Students
        </NavLink>
        <NavLink to="/users" style={linkStyle}>
          <PersonIcon /> Users
        </NavLink>

        <div
          onClick={onLogout}
          style={{
            marginTop: "auto",
            padding: "20px",
            color: "#00ADB5",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            borderTop: "1px solid rgba(255,255,255,0.1)",
          }}
        >
          <LogoutIcon /> Logout
        </div>
      </nav>
    </aside>
  );
}

export default Sidebar;