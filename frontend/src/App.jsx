import React, { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import ConfigurationPanel from "./components/ConfigurationPanel";
import GopherControl from "./components/GopherControl";
import AuditLog from "./components/AuditLog";
import MaintenanceIssues from "./components/MaintenanceIssues";
import "./App.css";

const DEFAULT_CONFIG = {
  maxDistance: 25,
  maxConnections: 10,
  residentialRate: 0.12,
  commercialRate: 0.2,
  gopherDamageIntensity: 12,
  startingPlants: 2,
  startingSubstations: 3,
  startingTransformers: 4,
  startingCustomers: 8,
};

const DEFAULT_GRID = {
  companies: [
    {
      id: 1,
      longName: "Peachtree Power Company",
      shortName: "PPC",
      residentialRate: 0.12,
      commercialRate: 0.2,
      revenue: 48000,
      totalCosts: 30250,
    },
  ],
  plants: [
    { id: 1, companyId: 1, name: "Plant North", x: 10, y: 20, health: 100 },
    { id: 2, companyId: 1, name: "Plant South", x: 42, y: 36, health: 100 },
  ],
  substations: [
    { id: 1, sourcePlantId: 1, name: "Substation A", x: 12, y: 28, health: 100 },
    { id: 2, sourcePlantId: 1, name: "Substation B", x: 18, y: 31, health: 100 },
    { id: 3, sourcePlantId: 2, name: "Substation C", x: 35, y: 39, health: 100 },
  ],
  transformers: [
    {
      id: 1,
      sourceSubstationId: 1,
      name: "Transformer A1",
      x: 16,
      y: 35,
      health: 100,
    },
    {
      id: 2,
      sourceSubstationId: 2,
      name: "Transformer B1",
      x: 22,
      y: 35,
      health: 100,
    },
    {
      id: 3,
      sourceSubstationId: 3,
      name: "Transformer C1",
      x: 37,
      y: 44,
      health: 100,
    },
    {
      id: 4,
      sourceSubstationId: 3,
      name: "Transformer C2",
      x: 43,
      y: 41,
      health: 100,
    },
  ],
  customers: [
    { id: 1, name: "Smith Family", type: "residential", transformerId: 1, billDue: 92.2, usage: 768, paid: false },
    { id: 2, name: "Ravi Family", type: "residential", transformerId: 1, billDue: 108.1, usage: 900, paid: false },
    { id: 3, name: "Apex Grocery", type: "commercial", transformerId: 2, billDue: 642.5, usage: 3212, paid: false },
    { id: 4, name: "Lumen Cafe", type: "commercial", transformerId: 2, billDue: 380.9, usage: 1900, paid: false },
    { id: 5, name: "Liu Family", type: "residential", transformerId: 3, billDue: 88.4, usage: 740, paid: false },
  ],
  maintenanceIssues: [
    {
      id: 1,
      entityType: "Transformer",
      entityId: 2,
      severity: "low",
      status: "open",
      description: "Routine inspection pending",
    },
  ],
  billingCycles: [
    {
      id: 1,
      startDate: "2026-04-01",
      endDate: "2026-04-30",
      totalRevenue: 48000,
      totalMaintenanceCost: 5400,
      totalGenerationCost: 24850,
    },
  ],
};

function App() {
  const [page, setPage] = useState("dashboard");
  const [config, setConfig] = useState(() => {
    const persisted = localStorage.getItem("grid-config");
    if (persisted) {
      try {
        return JSON.parse(persisted);
      } catch (error) {
        localStorage.removeItem("grid-config");
        return DEFAULT_CONFIG;
      }
    }

    return DEFAULT_CONFIG;
  });
  const [gridData, setGridData] = useState(() => {
    const persisted = localStorage.getItem("grid-data");
    if (persisted) {
      try {
        return JSON.parse(persisted);
      } catch (error) {
        localStorage.removeItem("grid-data");
        return DEFAULT_GRID;
      }
    }

    return DEFAULT_GRID;
  });
  const [gophers, setGophers] = useState(() => {
    const persisted = localStorage.getItem("grid-gophers");
    if (persisted) {
      try {
        return JSON.parse(persisted);
      } catch (error) {
        localStorage.removeItem("grid-gophers");
      }
    }
    return [];
  });
  const [currentRole, setCurrentRole] = useState("admin");
  const [auditLogs, setAuditLogs] = useState(() => {
    const persisted = localStorage.getItem("grid-audit");
    if (persisted) {
      try {
        return JSON.parse(persisted);
      } catch (error) {
        localStorage.removeItem("grid-audit");
      }
    }
    return [
      {
        id: 1,
        role: "admin",
        action: "Opened power grid dashboard",
        timestamp: new Date().toISOString(),
      },
    ];
  });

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

  useEffect(() => {
    localStorage.setItem("grid-config", JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem("grid-data", JSON.stringify(gridData));
  }, [gridData]);

  useEffect(() => {
    localStorage.setItem("grid-gophers", JSON.stringify(gophers));
  }, [gophers]);

  useEffect(() => {
    localStorage.setItem("grid-audit", JSON.stringify(auditLogs));
  }, [auditLogs]);

  const moveGopher = (gopherId, x, y) => {
    setGophers((previous) =>
      previous.map((entry) =>
        entry.id === gopherId ? { ...entry, x: Number(x), y: Number(y) } : entry
      )
    );
    appendAudit("operator", `Moved gopher #${gopherId} to (${x}, ${y})`);
  };

  const triggerDamageSimulation = () => {
    const facilities = [
      ...gridData.plants.map((item) => ({ ...item, entityType: "Plant" })),
      ...gridData.substations.map((item) => ({ ...item, entityType: "Substation" })),
      ...gridData.transformers.map((item) => ({ ...item, entityType: "Transformer" })),
    ];

    let newIssues = [];
    const degrade = (items, type) =>
      items.map((item) => {
        const impactedBy = gophers.filter((gopher) => {
          const distance = Math.hypot(item.x - gopher.x, item.y - gopher.y);
          return distance <= Number(config.maxDistance);
        });

        if (impactedBy.length === 0) {
          return item;
        }

        const drop = Math.min(100, impactedBy.length * Number(config.gopherDamageIntensity));
        const nextHealth = Math.max(0, item.health - drop);
        if (nextHealth <= 60 && item.health > 60) {
          newIssues.push({
            id: gridData.maintenanceIssues.length + newIssues.length + 1,
            entityType: type,
            entityId: item.id,
            severity: nextHealth <= 30 ? "high" : "medium",
            status: "open",
            description: `Damage detected near ${type} ${item.id}`,
          });
        }

        return { ...item, health: nextHealth };
      });

    setGridData((previous) => ({
      ...previous,
      plants: degrade(previous.plants, "Plant"),
      substations: degrade(previous.substations, "Substation"),
      transformers: degrade(previous.transformers, "Transformer"),
      maintenanceIssues: [...previous.maintenanceIssues, ...newIssues],
    }));
    appendAudit("operator", `Ran gopher damage simulation across ${facilities.length} facilities`);
  };

  const renderPage = () => {
    switch (page) {
      case "config":
        return (
          <ConfigurationPanel
            config={config}
            setConfig={setConfig}
            defaultConfig={DEFAULT_CONFIG}
            appendAudit={appendAudit}
          />
        );
        case "maintenance":
        return (
          <MaintenanceIssues
            issues={gridData.maintenanceIssues}
            appendAudit={appendAudit}
          />
        );
      case "gophers":
        return (
          <GopherControl
            config={config}
            gophers={gophers}
            setGophers={setGophers}
            moveGopher={moveGopher}
            triggerDamageSimulation={triggerDamageSimulation}
            facilityHealth={[
              ...gridData.plants,
              ...gridData.substations,
              ...gridData.transformers,
            ]}
            appendAudit={appendAudit}
          />
        );
      case "audit":
        return <AuditLog logs={auditLogs} currentRole={currentRole} setCurrentRole={setCurrentRole} />;
      default:
        return <Dashboard config={config} gophers={gophers} gridData={gridData} appendAudit={appendAudit} />;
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