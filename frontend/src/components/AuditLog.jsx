import React from "react";

function AuditLog({ logs }) {
  return (
    <div>
      <h1>Audit Logs</h1>
      <ul>
        {logs.map((log) => (
          <li key={log.id}>
            [{new Date(log.timestamp).toLocaleString()}] ({log.role}){" "}
            {log.action}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default AuditLog;
