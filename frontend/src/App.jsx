import React, { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import ConfigurationPanel from "./components/ConfigurationPanel";
import GopherControl from "./components/GopherControl";
import AuditLog from "./components/AuditLog";
import MaintenanceIssues from "./components/MaintenanceIssues";
import "./App.css";

const API_URL = "http://localhost:8080/api";

const DEFAULT_CONFIG = {
  // Damage / Gopher Settings
  maxDamageRange: 25,
  gopherDamageIntensity: 12,
  gopherDamageLikelihood: 0.25,
  
  // Connection Limits
  maxPlantConnections: 5,
  maxSubstationConnections: 8,
  maxTransformerConnections: 4,
  maxDistance: 25,
  
  // Billing / Rates
  residentialRate: 0.12,
  commercialRate: 0.2,
  
  // Initial Setup
  numberOfCompanies: 1,
  plantsPerCompany: 2,
  substationsPerPlant: 3,
  transformersPerSubstation: 4,
  customersPerPlant: 5,
  employeesPerCompany: 4,
};

const generateGridData = (config) => {
  let nextId = 1;
  const companies = [];
  const plants = [];
  const substations = [];
  const transformers = [];
  const customers = [];
  
  // Generate companies
  for (let i = 1; i <= config.numberOfCompanies; i++) {
    companies.push({
      id: i,
      longName: `Company ${i}`,
      shortName: `C${i}`,
      residentialRate: config.residentialRate,
      commercialRate: config.commercialRate,
      revenue: 48000,
      totalCosts: 30250,
    });
  }
  
  // Generate plants for each company
  const plantNames = ["Plant North", "Plant South", "Plant East", "Plant West", "Plant Central"];
  companies.forEach(company => {
    for (let i = 1; i <= config.plantsPerCompany; i++) {
      plants.push({
        id: nextId++,
        companyId: company.id,
        name: plantNames[(i - 1) % plantNames.length],
        x: Math.random() * 50,
        y: Math.random() * 50,
        health: 100,
      });
    }
  });
  
  // Generate substations for each plant
  const substationNames = ["Substation A", "Substation B", "Substation C", "Substation D", "Substation E"];
  plants.forEach(plant => {
    for (let i = 1; i <= config.substationsPerPlant; i++) {
      substations.push({
        id: nextId++,
        sourcePlantId: plant.id,
        name: substationNames[(i - 1) % substationNames.length],
        x: plant.x + Math.random() * 10 - 5,
        y: plant.y + Math.random() * 10 - 5,
        health: 100,
      });
    }
  });
  
  // Generate transformers for each substation
  const transformerNames = ["Transformer A1", "Transformer B1", "Transformer C1", "Transformer D1", "Transformer E1"];
  substations.forEach(substation => {
    for (let i = 1; i <= config.transformersPerSubstation; i++) {
      transformers.push({
        id: nextId++,
        sourceSubstationId: substation.id,
        name: transformerNames[(i - 1) % transformerNames.length],
        x: substation.x + Math.random() * 5 - 2.5,
        y: substation.y + Math.random() * 5 - 2.5,
        health: 100,
      });
    }
  });
  
  // Generate customers for each transformer
  // Generate customers for each plant
const customerNames = [
  "Smith Family", "Ravi Family", "Apex Grocery", "Lumen Cafe", "Liu Family",
  "Johnson Family", "Patel Family", "Corner Store", "Coffee Shop", "Wilson Family"
];

plants.forEach((plant) => {
  const plantSubstations = substations.filter(
    (s) => s.sourcePlantId === plant.id
  );

  const plantTransformers = transformers.filter((t) =>
    plantSubstations.some((s) => s.id === t.sourceSubstationId)
  );

  if (plantTransformers.length === 0) {
    return;
  }

  for (let i = 1; i <= config.customersPerPlant; i++) {
    const transformer = plantTransformers[(i - 1) % plantTransformers.length];

    const isResidential = Math.random() > 0.3;
    const usage = isResidential
      ? Math.random() * 1000 + 500
      : Math.random() * 3000 + 2000;

    const rate = isResidential
      ? config.residentialRate
      : config.commercialRate;

    const customerIndex = (nextId - 1) % customerNames.length;

    customers.push({
      id: nextId++,
      name: customerNames[customerIndex],
      type: isResidential ? "residential" : "commercial",
      transformerId: transformer.id,
      billDue: usage * rate,
      usage: Math.round(usage),
      paid: false,
    });
  }
});
  
  return {
    companies,
    plants,
    substations,
    transformers,
    customers,
    maintenanceIssues: [
      {
        id: 1,
        entityType: "Transformer",
        entityId: 1,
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
};

const DEFAULT_GRID = generateGridData(DEFAULT_CONFIG);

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

  const fetchCompaniesFromBackend = async () => {
    const response = await fetch(`${API_URL}/power-companies`);
    if (!response.ok) {
      throw new Error(`Failed to fetch companies: ${response.status}`);
    }
    return response.json();
  };

  const createCompanyInBackend = async (companyIndex) => {
    const payload = {
      longName: `Company ${companyIndex}`,
      shortName: `C${companyIndex}`,
      commercialRate: Number(config.commercialRate),
      residentialRate: Number(config.residentialRate),
    };

    const response = await fetch(`${API_URL}/power-companies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `Failed to create company ${payload.shortName}`);
    }
  };

  const syncCompanyCountWithBackend = async () => {
    const companies = await fetchCompaniesFromBackend();

    // Keep at least one company available on first load.
    if (companies.length === 0) {
      await createCompanyInBackend(1);
      return 1;
    }

    return companies.length;
  };

  const addCompanyToBackend = async () => {
    const existingCompanies = await fetchCompaniesFromBackend();
    const existingShortNames = new Set(existingCompanies.map((entry) => entry.shortName));

    let nextIndex = existingCompanies.length + 1;
    while (existingShortNames.has(`C${nextIndex}`)) {
      nextIndex += 1;
    }

    await createCompanyInBackend(nextIndex);

    const updatedCompanies = await fetchCompaniesFromBackend();
    const companyCount = updatedCompanies.length;

    setConfig((previous) => ({
      ...previous,
      numberOfCompanies: companyCount,
    }));
    appendAudit("admin", `Added company ${`C${nextIndex}`} to backend`);

    return companyCount;
  };

  useEffect(() => {
    localStorage.setItem("grid-config", JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem("grid-data", JSON.stringify(gridData));
  }, [gridData]);

  useEffect(() => {
    setGridData(generateGridData(config));
    appendAudit("admin", "Grid data regenerated based on configuration");
  }, [config.numberOfCompanies, config.plantsPerCompany, config.substationsPerPlant, config.transformersPerSubstation, config.customersPerPlant, config.employeesPerCompany, config.residentialRate, config.commercialRate]);

  useEffect(() => {
    const initializeCompanyCount = async () => {
      try {
        const backendCount = await syncCompanyCountWithBackend();
        setConfig((previous) => ({
          ...previous,
          numberOfCompanies: backendCount,
        }));
      } catch (error) {
        appendAudit("admin", `Unable to sync companies from backend: ${error.message}`);
      }
    };

    initializeCompanyCount();
  }, []);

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
          return distance <= Number(config.maxDamageRange);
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
            addCompanyToBackend={addCompanyToBackend}
          />
        );
        case "maintenance":
        return (
          <MaintenanceIssues
  issues={gridData.maintenanceIssues}
  allFacilities={[
    ...gridData.plants.map((plant) => ({ ...plant, type: "Plant" })),
    ...gridData.substations.map((substation) => ({ ...substation, type: "Substation" })),
    ...gridData.transformers.map((transformer) => ({ ...transformer, type: "Transformer" })),
  ]}
  gridData={gridData}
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
              ...gridData.plants.map((p) => ({ ...p, type: "Plant" })),
              ...gridData.substations.map((s) => ({ ...s, type: "Substation" })),
              ...gridData.transformers.map((t) => ({ ...t, type: "Transformer" })),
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