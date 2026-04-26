import React, { useEffect, useState, useMemo } from "react";
const EMPLOYEE_OPTIONS = ["John Smith", "Jane Doe", "Mike Johnson", "Sarah Williams"];
const API_URL = "http://localhost:8080/api";
const COMPANY = "C1";



function MaintenanceIssues({ issues = [], allFacilities = [], gridData = {}, appendAudit }) {
    const [assignedEmployees, setAssignedEmployees] = useState({});
    const [selectedCompanyId, setSelectedCompanyId] = useState(
      gridData.companies?.[0] ? String(gridData.companies[0].id) : ""
    );
    const [backendIssues, setBackendIssues] = useState(issues);

const fetchMaintenanceIssues = async () => {
  const res = await fetch(`${API_URL}/power-companies/${COMPANY}/maintenance-issues`);
  const data = await res.json();
  setBackendIssues(data);
};

useEffect(() => {
  fetchMaintenanceIssues();
}, []);

  const companyFacilities = useMemo(() => {
    if (!gridData.plants || !gridData.substations || !gridData.transformers) {
      return [];
    }

    const plants = gridData.plants
      .filter((plant) => String(plant.companyId) === selectedCompanyId)
      .map((entry) => ({ ...entry, type: "Plant" }));
    
    const substations = gridData.substations
      .filter((substation) => {
        const plant = gridData.plants.find((p) => p.id === substation.sourcePlantId);
        return String(plant?.companyId) === selectedCompanyId;
      })
      .map((entry) => ({ ...entry, type: "Substation" }));
    
    const transformers = gridData.transformers
      .filter((transformer) => {
        const substation = gridData.substations.find(
          (s) => s.id === transformer.sourceSubstationId
        );
        const plant = gridData.plants.find((p) => p.id === substation?.sourcePlantId);
        return String(plant?.companyId) === selectedCompanyId;
      })
      .map((entry) => ({ ...entry, type: "Transformer" }));
    
    return [...plants, ...substations, ...transformers];
  }, [gridData, selectedCompanyId]);

  const markResolved = (issueId) => {
    appendAudit("operator", `Reviewed maintenance issue #${issueId} (frontend placeholder)`);
    alert("Frontend-only placeholder: backend will persist status updates.");
  };

  const handleEmployeeAssignment = (issueId, employee) => {
    setAssignedEmployees(prev => ({
      ...prev,
      [issueId]: employee
    }));
    if (employee) {
      appendAudit("operator", `Assigned issue #${issueId} to ${employee}`);
    }
  };
  return (
    <div>
      <h1>Maintenance Issues</h1>
      <table className="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Status</th>
            <th>Entity</th>
            <th>Severity</th>
            <th>Description</th>
            <th>Assign Employee</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
{backendIssues.map((issue) => (
              <tr key={issue.id}>
              <td>{issue.id}</td>
              <td>{issue.status}</td>
              <td>
                {issue.entityType} {issue.entityId}
              </td>
              <td>{issue.severity}</td>
              <td>{issue.description}</td>
              <td>
                <select 
                  value={assignedEmployees[issue.id] || ""}
                  onChange={(e) => handleEmployeeAssignment(issue.id, e.target.value)}
                  className="employee-select"
                >
                  <option value="">Select Employee</option>
                  {EMPLOYEE_OPTIONS.map((employee) => (
                    <option key={employee} value={employee}>
                      {employee}
                    </option>
                  ))}
                </select>
              </td>
              <td>
                <button onClick={() => markResolved(issue.id)}>Assign</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="card">
        <h3>Company Facilities Status</h3>

        <select
          value={selectedCompanyId}
          onChange={(event) => setSelectedCompanyId(event.target.value)}
          className="company-select"
        >
          {gridData.companies?.map((company) => (
            <option key={company.id} value={company.id}>
              {company.longName}
            </option>
          ))}
        </select>

        <ul className="facility-list">
          {companyFacilities.map((facility) => (
            <li key={`${facility.type}-${facility.id}`}>
              <span className="facility-name">{facility.name}</span>
              <span
                className={`health-indicator health-${Math.max(
                  0,
                  Math.min(100, facility.health)
                )}`}
              >
                {facility.health}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default MaintenanceIssues;