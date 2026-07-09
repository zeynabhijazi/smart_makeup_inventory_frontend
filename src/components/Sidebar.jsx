import React from "react";
import { NavLink } from "react-router-dom";
import "../styles/Style.css";

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <ul>
        <li>
          <NavLink to="/" className={({ isActive }) => (isActive ? "active" : "")}>
            <span className="icon">📤</span>
            <span>Upload</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/inventory" className={({ isActive }) => (isActive ? "active" : "")}>
            <span className="icon">💄</span>
            <span>Inventory</span>
          </NavLink>
        </li>

      </ul>
    </aside>
  );
}
