import React from "react";

function Dashboard({ config, gophers }) {
  const systemHighlights = [
    "Configurable max distance and max connections",
    "Separate rates for residential and commercial users",
    "Proximity-based gopher damage simulation",
    "Append-only audit records with role-based access",
  ];

  return (
    <div>
      <h1>Power Grid Dashboard</h1>
      <p>Simple front end based on class diagram + modification proposal.</p>

      <div className="cards">
        <div className="card">
          <h3>Configuration</h3>
          <p>Max distance: {config.maxDistance}</p>
          <p>Max connections: {config.maxConnections}</p>
          <p>Residential rate: ${config.residentialRate}</p>
          <p>Commercial rate: ${config.commercialRate}</p>
        </div>

        <div className="card">
          <h3>Gopher State</h3>
          <p>Active gophers: {gophers.length}</p>
          <p>
            Damage model: infrastructure degrades when gophers are within
            configured range.
          </p>
        </div>
      </div>

      <h3>System Highlights</h3>
      <ul>
        {systemHighlights.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h3>Domain Notes From Q&A</h3>
      <ul>
        <li>One power company can own multiple power plants.</li>
        <li>Same customer type shares the same standard rate.</li>
        <li>Substation/transformer power source is fixed after creation.</li>
      </ul>
    </div>
  );
}

export default Dashboard;