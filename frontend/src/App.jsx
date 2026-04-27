import React, { useEffect, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import ConfigurationPanel from "./components/ConfigurationPanel";
import GopherControl from "./components/GopherControl";
import AuditLog from "./components/AuditLog";
import "./App.css";

const API_URL = "http://localhost:8080/api";

const parseMoneyValue = (value) => {
  if (value == null) return 0;
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const n = parseFloat(value);
    return Number.isNaN(n) ? 0 : n;
  }
  if (typeof value === "object") {
    if (value.number != null) return Number(value.number);
    if (value.numberStripped != null) return Number(value.numberStripped);
  }
  return 0;
};

const getPlantXY = (pp) => {
  const x =
    typeof pp.xCoordinate === "number" ? pp.xCoordinate : Number(pp.x);
  const y =
    typeof pp.yCoordinate === "number" ? pp.yCoordinate : Number(pp.y);
  return {
    x: Number.isFinite(x) ? x : 0,
    y: Number.isFinite(y) ? y : 0,
  };
};

const DEFAULT_CONFIG = {
  // Simulation Dimensions
  width: 100,
  height: 100,

  // Damage / Gopher Settings
  gopherDamageProximity: 100,
  
  // Connection Limits
  maxPowerplantConnections: 20,
  maxSubstationConnections: 10,
  maxTransformerConnections: 5,
  maxDistance: 25,
  maxPoplToSubDistance: 100,
  maxSubToTranDistance: 100,
  maxTranToCustDistance: 100,

  // Maintenance Repair Hour Ranges
  lowMinRepairHours: 1,
  lowMaxRepairHours: 3,
  mediumMinRepairHours: 4,
  mediumMaxRepairHours: 8,
  highMinRepairHours: 8,
  highMaxRepairHours: 24,
  crucialMinRepairHours: 24,
  crucialMaxRepairHours: 72,

  // Maintenance Material Cost Ranges
  lowMinMaterialCost: 25,
  lowMaxMaterialCost: 100,
  mediumMinMaterialCost: 100,
  mediumMaxMaterialCost: 500,
  highMinMaterialCost: 500,
  highMaxMaterialCost: 2000,
  crucialMinMaterialCost: 2000,
  crucialMaxMaterialCost: 10000,
  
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
    employees: [],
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
  const [page, setPage] = useState("config");
  const [config, setConfig] = useState(() => {
    const persisted = localStorage.getItem("grid-config");
    if (persisted) {
      try {
        return { ...DEFAULT_CONFIG, ...JSON.parse(persisted) };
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
  const gridDataRef = useRef(gridData);
  useEffect(() => {
    gridDataRef.current = gridData;
  }, [gridData]);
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
  const [lastDamageRunImpacts, setLastDamageRunImpacts] = useState([]);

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

  const buildGridCompaniesAndPlantsFromBackend = async (prev) => {
    const res = await fetch(`${API_URL}/power-companies`);
    if (!res.ok) {
      throw new Error(`Failed to fetch companies: ${res.status}`);
    }
    let list = await res.json();
    if (!Array.isArray(list)) {
      list = [];
    }

    const sorted = [...list].sort((a, b) =>
      a.shortName.localeCompare(b.shortName)
    );
    const companies = sorted.map((bc, idx) => ({
      id: idx + 1,
      longName: bc.longName,
      shortName: bc.shortName,
      residentialRate: parseMoneyValue(bc.residentialRate) || 0.12,
      commercialRate: parseMoneyValue(bc.commercialRate) || 0.2,
      revenue: parseMoneyValue(bc.revenue),
      totalCosts: parseMoneyValue(bc.totalCosts),
    }));
    const knownPlants = prev?.plants || [];
    const byBackendId = new Map(
      knownPlants
        .filter((p) => p.backendPlantId)
        .map((p) => [p.backendPlantId, p])
    );
    let nextId =
      knownPlants.reduce(
        (maxValue, p) => Math.max(maxValue, Number(p.id) || 0),
        0
      ) + 1;
    const plants = [];
    for (const c of companies) {
      const pr = await fetch(
        `${API_URL}/power-companies/${encodeURIComponent(
          c.shortName
        )}/power-plants`
      );
      if (!pr.ok) {
        continue;
      }
      const pList = await pr.json();
      if (!Array.isArray(pList)) {
        continue;
      }
      for (const pp of pList) {
        const { x, y } = getPlantXY(pp);
        const ex = byBackendId.get(pp.id);
        plants.push({
          id: ex?.id ?? nextId,
          companyId: c.id,
          name:
            ex?.name ||
            `Plant ${String(pp.id || "")
              .replace(/-/g, "")
              .slice(0, 8)}`,
          x,
          y,
          health: ex?.health ?? 100,
          backendPlantId: pp.id,
        });
        if (!ex) {
          nextId += 1;
        }
      }
    }
    const knownSubs = prev?.substations || [];
    const bySubBackend = new Map(
      knownSubs
        .filter((s) => s.backendSubstationId)
        .map((s) => [s.backendSubstationId, s])
    );
    const plantByBackend = new Map(
      plants
        .filter((p) => p.backendPlantId)
        .map((p) => [p.backendPlantId, p])
    );
    let nextSubId =
      knownSubs.reduce(
        (maxValue, s) => Math.max(maxValue, Number(s.id) || 0),
        0
      ) + 1;
    const substations = [];
    for (const c of companies) {
      const sr = await fetch(
        `${API_URL}/power-companies/${encodeURIComponent(
          c.shortName
        )}/substations`
      );
      if (!sr.ok) {
        continue;
      }
      const sList = await sr.json();
      if (!Array.isArray(sList)) {
        continue;
      }
      for (const ss of sList) {
        const pPid = ss.powerPlantId;
        if (!pPid) {
          continue;
        }
        const plant = plantByBackend.get(pPid);
        if (!plant) {
          continue;
        }
        const ex = bySubBackend.get(ss.id);
        const { x, y } = getPlantXY(ss);
        substations.push({
          id: ex?.id ?? nextSubId,
          sourcePlantId: plant.id,
          name:
            ex?.name ||
            `Substation ${String(ss.id || "")
              .replace(/-/g, "")
              .slice(0, 8)}`,
          x,
          y,
          health: ex?.health ?? 100,
          backendSubstationId: ss.id,
        });
        if (!ex) {
          nextSubId += 1;
        }
      }
    }
    const knownTfs = prev?.transformers || [];
    const byTfBackend = new Map(
      knownTfs
        .filter((t) => t.backendTransformerId)
        .map((t) => [t.backendTransformerId, t])
    );
    const subByBackend = new Map(
      substations
        .filter((s) => s.backendSubstationId)
        .map((s) => [s.backendSubstationId, s])
    );
    let nextTId =
      knownTfs.reduce(
        (maxValue, t) => Math.max(maxValue, Number(t.id) || 0),
        0
      ) + 1;
    const transformers = [];
    for (const c of companies) {
      const tr = await fetch(
        `${API_URL}/power-companies/${encodeURIComponent(
          c.shortName
        )}/transformers`
      );
      if (!tr.ok) {
        continue;
      }
      const tList = await tr.json();
      if (!Array.isArray(tList)) {
        continue;
      }
      for (const tt of tList) {
        const sSid = tt.substationId;
        if (!sSid) {
          continue;
        }
        const sub = subByBackend.get(sSid);
        if (!sub) {
          continue;
        }
        const ex = byTfBackend.get(tt.id);
        const { x, y } = getPlantXY(tt);
        transformers.push({
          id: ex?.id ?? nextTId,
          sourceSubstationId: sub.id,
          name:
            ex?.name ||
            `Transformer ${String(tt.id || "")
              .replace(/-/g, "")
              .slice(0, 8)}`,
          x,
          y,
          health: ex?.health ?? 100,
          backendTransformerId: tt.id,
        });
        if (!ex) {
          nextTId += 1;
        }
      }
    }
    const knownCust = prev?.customers || [];
    const byAccountId = new Map(
      knownCust
        .filter((cu) => cu.backendAccountId)
        .map((cu) => [cu.backendAccountId, cu])
    );
    const tfByBackend = new Map(
      transformers
        .filter((t) => t.backendTransformerId)
        .map((t) => [t.backendTransformerId, t])
    );
    let nextCId =
      knownCust.reduce(
        (maxValue, cu) => Math.max(maxValue, Number(cu.id) || 0),
        0
      ) + 1;
    const customers = [];
    for (const comp of companies) {
      const cr = await fetch(
        `${API_URL}/power-companies/${encodeURIComponent(
          comp.shortName
        )}/customers`
      );
      if (!cr.ok) {
        continue;
      }
      const cList = await cr.json();
      if (!Array.isArray(cList)) {
        continue;
      }
      for (const cc of cList) {
        const tBackId = cc.transformerId;
        if (!tBackId) {
          continue;
        }
        const tf = tfByBackend.get(tBackId);
        if (!tf) {
          continue;
        }
        const ex = byAccountId.get(cc.accountId);
        const isComm = Boolean(cc.commercialResident);
        const usage = Number(cc.powerUsagePerDay) || 0;
        const rate = isComm
          ? comp.commercialRate || 0.2
          : comp.residentialRate || 0.12;
        const billDue =
          ex && ex.billDue != null
            ? ex.billDue
            : Math.round(usage * rate * 100) / 100;
        customers.push({
          id: ex?.id ?? nextCId,
          name: ex?.name ?? cc.name,
          type: isComm ? "commercial" : "residential",
          transformerId: tf.id,
          billDue,
          usage,
          paid: ex?.paid ?? false,
          backendAccountId: cc.accountId,
        });
        if (!ex) {
          nextCId += 1;
        }
      }
    }
    const knownEmp = prev?.employees || [];
    const byEmpId = new Map(knownEmp.map((e) => [String(e.id), e]));
    const employees = [];
    const er = await fetch(`${API_URL}/employees`);
    if (er.ok) {
      const eList = await er.json();
      if (Array.isArray(eList)) {
        for (const ee of eList) {
          if (!ee.id) {
            continue;
          }
          const ex = byEmpId.get(String(ee.id));
          const short = ee.powerCompanyShortName;
          const compRow = short
            ? companies.find((c) => c.shortName === short)
            : null;
          const startMs =
            ee.startDate == null
              ? null
              : typeof ee.startDate === "number"
                ? ee.startDate
                : Date.parse(ee.startDate);
          const hiringFromApi =
            startMs != null && !Number.isNaN(startMs)
              ? new Date(startMs).toISOString().slice(0, 10)
              : null;
          employees.push({
            id: ee.id,
            name: ex?.name ?? ee.name,
            hourlyRate: parseMoneyValue(ee.hourlyRate) || ex?.hourlyRate || 0,
            companyId: compRow
              ? compRow.id
              : ex?.companyId ?? null,
            hiringDate: ex?.hiringDate ?? hiringFromApi,
            backendEmployeeId: ee.id,
          });
        }
      }
    } else {
      knownEmp.forEach((e) => employees.push(e));
    }
    return { companies, plants, substations, transformers, customers, employees };
  };

  const syncGridDataFromBackend = async () => {
    const prev = gridDataRef.current;
    try {
      const {
        companies,
        plants,
        substations,
        transformers,
        customers,
        employees,
      } = await buildGridCompaniesAndPlantsFromBackend(prev);
      setGridData((p) => ({
        ...p,
        companies,
        plants,
        substations,
        transformers,
        customers,
        employees,
      }));
      setConfig((c) => ({
        ...c,
        numberOfCompanies: companies.length,
      }));
      appendAudit(
        "admin",
        "Synced companies, power plants, substations, transformers, customers, and employees from backend"
      );
      return { companies, plants, substations, transformers, customers, employees };
    } catch (error) {
      appendAudit("admin", `Backend sync failed: ${error.message}`);
      throw error;
    }
  };

  useEffect(() => {
    localStorage.setItem("grid-config", JSON.stringify(config));
  }, [config]);

  useEffect(() => {
    localStorage.setItem("grid-data", JSON.stringify(gridData));
  }, [gridData]);

  useEffect(() => {
    (async () => {
      try {
        await syncGridDataFromBackend();
      } catch (error) {
        appendAudit("admin", `Initial backend sync failed: ${error.message}`);
      }
    })();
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

  const fetchMaintenanceIssueSnapshot = async (companies) => {
    const issueLists = await Promise.all(
      companies.map(async (company) => {
        if (!company?.shortName) {
          return [];
        }
        const response = await fetch(
          `${API_URL}/power-companies/${encodeURIComponent(
            company.shortName
          )}/maintenance-issues`
        );
        if (!response.ok) {
          return [];
        }
        const issues = await response.json();
        return (Array.isArray(issues) ? issues : []).map((issue) => ({
          companyShortName: company.shortName,
          companyLongName: company.longName,
          issue,
        }));
      })
    );
    return issueLists.flat();
  };

  const triggerDamageSimulation = async () => {
    if (!gophers.length) {
      alert("No active gophers to run simulation.");
      return;
    }

    const companies = gridDataRef.current.companies || [];
    const beforeSnapshot = await fetchMaintenanceIssueSnapshot(companies);
    const beforeIds = new Set(
      beforeSnapshot.map(
        (entry) => `${entry.companyShortName}::${String(entry.issue?.id)}`
      )
    );

    const date = new Date().toISOString().slice(0, 10);
    for (const gopher of gophers) {
      const response = await fetch(
        `${API_URL}/gophers/${encodeURIComponent(gopher.name)}/destroy?date=${encodeURIComponent(
          date
        )}`,
        { method: "POST" }
      );
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          errorText || `Failed to run damage simulation for gopher ${gopher.name}`
        );
      }
    }

    await syncGridDataFromBackend();

    const latestGrid = gridDataRef.current;
    const afterSnapshot = await fetchMaintenanceIssueSnapshot(companies);
    const newIssues = afterSnapshot.filter((entry) => {
      const key = `${entry.companyShortName}::${String(entry.issue?.id)}`;
      return !beforeIds.has(key);
    });

    const allPlants = latestGrid.plants || [];
    const allSubstations = latestGrid.substations || [];
    const allTransformers = latestGrid.transformers || [];
    const plantByBackendId = new Map(
      allPlants
        .filter((plant) => plant.backendPlantId)
        .map((plant) => [String(plant.backendPlantId), plant])
    );
    const substationByBackendId = new Map(
      allSubstations
        .filter((substation) => substation.backendSubstationId)
        .map((substation) => [String(substation.backendSubstationId), substation])
    );
    const transformerByBackendId = new Map(
      allTransformers
        .filter((transformer) => transformer.backendTransformerId)
        .map((transformer) => [String(transformer.backendTransformerId), transformer])
    );

    const impacts = newIssues.map((entry) => {
      const facilityId = String(entry.issue?.facility?.id || "");
      const plant = plantByBackendId.get(facilityId);
      const substation = substationByBackendId.get(facilityId);
      const transformer = transformerByBackendId.get(facilityId);

      let facilityType = "Facility";
      let facilityName = facilityId || "Unknown";
      let plantName = "Unknown";

      if (plant) {
        facilityType = "Plant";
        facilityName = plant.name;
        plantName = plant.name;
      } else if (substation) {
        facilityType = "Substation";
        facilityName = substation.name;
        const parentPlant = allPlants.find((p) => p.id === substation.sourcePlantId);
        plantName = parentPlant?.name || "Unknown";
      } else if (transformer) {
        facilityType = "Transformer";
        facilityName = transformer.name;
        const parentSubstation = allSubstations.find(
          (s) => s.id === transformer.sourceSubstationId
        );
        const parentPlant = allPlants.find(
          (p) => p.id === parentSubstation?.sourcePlantId
        );
        plantName = parentPlant?.name || "Unknown";
      }

      return {
        id: entry.issue?.id,
        companyShortName: entry.companyShortName,
        companyLongName: entry.companyLongName,
        facilityType,
        facilityName,
        plantName,
        severityLevel: entry.issue?.severityLevel || "UNKNOWN",
      };
    });

    setLastDamageRunImpacts(impacts);
    appendAudit(
      "operator",
      `Ran backend gopher damage simulation. New issues created: ${impacts.length}`
    );
  };

  const buildStartSimulationPayload = (currentConfig) => ({
    width: Number(currentConfig.width),
    height: Number(currentConfig.height),
    gopherDamageProximity: Number(currentConfig.gopherDamageProximity),
    lowMinRepairHours: Number(currentConfig.lowMinRepairHours),
    lowMaxRepairHours: Number(currentConfig.lowMaxRepairHours),
    mediumMinRepairHours: Number(currentConfig.mediumMinRepairHours),
    mediumMaxRepairHours: Number(currentConfig.mediumMaxRepairHours),
    highMinRepairHours: Number(currentConfig.highMinRepairHours),
    highMaxRepairHours: Number(currentConfig.highMaxRepairHours),
    crucialMinRepairHours: Number(currentConfig.crucialMinRepairHours),
    crucialMaxRepairHours: Number(currentConfig.crucialMaxRepairHours),
    lowMinMaterialCost: Number(currentConfig.lowMinMaterialCost),
    lowMaxMaterialCost: Number(currentConfig.lowMaxMaterialCost),
    mediumMinMaterialCost: Number(currentConfig.mediumMinMaterialCost),
    mediumMaxMaterialCost: Number(currentConfig.mediumMaxMaterialCost),
    highMinMaterialCost: Number(currentConfig.highMinMaterialCost),
    highMaxMaterialCost: Number(currentConfig.highMaxMaterialCost),
    crucialMinMaterialCost: Number(currentConfig.crucialMinMaterialCost),
    crucialMaxMaterialCost: Number(currentConfig.crucialMaxMaterialCost),
    maxPoplToSubDistance: Number(currentConfig.maxPoplToSubDistance),
    maxSubToTranDistance: Number(currentConfig.maxSubToTranDistance),
    maxTranToCustDistance: Number(currentConfig.maxTranToCustDistance),
    maxPowerplantConnections: Number(currentConfig.maxPowerplantConnections),
    maxSubstationConnections: Number(currentConfig.maxSubstationConnections),
    maxTransformerConnections: Number(currentConfig.maxTransformerConnections),
  });

  const callSimulationLifecycleApi = async (endpoint, actionLabel) => {
    const payload = buildStartSimulationPayload(config);
    const hasInvalidNumber = Object.values(payload).some(
      (value) => !Number.isFinite(value) || value <= 0
    );
    if (hasInvalidNumber) {
      throw new Error("All simulation config values must be positive numbers.");
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(errorText || `Request failed: ${response.status}`);
    }

    await syncGridDataFromBackend();
    appendAudit("admin", `${actionLabel} simulation with updated backend config`);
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
            gridData={gridData}
            setGridData={setGridData}
            syncGridDataFromBackend={syncGridDataFromBackend}
            startSimulation={() =>
              callSimulationLifecycleApi("/simulation/start", "Started")
            }
            restartSimulation={() =>
              callSimulationLifecycleApi("/simulation/restart", "Restarted")
            }
          />
        );
      case "gophers":
      case "maintenance":
        return (
          <GopherControl
            config={config}
            gophers={gophers}
            setGophers={setGophers}
            facilityHealth={[
              ...gridData.plants.map((p) => ({ ...p, type: "Plant" })),
              ...gridData.substations.map((s) => ({ ...s, type: "Substation" })),
              ...gridData.transformers.map((t) => ({ ...t, type: "Transformer" })),
            ]}
            gridData={gridData}
            appendAudit={appendAudit}
          />
        );
      case "audit":
        return <AuditLog logs={auditLogs} currentRole={currentRole} setCurrentRole={setCurrentRole} />;
      default:
        return (
          <Dashboard
            config={config}
            gophers={gophers}
            gridData={gridData}
            appendAudit={appendAudit}
            triggerDamageSimulation={triggerDamageSimulation}
            lastDamageRunImpacts={lastDamageRunImpacts}
          />
        );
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