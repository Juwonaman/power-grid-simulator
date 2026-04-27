import React from "react";

function Sidebar({ setPage }) {
  return (
    <div className="sidebar">
      <h2>Power Grid</h2>
      <button onClick={() => setPage("config")}>Configuration</button>
      <button onClick={() => setPage("gophers")}>Gophers and Maintenance</button>
      <button onClick={() => setPage("dashboard")}>Dashboard</button>
      <button onClick={() => setPage("maintenance")}>Maintenance (same page)</button>
      <button onClick={() => setPage("audit")}>Audit Logs</button>
    </div>
  );
}

export default Sidebar;