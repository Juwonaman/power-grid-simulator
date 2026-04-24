import React, { useState } from "react";

function GopherControl({ gophers, setGophers, appendAudit }) {
  const [gopher, setGopher] = useState({ x: "", y: "" });

  const handleChange = (event) => {
    setGopher({ ...gopher, [event.target.name]: event.target.value });
  };

  const createGopher = () => {
    if (gopher.x === "" || gopher.y === "") {
      alert("Both coordinates are required.");
      return;
    }

    const newGopher = {
      id: gophers.length + 1,
      x: Number(gopher.x),
      y: Number(gopher.y),
      damageLikelihood: 0.25,
    };

    setGophers((previous) => [...previous, newGopher]);
    appendAudit("operator", `Created gopher #${newGopher.id}`);
    setGopher({ x: "", y: "" });
  };

  return (
    <div>
      <h1>Gopher Control</h1>

      <input
        name="x"
        type="number"
        value={gopher.x}
        placeholder="X Coordinate"
        onChange={handleChange}
      />
      <br />
      <input
        name="y"
        type="number"
        value={gopher.y}
        placeholder="Y Coordinate"
        onChange={handleChange}
      />
      <br />
      <br />

      <button onClick={createGopher}>Create Gopher</button>

      <h3>Active Gophers</h3>
      {gophers.length === 0 ? (
        <p>No gophers created yet.</p>
      ) : (
        <ul>
          {gophers.map((entry) => (
            <li key={entry.id}>
              #{entry.id} at ({entry.x}, {entry.y}) with damage likelihood{" "}
              {Math.round(entry.damageLikelihood * 100)}%
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default GopherControl;