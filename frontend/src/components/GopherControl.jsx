import React, { useEffect, useState } from "react";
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
const [gopher, setGopher] = useState({
  name: "",
  xCoordinate: "",
  yCoordinate: "",
  destroyFrequency: 1,
  severityLevel: "MEDIUM",
});  const [selectedGopherId, setSelectedGopherId] = useState("");
  const [nextPosition, setNextPosition] = useState({ x: "", y: "" });
  const API_URL = "http://localhost:8080/api";
const fetchGophers = async () => {
  const res = await fetch(`${API_URL}/gophers`);
  const data = await res.json();
  setGophers(data);
};

useEffect(() => {
  fetchGophers();
}, []);
  const handleChange = (event) => {
    setGopher({ ...gopher, [event.target.name]: event.target.value });
  };

  const createGopher = async () => {
  if (gopher.xCoordinate === "" || gopher.yCoordinate === "") {
    alert("Both coordinates are required.");
    return;
  }

  const payload = {
    name: gopher.name || `Gopher${gophers.length + 1}`,
    xCoordinate: Number(gopher.xCoordinate),
    yCoordinate: Number(gopher.yCoordinate),
    destroyFrequency: Number(gopher.destroyFrequency),
    severityLevel: gopher.severityLevel,
    creationDate: new Date().toISOString().slice(0, 10),
  };

  const res = await fetch(`${API_URL}/gophers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorText = await res.text();
    alert(`Failed to create gopher: ${errorText || res.statusText}`);
    return;
  }

  await fetchGophers(); // refresh from backend

  appendAudit("operator", `Created gopher ${payload.name}`);

  setGopher({
    name: "",
    xCoordinate: "",
    yCoordinate: "",
    destroyFrequency: 0.25,
    severityLevel: "MEDIUM",
  });
};

  const moveSelectedGopher = async () => {
  if (!selectedGopherId || nextPosition.x === "" || nextPosition.y === "") {
    alert("Select a gopher and provide both coordinates.");
    return;
  }

  const res = await fetch(`${API_URL}/gophers/${selectedGopherId}/move`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      xCoordinate: Number(nextPosition.x),
      yCoordinate: Number(nextPosition.y),
      date: new Date().toISOString().slice(0, 10),
    }),
  });

  if (!res.ok) {
    alert("Failed to move gopher.");
    return;
  }

  await fetchGophers();
  appendAudit("operator", `Moved gopher ${selectedGopherId}`);
  setNextPosition({ x: "", y: "" });
};

  const randomMoveSelectedGopher = async () => {
  if (!selectedGopherId) {
    alert("Select a gopher first.");
    return;
  }

  const date = new Date().toISOString().slice(0, 10);
  const res = await fetch(`${API_URL}/gophers/${selectedGopherId}/move-random?date=${date}`, {
    method: "PUT",
  });

  if (!res.ok) {
    alert("Failed to randomly move gopher.");
    return;
  }

  await fetchGophers();
  appendAudit("operator", `Randomly moved gopher ${selectedGopherId}`);
};

const runDamageSimulation = async () => {
  if (!selectedGopherId) {
    alert("Select a gopher first.");
    return;
  }

  const date = new Date().toISOString().slice(0, 10);
  const res = await fetch(`${API_URL}/gophers/${selectedGopherId}/destroy?date=${date}`, {
    method: "POST",
  });

  if (!res.ok) {
    alert("Failed to run damage simulation.");
    return;
  }

  await fetchGophers();
  appendAudit("operator", `Ran damage simulation for gopher ${selectedGopherId}`);
};

  const getDamagedFacilities = (gopher) =>
  facilityHealth.filter((facility) => {
    const distance = Math.hypot(
      facility.x - gopher.xCoordinate,
      facility.y - gopher.yCoordinate
    );
    return distance <= Number(config.maxDamageRange);
  });

  return (
    <div>
      <h1>Gopher Control</h1>

      <input
  name="xCoordinate"
  type="number"
  value={gopher.xCoordinate}
  placeholder="X Coordinate"
  onChange={handleChange}
/>

<input
  name="yCoordinate"
  type="number"
  value={gopher.yCoordinate}
  placeholder="Y Coordinate"
  onChange={handleChange}
/>
      <br />
      <br />

      <button onClick={createGopher}>Create Gopher</button>
<button onClick={runDamageSimulation}>Run Damage Simulation</button>
      <h3>Move Existing Gopher</h3>
      <select
  value={selectedGopherId}
  onChange={(event) => setSelectedGopherId(event.target.value)}
>
  <option value="">Select gopher</option>
  {gophers.map((entry) => (
    <option key={entry.name} value={entry.name}>
      {entry.name}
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
      <button
  onClick={async () => {
    if (!selectedGopherId) {
      alert("Select a gopher first.");
      return;
    }

    const res = await fetch(`${API_URL}/gophers/${selectedGopherId}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      alert("Failed to deactivate gopher.");
      return;
    }

    await fetchGophers();
    appendAudit("operator", `Deactivated gopher ${selectedGopherId}`);
    setSelectedGopherId("");
  }}
>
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
              <li key={entry.name}>
  {entry.name} at ({entry.xCoordinate}, {entry.yCoordinate}) — severity {entry.severityLevel}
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