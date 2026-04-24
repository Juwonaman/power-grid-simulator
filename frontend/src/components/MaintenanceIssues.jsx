import React, { useState } from "react";

const EMPLOYEE_OPTIONS = ["John Smith", "Jane Doe", "Mike Johnson", "Sarah Williams"];

function MaintenanceIssues({ issues, appendAudit }) {
  const [assignedEmployees, setAssignedEmployees] = useState({});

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
      <p>Dedicated review page for facility issues.</p>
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
          {issues.map((issue) => (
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
                <button onClick={() => markResolved(issue.id)}>Review</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export default MaintenanceIssues;