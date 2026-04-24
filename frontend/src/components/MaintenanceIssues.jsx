import React from "react";
function MaintenanceIssues({ issues, appendAudit }) {
  const markResolved = (issueId) => {
    appendAudit("operator", `Reviewed maintenance issue #${issueId} (frontend placeholder)`);
    alert("Frontend-only placeholder: backend will persist status updates.");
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