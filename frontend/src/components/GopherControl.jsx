import React, { useState } from "react";

function GopherControl({
  config,
  gophers,
  setGophers,
  moveGopher,
  deactivateGopher,
  triggerDamageSimulation,
  facilityHealth,
  appendAudit,
}) {
  const [gopher, setGopher] = useState({ x: "", y: "" });
  const [selectedGopherId, setSelectedGopherId] = useState("");
  const [nextPosition, setNextPosition] = useState({ x: "", y: "" });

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
      movementMode: "manual",
      active: true,
      status: "Waiting for movement command",
    };

    setGophers((previous) => [...previous, newGopher]);
    appendAudit("operator", `Created gopher #${newGopher.id}`);
    setGopher({ x: "", y: "" });
  };

  const moveSelectedGopher = () => {
    if (!selectedGopherId || nextPosition.x === "" || nextPosition.y === "") {
      alert("Select a gopher and provide both coordinates.");
      return;
    }

    const selected = gophers.find((entry) => entry.id === Number(selectedGopherId));
    if (selected && selected.active === false) {
      alert("Selected gopher is deactivated.");
      return;
    }

    moveGopher(
      Number(selectedGopherId),
      Number(nextPosition.x),
      Number(nextPosition.y),
      "manual"
    );
    setNextPosition({ x: "", y: "" });
  };

  const randomMoveSelectedGopher = () => {
    if (!selectedGopherId) {
      alert("Select a gopher first.");
      return;
    }
    const selected = gophers.find((entry) => entry.id === Number(selectedGopherId));
    if (selected && selected.active === false) {
      alert("Selected gopher is deactivated.");
      return;
    }

    const randomX = Math.floor(Math.random() * 51);
    const randomY = Math.floor(Math.random() * 51);
    moveGopher(Number(selectedGopherId), randomX, randomY, "random");
  };

  const getDamagedFacilities = (gopher) =>
    gopher.active === false
      ? []
      : facilityHealth.filter((facility) => {
      const distance = Math.hypot(facility.x - gopher.x, facility.y - gopher.y);
      return distance <= Number(config.maxDamageRange);
    });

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
      <button onClick={triggerDamageSimulation}>Run Damage Simulation</button>

      <h3>Move Existing Gopher</h3>
      <select value={selectedGopherId} onChange={(event) => setSelectedGopherId(event.target.value)}>
        <option value="">Select gopher</option>
        {gophers.map((entry) => (
          <option key={entry.id} value={entry.id}>
            Gopher #{entry.id}
          </option>
        ))}
      </select>
      <br />
      <input
        name="moveX"
        type="number"
        value={nextPosition.x}
        placeholder="New X Coordinate"
        onChange={(event) => setNextPosition((prev) => ({ ...prev, x: event.target.value }))}
      />
      <br />
      <input
        name="moveY"
        type="number"
        value={nextPosition.y}
        placeholder="New Y Coordinate"
        onChange={(event) => setNextPosition((prev) => ({ ...prev, y: event.target.value }))}
      />
      <br />
      <button onClick={moveSelectedGopher}>Move Gopher</button>
      <button onClick={randomMoveSelectedGopher}>Random Move</button>
      <button onClick={() => selectedGopherId && deactivateGopher(Number(selectedGopherId))}>
        Deactivate Gopher
      </button>

      <h3>Active Gophers</h3>
      {gophers.length === 0 ? (
        <p>No gophers created yet.</p>
      ) : (
        <ul>
          {gophers.map((entry) => {
            const impacted = getDamagedFacilities(entry);
            return (
              <li key={entry.id}>
                Gopher #{entry.id} at ({entry.x}, {entry.y}) - {entry.status} - damage likelihood{" "}
                {Math.round(entry.damageLikelihood * 100)}%
                <div>State: {entry.active === false ? "Inactive" : "Active"}</div>
                {impacted.length === 0 ? (
                  <div>Not near a facility right now.</div>
                ) : (
                  <div>
                    Near: {impacted.map((facility) => facility.name).join(", ")} - causing damage risk
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="damage-outcomes-section">
        <h3>Damage Outcomes</h3>
        <div className="damage-config">
          <p>Proximity threshold: <strong>{config.maxDamageRange}</strong> | Damage intensity: <strong>{config.gopherDamageIntensity}</strong></p>
        </div>

        <h4>Gopher Damage Snapshot</h4>
        {facilityHealth.filter(f => f.health < 100).length === 0 ? (
          <p>No facilities damaged yet. Run simulation above.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Facility</th>
                <th>Type</th>
                <th>Health</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {facilityHealth
                .filter(f => f.health < 100)
                .map((facility) => {
                  const getHealthStatus = (health) => {
                    if (health === 100) return "Healthy";
                    if (health >= 70) return "Degraded";
                    if (health > 0) return "Damaged";
                    return "Failed";
                  };
                  return (
                    <tr key={`${facility.name}-${facility.id}`}>
                      <td>{facility.name}</td>
                      <td>{facility.type}</td>
                      <td>{facility.health}%</td>
                      <td>{getHealthStatus(facility.health)}</td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default GopherControl;