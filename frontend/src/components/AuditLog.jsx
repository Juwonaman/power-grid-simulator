import React, { useEffect, useMemo, useState } from "react";

const API_URL = "http://localhost:8080/api";

function AuditLog({ logs }) {
  const [backendLogs, setBackendLogs] = useState([]);
  const [backendAvailable, setBackendAvailable] = useState(false);

  useEffect(() => {
    const fetchBackendAuditLogs = async () => {
      try {
        const response = await fetch(`${API_URL}/audit-log`);
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }
        const data = await response.json();
        setBackendLogs(Array.isArray(data) ? data : []);
        setBackendAvailable(true);
      } catch {
        setBackendAvailable(false);
      }
    };

    fetchBackendAuditLogs();
  }, []);

  const renderedLogs = useMemo(() => {
    if (backendAvailable) {
      return backendLogs.map((entry) => ({
        id: entry.id,
        timestamp: entry.timestamp,
        role: entry.powerCompanyShortName || "system",
        action: `${entry.action || "ACTION"} ${entry.entityType || ""} ${
          entry.entityId || ""
        } - ${entry.message || ""}`.trim(),
      }));
    }
    return logs;
  }, [backendAvailable, backendLogs, logs]);

  return (
    <div>
      <h1>Audit Logs</h1>
      {!backendAvailable ? <p>Backend unavailable. Showing local audit logs.</p> : null}
      <ul>
        {renderedLogs.map((log) => (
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
