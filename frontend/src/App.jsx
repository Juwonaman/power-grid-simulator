import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import ConfigurationPanel from "./components/ConfigurationPanel";
import GopherControl from "./components/GopherControl";
import AuditLog from "./components/AuditLog";
import "./App.css";

function App() {
  const [page, setPage] = useState("dashboard");
  const [config, setConfig] = useState(() => {
    const persisted = localStorage.getItem("grid-config");
    if (persisted) {
      return JSON.parse(persisted);
    }

    return {
      maxDistance: 25,
      maxConnections: 10,
      residentialRate: 0.12,
      commercialRate: 0.2,
    };
  });
  const [gophers, setGophers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([
    {
      id: 1,
      role: "admin",
      action: "Opened power grid dashboard",
      timestamp: new Date().toISOString(),
    },
  ]);

  const appendAudit = (role, action) => {
    setAuditLogs((prevLogs) => [
      ...prevLogs,
      {
        id: prevLogs.length + 1,
        role,
        action,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const renderPage = () => {
    switch (page) {
      case "config":
        return (
          <ConfigurationPanel
            config={config}
            setConfig={setConfig}
            appendAudit={appendAudit}
          />
        );
      case "gophers":
        return (
          <GopherControl
            gophers={gophers}
            setGophers={setGophers}
            appendAudit={appendAudit}
          />
        );
      case "audit":
        return <AuditLog logs={auditLogs} />;
      default:
        return <Dashboard config={config} gophers={gophers} />;
    }
  };

  return (
    <div className="app">
      <Sidebar setPage={setPage} />
      <div className="content">{renderPage()}</div>
    </div>
  );
}

export default App;