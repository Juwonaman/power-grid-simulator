import React, { useEffect, useMemo, useState } from "react";
function GopherControl({
  config,
  gophers,
  setGophers,
  facilityHealth,
  gridData,
  appendAudit,
}) {
  const [gopher, setGopher] = useState({
    name: "",
    xCoordinate: "",
    yCoordinate: "",
    destroyFrequency: 1,
    severityLevel: "MEDIUM",
  });
  const [selectedGopherId, setSelectedGopherId] = useState("");
  const [nextPosition, setNextPosition] = useState({ x: "", y: "" });
  const [maintenanceIssues, setMaintenanceIssues] = useState([]);
  const [maintenanceError, setMaintenanceError] = useState("");
  const [selectedCompanyShortName, setSelectedCompanyShortName] = useState("");
  const [newIssue, setNewIssue] = useState({
    facilityId: "",
    severityLevel: "MEDIUM",
    description: "",
    issueDate: new Date().toISOString().slice(0, 10),
  });
  const [selectedAssignments, setSelectedAssignments] = useState({});
  const API_URL = "http://localhost:8080/api";

  useEffect(() => {
    if (!selectedCompanyShortName && gridData?.companies?.length) {
      setSelectedCompanyShortName(gridData.companies[0].shortName);
    }
  }, [gridData?.companies, selectedCompanyShortName]);

  const selectedCompany = useMemo(
    () =>
      (gridData?.companies || []).find(
        (company) => company.shortName === selectedCompanyShortName
      ) || null,
    [gridData?.companies, selectedCompanyShortName]
  );

  const companyFacilities = useMemo(() => {
    if (!selectedCompany || !gridData) {
      return [];
    }
    const companyId = selectedCompany.id;
    const plants = (gridData.plants || [])
      .filter((plant) => plant.companyId === companyId && plant.backendPlantId)
      .map((plant) => ({
        id: plant.backendPlantId,
        label: `${plant.name} (Plant)`,
      }));
    const substations = (gridData.substations || [])
      .filter((substation) => {
        const sourcePlant = (gridData.plants || []).find(
          (plant) => plant.id === substation.sourcePlantId
        );
        return (
          sourcePlant?.companyId === companyId && substation.backendSubstationId
        );
      })
      .map((substation) => ({
        id: substation.backendSubstationId,
        label: `${substation.name} (Substation)`,
      }));
    const transformers = (gridData.transformers || [])
      .filter((transformer) => {
        const sourceSubstation = (gridData.substations || []).find(
          (substation) => substation.id === transformer.sourceSubstationId
        );
        const sourcePlant = (gridData.plants || []).find(
          (plant) => plant.id === sourceSubstation?.sourcePlantId
        );
        return (
          sourcePlant?.companyId === companyId && transformer.backendTransformerId
        );
      })
      .map((transformer) => ({
        id: transformer.backendTransformerId,
        label: `${transformer.name} (Transformer)`,
      }));
    return [...plants, ...substations, ...transformers];
  }, [gridData, selectedCompany]);

  const companyEmployees = useMemo(() => {
    if (!selectedCompany) {
      return [];
    }
    return (gridData?.employees || []).filter(
      (employee) =>
        employee.companyId === selectedCompany.id &&
        (employee.backendEmployeeId || employee.id)
    );
  }, [gridData?.employees, selectedCompany]);

  const damagedFacilitiesFromIssues = useMemo(() => {
    const unresolved = (maintenanceIssues || []).filter(
      (issue) => issue?.issueResolved === false
    );
    if (unresolved.length === 0) {
      return [];
    }

    const facilityByBackendId = new Map();
    (gridData?.plants || []).forEach((facility) => {
      if (facility.backendPlantId) {
        facilityByBackendId.set(String(facility.backendPlantId), {
          ...facility,
          type: "Plant",
        });
      }
    });
    (gridData?.substations || []).forEach((facility) => {
      if (facility.backendSubstationId) {
        facilityByBackendId.set(String(facility.backendSubstationId), {
          ...facility,
          type: "Substation",
        });
      }
    });
    (gridData?.transformers || []).forEach((facility) => {
      if (facility.backendTransformerId) {
        facilityByBackendId.set(String(facility.backendTransformerId), {
          ...facility,
          type: "Transformer",
        });
      }
    });

    return unresolved.map((issue) => {
      const backendFacilityId = String(issue?.facility?.id || "");
      const resolvedFacility = facilityByBackendId.get(backendFacilityId);
      return {
        id: issue?.id || backendFacilityId,
        name: resolvedFacility?.name || backendFacilityId || "Unknown",
        type: resolvedFacility?.type || "Facility",
        severityLevel: issue?.severityLevel || "UNKNOWN",
        issueResolved: Boolean(issue?.issueResolved),
      };
    });
  }, [maintenanceIssues, gridData?.plants, gridData?.substations, gridData?.transformers]);

  const facilityLabelByBackendId = useMemo(() => {
    const map = new Map();
    companyFacilities.forEach((facility) => {
      map.set(String(facility.id), facility.label);
    });
    return map;
  }, [companyFacilities]);

  const getDisplayIssueId = (index) => `MI-${String(index + 1).padStart(3, "0")}`;

  const fetchGophers = async () => {
    const res = await fetch(`${API_URL}/gophers`);
    const data = await res.json();
    setGophers(Array.isArray(data) ? data : []);
  };

  const fetchMaintenanceIssues = async (companyShortName) => {
    if (!companyShortName) {
      setMaintenanceIssues([]);
      return;
    }
    try {
      const res = await fetch(
        `${API_URL}/power-companies/${encodeURIComponent(
          companyShortName
        )}/maintenance-issues`
      );
      if (!res.ok) {
        throw new Error(`Failed to load maintenance issues (${res.status})`);
      }
      const data = await res.json();
      setMaintenanceIssues(Array.isArray(data) ? data : []);
      setMaintenanceError("");
    } catch (error) {
      setMaintenanceError(error.message);
      setMaintenanceIssues([]);
    }
  };

  useEffect(() => {
    fetchGophers();
  }, []);

  useEffect(() => {
    fetchMaintenanceIssues(selectedCompanyShortName);
  }, [selectedCompanyShortName]);

  useEffect(() => {
    if (!newIssue.facilityId && companyFacilities.length > 0) {
      setNewIssue((previous) => ({
        ...previous,
        facilityId: companyFacilities[0].id,
      }));
    }
  }, [companyFacilities, newIssue.facilityId]);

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

  const getDamagedFacilities = (gopher) =>
  facilityHealth.filter((facility) => {
    const distance = Math.hypot(
      facility.x - gopher.xCoordinate,
      facility.y - gopher.yCoordinate
    );
    return distance <= Number(config.gopherDamageProximity);
  });

  const createMaintenanceIssue = async () => {
    if (!selectedCompanyShortName) {
      alert("Select a company first.");
      return;
    }
    if (!newIssue.facilityId || !newIssue.description.trim() || !newIssue.issueDate) {
      alert("Facility, description, and issue date are required.");
      return;
    }

    const payload = {
      facilityId: newIssue.facilityId,
      severityLevel: newIssue.severityLevel,
      description: newIssue.description.trim(),
      issueDate: newIssue.issueDate,
    };

    const res = await fetch(
      `${API_URL}/power-companies/${encodeURIComponent(
        selectedCompanyShortName
      )}/maintenance-issues`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      const errorText = await res.text();
      alert(`Failed to create maintenance issue: ${errorText || res.statusText}`);
      return;
    }

    await fetchMaintenanceIssues(selectedCompanyShortName);
    appendAudit(
      "operator",
      `Created maintenance issue for ${selectedCompanyShortName} (${payload.severityLevel})`
    );
    setNewIssue((previous) => ({
      ...previous,
      description: "",
      issueDate: new Date().toISOString().slice(0, 10),
    }));
  };

  const assignEmployeeToIssue = async (issueId) => {
    const employeeId = selectedAssignments[issueId];
    if (!employeeId) {
      alert("Select an employee before assigning.");
      return;
    }
    if (!selectedCompanyShortName) {
      alert("Select a company first.");
      return;
    }
    const res = await fetch(
      `${API_URL}/power-companies/${encodeURIComponent(
        selectedCompanyShortName
      )}/maintenance-issues/${encodeURIComponent(
        issueId
      )}/assign-employee/${encodeURIComponent(employeeId)}`,
      { method: "POST" }
    );
    if (!res.ok) {
      const errorText = await res.text();
      alert(`Failed to assign employee: ${errorText || res.statusText}`);
      return;
    }
    await fetchMaintenanceIssues(selectedCompanyShortName);
    const assigned = companyEmployees.find(
      (employee) => String(employee.backendEmployeeId || employee.id) === String(employeeId)
    );
    appendAudit(
      "operator",
      `Assigned maintenance issue ${issueId} to ${assigned?.name || employeeId}`
    );
  };

  return (
    <div>
      <h1>Gopher and Maintenance Control</h1>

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
      <label htmlFor="severityLevel">Severity</label>
      <select
        id="severityLevel"
        name="severityLevel"
        value={gopher.severityLevel}
        onChange={handleChange}
      >
        <option value="LOW">LOW</option>
        <option value="MEDIUM">MEDIUM</option>
        <option value="HIGH">HIGH</option>
        <option value="CRUCIAL">CRUCIAL</option>
      </select>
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
                {entry.name} at ({entry.xCoordinate}, {entry.yCoordinate}) - severity{" "}
                {entry.severityLevel}
              </li>
            );
          })}
        </ul>
      )}

      <div className="card">
        <h3>Maintenance Issues</h3>
        <label htmlFor="maintenance-company">Company</label>
        <select
          id="maintenance-company"
          value={selectedCompanyShortName}
          onChange={(event) => {
            setSelectedCompanyShortName(event.target.value);
            setSelectedAssignments({});
          }}
        >
          {(gridData?.companies || []).map((company) => (
            <option key={company.shortName} value={company.shortName}>
              {company.longName} ({company.shortName})
            </option>
          ))}
        </select>

        <h4>Create Maintenance Issue</h4>
        <select
          value={newIssue.facilityId}
          onChange={(event) =>
            setNewIssue((previous) => ({
              ...previous,
              facilityId: event.target.value,
            }))
          }
        >
          <option value="">Select facility</option>
          {companyFacilities.map((facility) => (
            <option key={facility.id} value={facility.id}>
              {facility.label}
            </option>
          ))}
        </select>
        <select
          value={newIssue.severityLevel}
          onChange={(event) =>
            setNewIssue((previous) => ({
              ...previous,
              severityLevel: event.target.value,
            }))
          }
        >
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="CRUCIAL">CRUCIAL</option>
        </select>
        <input
          type="date"
          value={newIssue.issueDate}
          onChange={(event) =>
            setNewIssue((previous) => ({
              ...previous,
              issueDate: event.target.value,
            }))
          }
        />
        <input
          type="text"
          value={newIssue.description}
          placeholder="Issue description"
          onChange={(event) =>
            setNewIssue((previous) => ({
              ...previous,
              description: event.target.value,
            }))
          }
        />
        <button onClick={createMaintenanceIssue}>Create Issue</button>

        {maintenanceError ? <p>{maintenanceError}</p> : null}

        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Facility</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Description</th>
              <th>Employee</th>
              <th>Assign</th>
            </tr>
          </thead>
          <tbody>
            {maintenanceIssues.map((issue, index) => {
              const issueId = issue.id;
              const issueEmployeeId = String(
                issue.employee?.id || issue.employee?.employeeId || ""
              );
              const selectedEmployeeId = selectedAssignments[issueId] || issueEmployeeId;
              return (
                <tr key={issue.id}>
                  <td title={issue.id}>{getDisplayIssueId(index)}</td>
                  <td title={issue.facility?.id || ""}>
                    {facilityLabelByBackendId.get(String(issue.facility?.id || "")) ||
                      issue.facility?.id ||
                      "N/A"}
                  </td>
                  <td>{issue.severityLevel}</td>
                  <td>{issue.issueResolved ? "resolved" : "open"}</td>
                  <td>{issue.description}</td>
                  <td>
                    {issue.employee?.name || (
                      <select
                        className="employee-select"
                        value={selectedEmployeeId}
                        onChange={(event) =>
                          setSelectedAssignments((previous) => ({
                            ...previous,
                            [issueId]: event.target.value,
                          }))
                        }
                        disabled={issue.issueResolved}
                      >
                        <option value="">Select employee</option>
                        {companyEmployees.map((employee) => (
                          <option
                            key={employee.backendEmployeeId || employee.id}
                            value={employee.backendEmployeeId || employee.id}
                          >
                            {employee.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </td>
                  <td>
                    <button
                      onClick={() => assignEmployeeToIssue(issue.id)}
                      disabled={issue.issueResolved || Boolean(issue.employee)}
                    >
                      Assign
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default GopherControl;