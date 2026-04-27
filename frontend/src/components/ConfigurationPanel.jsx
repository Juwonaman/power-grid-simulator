import React, { useEffect, useMemo, useRef, useState } from "react";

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

const DEFAULT_PLANT_BUILD = {
  initialBuildingCost: 1_000_000,
  powerProductionCost: 0.12,
};

const DEFAULT_SUBSTATION_BUILD = {
  initialBuildingCost: 500_000,
  recurringMaintenanceCost: 0.1,
};

const DEFAULT_TRANSFORMER_BUILD = {
  initialBuildingCost: 250_000,
  recurringMaintenanceCost: 0.08,
};

/* Matches backend Grid default (100×100): valid indices 0..GRID_MAX_INDEX */
const GRID_MAX_INDEX = 99;

/* Mirror PowerGridConfig.java defaults */
const MAX_PLANT_TO_SUBSTATION_DIST = 100;
const MAX_SUBSTATION_TO_TRANSFORMER_DIST = 100;

const cellKey = (x, y) => `${x},${y}`;

const roundCoord = (v) => Math.round(Number(v) || 0);

const collectOccupiedCells = (g) => {
  const s = new Set();
  (g.plants || []).forEach((p) => s.add(cellKey(roundCoord(p.x), roundCoord(p.y))));
  (g.substations || []).forEach((p) =>
    s.add(cellKey(roundCoord(p.x), roundCoord(p.y)))
  );
  (g.transformers || []).forEach((p) =>
    s.add(cellKey(roundCoord(p.x), roundCoord(p.y)))
  );
  return s;
};

/**
 * Suggest a cell near (anchor+1) — first try plant/sub +1, then BFS in-bounds, unoccupied, within euclidean dist of distRef.
 */
const firstFreeNearAnchor = (
  anchorX,
  anchorY,
  distRefX,
  distRefY,
  maxDist,
  occupied
) => {
  const ax = roundCoord(anchorX);
  const ay = roundCoord(anchorY);
  const startX = Math.min(GRID_MAX_INDEX, Math.max(0, ax + 1));
  const startY = Math.min(GRID_MAX_INDEX, Math.max(0, ay + 1));
  const inBounds = (x, y) =>
    x >= 0 && y >= 0 && x <= GRID_MAX_INDEX && y <= GRID_MAX_INDEX;
  const test = (x, y) => {
    if (!inBounds(x, y) || occupied.has(cellKey(x, y))) {
      return false;
    }
    if (Math.hypot(x - distRefX, y - distRefY) > maxDist) {
      return false;
    }
    return true;
  };
  if (test(startX, startY)) {
    return [startX, startY];
  }
  const seen = new Set([cellKey(startX, startY)]);
  const q = [[startX, startY]];
  for (let i = 0; i < q.length; i += 1) {
    const [x, y] = q[i];
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const nx = x + dx;
      const ny = y + dy;
      const k = cellKey(nx, ny);
      if (seen.has(k) || !inBounds(nx, ny)) {
        continue;
      }
      seen.add(k);
      if (test(nx, ny)) {
        return [nx, ny];
      }
      q.push([nx, ny]);
    }
  }
  return null;
};

const isGridOccupiedErrorMessage = (text) => {
  const t = (text || "").toLowerCase();
  return t.includes("already exists") && t.includes("location");
};

function ConfigurationPanel({
  config,
  setConfig,
  defaultConfig,
  appendAudit,
  gridData,
  setGridData,
  syncGridDataFromBackend,
  startSimulation,
  restartSimulation,
}) {
  const [companyLongName, setCompanyLongName] = useState("");
  const [companyShortName, setCompanyShortName] = useState("");
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [plantName, setPlantName] = useState("");
  const [plantX, setPlantX] = useState("15");
  const [plantY, setPlantY] = useState("15");
  const [selectedPlantId, setSelectedPlantId] = useState("");
  const [substationName, setSubstationName] = useState("");
  const [substationX, setSubstationX] = useState("12");
  const [substationY, setSubstationY] = useState("12");
  const [selectedSubstationId, setSelectedSubstationId] = useState("");
  const [transformerName, setTransformerName] = useState("");
  const [transformerX, setTransformerX] = useState("10");
  const [transformerY, setTransformerY] = useState("10");
  const [selectedTransformerId, setSelectedTransformerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerType, setCustomerType] = useState("residential");
  const [employeeName, setEmployeeName] = useState("");
  const [employeeRate, setEmployeeRate] = useState("25");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [hireTargetCompanyId, setHireTargetCompanyId] = useState("");

  const lastPlantIdForSubstationSuggest = useRef(null);
  const lastSubstationIdForTransformerSuggest = useRef(null);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setConfig((prevConfig) => ({ ...prevConfig, [name]: value }));
  };

  const nextNumericId = (items) =>
    items.reduce((maxValue, item) => Math.max(maxValue, Number(item.id) || 0), 0) + 1;

  const parseGridCoordinate = (value, label) => {
    const n = Math.round(Number(String(value).trim()));
    if (!Number.isFinite(n) || Number.isNaN(n)) {
      return { ok: false, error: `${label} must be a valid number.` };
    }
    if (n < 0 || n > GRID_MAX_INDEX) {
      return {
        ok: false,
        error: `${label} must be 0–${GRID_MAX_INDEX} (same 100×100 grid as the server; gophers and damage range use this space).`,
      };
    }
    return { ok: true, value: n };
  };

  const companies = gridData.companies || [];
  const plants = gridData.plants || [];
  const substations = gridData.substations || [];
  const transformers = gridData.transformers || [];
  const customers = gridData.customers || [];
  const employees = gridData.employees || [];

  useEffect(() => {
    if (!companies.some((company) => String(company.id) === selectedCompanyId)) {
      setSelectedCompanyId(companies[0] ? String(companies[0].id) : "");
    }
  }, [companies, selectedCompanyId]);

  const companyPlants = useMemo(
    () => plants.filter((plant) => String(plant.companyId) === selectedCompanyId),
    [plants, selectedCompanyId]
  );

  useEffect(() => {
    if (!companyPlants.some((plant) => String(plant.id) === selectedPlantId)) {
      setSelectedPlantId(companyPlants[0] ? String(companyPlants[0].id) : "");
    }
  }, [companyPlants, selectedPlantId]);

  const plantSubstations = useMemo(
    () =>
      substations.filter(
        (substation) => String(substation.sourcePlantId) === selectedPlantId
      ),
    [substations, selectedPlantId]
  );

  useEffect(() => {
    if (
      !plantSubstations.some(
        (substation) => String(substation.id) === selectedSubstationId
      )
    ) {
      setSelectedSubstationId(
        plantSubstations[0] ? String(plantSubstations[0].id) : ""
      );
    }
  }, [plantSubstations, selectedSubstationId]);

  const substationTransformers = useMemo(
    () =>
      transformers.filter(
        (transformer) =>
          String(transformer.sourceSubstationId) === selectedSubstationId
      ),
    [transformers, selectedSubstationId]
  );

  useEffect(() => {
    if (
      !substationTransformers.some(
        (transformer) => String(transformer.id) === selectedTransformerId
      )
    ) {
      setSelectedTransformerId(
        substationTransformers[0] ? String(substationTransformers[0].id) : ""
      );
    }
  }, [substationTransformers, selectedTransformerId]);

  useEffect(() => {
    if (!employees.some((employee) => String(employee.id) === selectedEmployeeId)) {
      setSelectedEmployeeId(employees[0] ? String(employees[0].id) : "");
    }
  }, [employees, selectedEmployeeId]);

  useEffect(() => {
    if (!companies.length) {
      return;
    }
    const stillValid = companies.some(
      (company) => String(company.id) === hireTargetCompanyId
    );
    if (!stillValid) {
      setHireTargetCompanyId(
        companies.some((company) => String(company.id) === selectedCompanyId)
          ? selectedCompanyId
          : String(companies[0].id)
      );
    }
  }, [companies, selectedCompanyId, hireTargetCompanyId]);

  useEffect(() => {
    if (!selectedPlantId) {
      return;
    }
    if (lastPlantIdForSubstationSuggest.current === selectedPlantId) {
      return;
    }
    const plant = plants.find((p) => String(p.id) === selectedPlantId);
    if (!plant) {
      return;
    }
    lastPlantIdForSubstationSuggest.current = selectedPlantId;
    const occ = collectOccupiedCells(gridData);
    const px = roundCoord(plant.x);
    const py = roundCoord(plant.y);
    const near = firstFreeNearAnchor(
      px,
      py,
      px,
      py,
      MAX_PLANT_TO_SUBSTATION_DIST,
      occ
    );
    const [sx, sy] = near || [
      Math.min(GRID_MAX_INDEX, Math.max(0, px + 1)),
      Math.min(GRID_MAX_INDEX, Math.max(0, py + 1)),
    ];
    setSubstationX(String(sx));
    setSubstationY(String(sy));
  }, [selectedPlantId, plants, gridData]);

  useEffect(() => {
    if (!selectedSubstationId) {
      return;
    }
    if (lastSubstationIdForTransformerSuggest.current === selectedSubstationId) {
      return;
    }
    const sub = substations.find((s) => String(s.id) === selectedSubstationId);
    if (!sub) {
      return;
    }
    lastSubstationIdForTransformerSuggest.current = selectedSubstationId;
    const occ = collectOccupiedCells(gridData);
    const sx0 = roundCoord(sub.x);
    const sy0 = roundCoord(sub.y);
    const nearT = firstFreeNearAnchor(
      sx0,
      sy0,
      sx0,
      sy0,
      MAX_SUBSTATION_TO_TRANSFORMER_DIST,
      occ
    );
    const [tx, ty] = nearT || [
      Math.min(GRID_MAX_INDEX, Math.max(0, sx0 + 1)),
      Math.min(GRID_MAX_INDEX, Math.max(0, sy0 + 1)),
    ];
    setTransformerX(String(tx));
    setTransformerY(String(ty));
  }, [selectedSubstationId, substations, gridData]);

  const createCompany = async () => {
    if (!companyLongName.trim() || !companyShortName.trim()) {
      alert("Enter both longName and shortName.");
      return;
    }

    const shortNameExists = companies.some(
      (company) => company.shortName.toUpperCase() === companyShortName.trim().toUpperCase()
    );
    if (shortNameExists) {
      alert("shortName already exists. Use a unique value like C3 or GA_POWER.");
      return;
    }

    if (!syncGridDataFromBackend) {
      return;
    }

    const payload = {
      longName: companyLongName.trim(),
      shortName: companyShortName.trim(),
      commercialRate: Number(config.commercialRate),
      residentialRate: Number(config.residentialRate),
    };

    try {
      const response = await fetch(`${API_URL}/power-companies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Request failed: ${response.status}`);
      }

      const createdShort = companyShortName.trim();
      const { companies: synced } = await syncGridDataFromBackend();
      const newRow = synced.find(
        (c) => c.shortName.toLowerCase() === createdShort.toLowerCase()
      );
      if (newRow) {
        setSelectedCompanyId(String(newRow.id));
      }
      appendAudit("admin", `Created company ${createdShort} (backend)`);
      setCompanyLongName("");
      setCompanyShortName("");
    } catch (error) {
      alert(
        `Could not create company in backend. Is the server running on port 8080?\n\n${error.message}`
      );
    }
  };

  const createPlant = async () => {
    if (!selectedCompanyId) {
      alert("Select a company first.");
      return;
    }
    if (!plantName.trim()) {
      alert("Enter a plant name.");
      return;
    }
    if (!syncGridDataFromBackend) {
      return;
    }

    const company = companies.find(
      (c) => String(c.id) === selectedCompanyId
    );
    if (!company?.shortName) {
      alert("No company found for the current selection. Sync from backend first.");
      return;
    }

    const xR = parseGridCoordinate(plantX, "Plant X");
    const yR = parseGridCoordinate(plantY, "Plant Y");
    if (!xR.ok) {
      alert(xR.error);
      return;
    }
    if (!yR.ok) {
      alert(yR.error);
      return;
    }
    const payload = {
      initialBuildingCost: DEFAULT_PLANT_BUILD.initialBuildingCost,
      xCoordinate: xR.value,
      yCoordinate: yR.value,
      powerProductionCost: DEFAULT_PLANT_BUILD.powerProductionCost,
    };

    try {
      const response = await fetch(
        `${API_URL}/power-companies/${encodeURIComponent(
          company.shortName
        )}/power-plants`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Request failed: ${response.status}`);
      }

      const responseText = await response.text();
      let created = null;
      if (responseText) {
        try {
          created = JSON.parse(responseText);
        } catch {
          /* invalid JSON from server; still try to sync from GET */
        }
      }
      const backendPlantId = created?.id ?? null;

      const { plants: synced } = await syncGridDataFromBackend();
      const matchId = backendPlantId;
      const withName = matchId
        ? synced.map((p) =>
            p.backendPlantId === matchId
              ? { ...p, name: plantName.trim() }
              : p
          )
        : (() => {
            const companyNumericId = Number(selectedCompanyId);
            const mine = synced.filter((p) => p.companyId === companyNumericId);
            const latest = mine[mine.length - 1];
            if (!latest) return synced;
            return synced.map((p) =>
              p.id === latest.id ? { ...p, name: plantName.trim() } : p
            );
          })();
      setGridData((prev) => ({ ...prev, plants: withName }));

      const row = matchId
        ? withName.find((p) => p.backendPlantId === matchId)
        : withName.find((p) => p.name === plantName.trim());
      if (row) {
        setSelectedPlantId(String(row.id));
      }
      appendAudit("admin", `Created power plant for ${company.shortName} (backend)`);
      setPlantName("");
    } catch (error) {
      alert(
        `Could not create power plant in backend. Is the server running?\n\n${error.message}`
      );
    }
  };

  const createSubstation = async () => {
    if (!selectedPlantId) {
      alert("Select a plant first.");
      return;
    }
    if (!substationName.trim()) {
      alert("Enter a substation name.");
      return;
    }
    if (!syncGridDataFromBackend) {
      return;
    }

    const company = companies.find(
      (c) => String(c.id) === selectedCompanyId
    );
    const plant = plants.find(
      (entry) => String(entry.id) === selectedPlantId
    );
    if (!company?.shortName || !plant?.backendPlantId) {
      alert(
        "Select a company and plant that exist on the backend (synced from the server) before creating a substation."
      );
      return;
    }

    const xR = parseGridCoordinate(substationX, "Substation X");
    const yR = parseGridCoordinate(substationY, "Substation Y");
    if (!xR.ok) {
      alert(xR.error);
      return;
    }
    if (!yR.ok) {
      alert(yR.error);
      return;
    }
    const plantAnchorX = roundCoord(plant.x);
    const plantAnchorY = roundCoord(plant.y);
    const triedCells = new Set();
    let x = xR.value;
    let y = yR.value;
    const MAX_GRID_RETRIES = 80;
    let created = null;

    try {
      for (let attempt = 0; attempt < MAX_GRID_RETRIES; attempt += 1) {
        const payload = {
          initialBuildingCost: DEFAULT_SUBSTATION_BUILD.initialBuildingCost,
          xCoordinate: x,
          yCoordinate: y,
          recurringMaintenanceCost: DEFAULT_SUBSTATION_BUILD.recurringMaintenanceCost,
        };

        const response = await fetch(
          `${API_URL}/power-companies/${encodeURIComponent(
            company.shortName
          )}/power-plants/${encodeURIComponent(
            plant.backendPlantId
          )}/substations`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );

        if (response.ok) {
          const bodyText = await response.text();
          if (bodyText) {
            try {
              created = JSON.parse(bodyText);
            } catch {
              /* invalid JSON; still sync from GET */
            }
          }
          break;
        }

        const text = await response.text();
        if (!isGridOccupiedErrorMessage(text) || attempt === MAX_GRID_RETRIES - 1) {
          throw new Error(text || `Request failed: ${response.status}`);
        }
        triedCells.add(cellKey(x, y));
        const synced = await syncGridDataFromBackend();
        const occ = collectOccupiedCells({
          plants: synced.plants,
          substations: synced.substations,
          transformers: synced.transformers,
        });
        triedCells.forEach((k) => occ.add(k));
        const nxt = firstFreeNearAnchor(
          plantAnchorX,
          plantAnchorY,
          plantAnchorX,
          plantAnchorY,
          MAX_PLANT_TO_SUBSTATION_DIST,
          occ
        );
        if (!nxt) {
          throw new Error(
            text || "No free grid cell found near the plant (within server distance limit)."
          );
        }
        x = nxt[0];
        y = nxt[1];
        setSubstationX(String(x));
        setSubstationY(String(y));
        appendAudit(
          "admin",
          `Substation build: cell was occupied; trying (${x}, ${y}) instead.`
        );
      }

      const backendSubId = created?.id ?? null;

      const { substations: synced } = await syncGridDataFromBackend();
      const withName = backendSubId
        ? synced.map((s) =>
            s.backendSubstationId === backendSubId
              ? { ...s, name: substationName.trim() }
              : s
          )
        : (() => {
            const forPlant = synced.filter(
              (s) => s.sourcePlantId === Number(selectedPlantId)
            );
            const latest = forPlant[forPlant.length - 1];
            if (!latest) {
              return synced;
            }
            return synced.map((s) =>
              s.id === latest.id
                ? { ...s, name: substationName.trim() }
                : s
            );
          })();

      setGridData((prev) => ({ ...prev, substations: withName }));

      const row = backendSubId
        ? withName.find((s) => s.backendSubstationId === backendSubId)
        : withName.find(
            (s) =>
              s.name === substationName.trim() &&
              s.sourcePlantId === Number(selectedPlantId)
          );
      if (row) {
        setSelectedSubstationId(String(row.id));
      }
      appendAudit(
        "admin",
        `Created substation for plant ${plant.name || plant.backendPlantId} (backend)`
      );
      setSubstationName("");
    } catch (error) {
      alert(
        `Could not create substation in backend. Is the server running?\n\n${error.message}`
      );
    }
  };

  const createTransformer = async () => {
    if (!selectedSubstationId) {
      alert("Select a substation first.");
      return;
    }
    if (!transformerName.trim()) {
      alert("Enter a transformer name.");
      return;
    }
    if (!syncGridDataFromBackend) {
      return;
    }

    const company = companies.find(
      (c) => String(c.id) === selectedCompanyId
    );
    const substation = substations.find(
      (entry) => String(entry.id) === selectedSubstationId
    );
    const plant = plants.find((p) => p.id === substation?.sourcePlantId);
    if (
      !company?.shortName ||
      !plant?.backendPlantId ||
      !substation?.backendSubstationId
    ) {
      alert(
        "Select a company, plant, and substation that exist on the backend (synced from the server) before creating a transformer."
      );
      return;
    }

    const xR = parseGridCoordinate(transformerX, "Transformer X");
    const yR = parseGridCoordinate(transformerY, "Transformer Y");
    if (!xR.ok) {
      alert(xR.error);
      return;
    }
    if (!yR.ok) {
      alert(yR.error);
      return;
    }
    const subAnchorX = roundCoord(substation.x);
    const subAnchorY = roundCoord(substation.y);
    const triedTf = new Set();
    let tx = xR.value;
    let ty = yR.value;
    const MAX_TF_GRID_RETRIES = 80;
    let createdTf = null;

    try {
      for (let attempt = 0; attempt < MAX_TF_GRID_RETRIES; attempt += 1) {
        const payload = {
          initialBuildingCost: DEFAULT_TRANSFORMER_BUILD.initialBuildingCost,
          xCoordinate: tx,
          yCoordinate: ty,
          recurringMaintenanceCost:
            DEFAULT_TRANSFORMER_BUILD.recurringMaintenanceCost,
        };

        const response = await fetch(
          `${API_URL}/power-companies/${encodeURIComponent(
            company.shortName
          )}/power-plants/${encodeURIComponent(
            plant.backendPlantId
          )}/substations/${encodeURIComponent(
            substation.backendSubstationId
          )}/transformers`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );

        if (response.ok) {
          const responseText = await response.text();
          if (responseText) {
            try {
              createdTf = JSON.parse(responseText);
            } catch {
              /* invalid JSON; still sync from GET */
            }
          }
          break;
        }

        const text = await response.text();
        if (!isGridOccupiedErrorMessage(text) || attempt === MAX_TF_GRID_RETRIES - 1) {
          throw new Error(text || `Request failed: ${response.status}`);
        }
        triedTf.add(cellKey(tx, ty));
        const syncedPack = await syncGridDataFromBackend();
        const occT = collectOccupiedCells({
          plants: syncedPack.plants,
          substations: syncedPack.substations,
          transformers: syncedPack.transformers,
        });
        triedTf.forEach((k) => occT.add(k));
        const nxtT = firstFreeNearAnchor(
          subAnchorX,
          subAnchorY,
          subAnchorX,
          subAnchorY,
          MAX_SUBSTATION_TO_TRANSFORMER_DIST,
          occT
        );
        if (!nxtT) {
          throw new Error(
            text || "No free grid cell found near the substation (within server distance limit)."
          );
        }
        tx = nxtT[0];
        ty = nxtT[1];
        setTransformerX(String(tx));
        setTransformerY(String(ty));
        appendAudit(
          "admin",
          `Transformer build: cell was occupied; trying (${tx}, ${ty}) instead.`
        );
      }

      const backendTfId = createdTf?.id ?? null;

      const { transformers: synced } = await syncGridDataFromBackend();
      const withName = backendTfId
        ? synced.map((t) =>
            t.backendTransformerId === backendTfId
              ? { ...t, name: transformerName.trim() }
              : t
          )
        : (() => {
            const forSub = synced.filter(
              (t) => t.sourceSubstationId === Number(selectedSubstationId)
            );
            const latest = forSub[forSub.length - 1];
            if (!latest) {
              return synced;
            }
            return synced.map((t) =>
              t.id === latest.id
                ? { ...t, name: transformerName.trim() }
                : t
            );
          })();

      setGridData((prev) => ({ ...prev, transformers: withName }));

      const row = backendTfId
        ? withName.find((t) => t.backendTransformerId === backendTfId)
        : withName.find(
            (t) =>
              t.name === transformerName.trim() &&
              t.sourceSubstationId === Number(selectedSubstationId)
          );
      if (row) {
        setSelectedTransformerId(String(row.id));
      }
      appendAudit(
        "admin",
        `Created transformer for substation ${substation.name || substation.backendSubstationId} (backend)`
      );
      setTransformerName("");
    } catch (error) {
      alert(
        `Could not create transformer in backend. Is the server running?\n\n${error.message}`
      );
    }
  };

  const createCustomer = async () => {
    if (!selectedTransformerId) {
      alert("Select a transformer first.");
      return;
    }
    if (!customerName.trim()) {
      alert("Enter a customer name.");
      return;
    }
    if (!syncGridDataFromBackend) {
      return;
    }

    const company = companies.find(
      (c) => String(c.id) === selectedCompanyId
    );
    const substation = substations.find(
      (s) => String(s.id) === selectedSubstationId
    );
    const plant = plants.find(
      (p) => String(p.id) === selectedPlantId
    );
    const transformer = transformers.find(
      (t) => String(t.id) === selectedTransformerId
    );
    if (
      !company?.shortName ||
      !plant?.backendPlantId ||
      !substation?.backendSubstationId ||
      !transformer?.backendTransformerId
    ) {
      alert(
        "Select a full company → plant → substation → transformer path synced from the backend before creating a customer."
      );
      return;
    }

    const xCoordinate =
      Math.round(transformer.x ?? 0) + (Math.floor(Math.random() * 3) + 1);
    const yCoordinate =
      Math.round(transformer.y ?? 0) + (Math.floor(Math.random() * 3) + 1);
    const powerUsagePerDay = customerType === "residential" ? 800 : 2500;
    const commercialResident = customerType === "commercial";
    const payload = {
      name: customerName.trim(),
      xCoordinate,
      yCoordinate,
      commercialResident,
      powerUsagePerDay,
    };

    try {
      const response = await fetch(
        `${API_URL}/power-companies/${encodeURIComponent(
          company.shortName
        )}/power-plants/${encodeURIComponent(
          plant.backendPlantId
        )}/substations/${encodeURIComponent(
          substation.backendSubstationId
        )}/transformers/${encodeURIComponent(
          transformer.backendTransformerId
        )}/customers`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Request failed: ${response.status}`);
      }

      const responseText = await response.text();
      let created = null;
      if (responseText) {
        try {
          created = JSON.parse(responseText);
        } catch {
          /* invalid JSON; still sync from GET */
        }
      }
      const backendAccId = created?.accountId ?? null;

      const { customers: synced } = await syncGridDataFromBackend();
      const withTweaks = backendAccId
        ? synced.map((cu) =>
            cu.backendAccountId === backendAccId
              ? {
                  ...cu,
                  name: customerName.trim(),
                  type: customerType,
                }
              : cu
          )
        : (() => {
            const forTf = synced.filter(
              (cu) => cu.transformerId === Number(selectedTransformerId)
            );
            const latest = forTf[forTf.length - 1];
            if (!latest) {
              return synced;
            }
            return synced.map((cu) =>
              cu.id === latest.id
                ? {
                    ...cu,
                    name: customerName.trim(),
                    type: customerType,
                  }
                : cu
            );
          })();

      setGridData((prev) => ({ ...prev, customers: withTweaks }));
      appendAudit("admin", `Created customer ${customerName.trim()} (backend)`);
      setCustomerName("");
    } catch (error) {
      alert(
        `Could not create customer in backend. Is the server running?\n\n${error.message}`
      );
    }
  };

  const createEmployee = async () => {
    if (!employeeName.trim()) {
      alert("Enter an employee name.");
      return;
    }
    const hourlyRate = Number(employeeRate);
    if (Number.isNaN(hourlyRate) || hourlyRate <= 0) {
      alert("Enter a valid hourly rate.");
      return;
    }
    if (!syncGridDataFromBackend) {
      return;
    }

    const payload = { name: employeeName.trim(), hourlyRate };

    try {
      const response = await fetch(`${API_URL}/employees`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Request failed: ${response.status}`);
      }

      const responseText = await response.text();
      let data = null;
      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          /* sync will refresh */
        }
      }

      await syncGridDataFromBackend();
      if (data?.id) {
        setSelectedEmployeeId(String(data.id));
      }
      appendAudit("admin", `Created employee ${employeeName.trim()} (backend)`);
      setEmployeeName("");
    } catch (error) {
      alert(
        `Could not create employee in backend. Is the server running?\n\n${error.message}`
      );
    }
  };

  const hireEmployeeToCompany = async () => {
    if (!hireTargetCompanyId) {
      alert("Choose a company to assign the employee to.");
      return;
    }
    if (!selectedEmployeeId) {
      alert("Select an employee first.");
      return;
    }
    if (!syncGridDataFromBackend) {
      return;
    }

    const selectedCompany = companies.find(
      (company) => String(company.id) === hireTargetCompanyId
    );
    const employee = employees.find(
      (entry) => String(entry.id) === selectedEmployeeId
    );
    if (!selectedCompany?.shortName || !employee?.id) {
      alert("Could not resolve company or employee. Sync from backend and try again.");
      return;
    }

    const hiringDate = new Date().toISOString().slice(0, 10);

    try {
      const url = `${API_URL}/power-companies/${encodeURIComponent(
        selectedCompany.shortName
      )}/employees/${encodeURIComponent(
        String(employee.id)
      )}/hire?hiringDate=${encodeURIComponent(hiringDate)}`;

      const response = await fetch(url, { method: "POST" });
      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || `Request failed: ${response.status}`);
      }

      await syncGridDataFromBackend();
      appendAudit(
        "admin",
        `Hired ${employee.name} to ${selectedCompany.shortName} (backend)`
      );
    } catch (error) {
      alert(
        `Could not hire employee in backend.\n\n${error.message}`
      );
    }
  };

  const handleSubmit = () => {
    const normalizedConfig = {
      width: Number(config.width),
      height: Number(config.height),
      maxDamageRange: Number(config.maxDamageRange),
      gopherDamageLikelihood: Number(config.gopherDamageLikelihood),
      gopherDamageProximity: Number(config.gopherDamageProximity),
      maxPlantConnections: Number(
        config.maxPowerplantConnections ?? config.maxPlantConnections
      ),
      maxPowerplantConnections: Number(
        config.maxPowerplantConnections ?? config.maxPlantConnections
      ),
      maxSubstationConnections: Number(config.maxSubstationConnections),
      maxTransformerConnections: Number(config.maxTransformerConnections),
      maxDistance: Number(config.maxDistance),
      maxPoplToSubDistance: Number(config.maxPoplToSubDistance),
      maxSubToTranDistance: Number(config.maxSubToTranDistance),
      maxTranToCustDistance: Number(config.maxTranToCustDistance),
      lowMinRepairHours: Number(config.lowMinRepairHours),
      lowMaxRepairHours: Number(config.lowMaxRepairHours),
      mediumMinRepairHours: Number(config.mediumMinRepairHours),
      mediumMaxRepairHours: Number(config.mediumMaxRepairHours),
      highMinRepairHours: Number(config.highMinRepairHours),
      highMaxRepairHours: Number(config.highMaxRepairHours),
      crucialMinRepairHours: Number(config.crucialMinRepairHours),
      crucialMaxRepairHours: Number(config.crucialMaxRepairHours),
      lowMinMaterialCost: Number(config.lowMinMaterialCost),
      lowMaxMaterialCost: Number(config.lowMaxMaterialCost),
      mediumMinMaterialCost: Number(config.mediumMinMaterialCost),
      mediumMaxMaterialCost: Number(config.mediumMaxMaterialCost),
      highMinMaterialCost: Number(config.highMinMaterialCost),
      highMaxMaterialCost: Number(config.highMaxMaterialCost),
      crucialMinMaterialCost: Number(config.crucialMinMaterialCost),
      crucialMaxMaterialCost: Number(config.crucialMaxMaterialCost),
      residentialRate: Number(config.residentialRate),
      commercialRate: Number(config.commercialRate),
    };

    const hasInvalidInput = Object.values(normalizedConfig).some(
      (value) => Number.isNaN(value) || value < 0
    );

    if (
      hasInvalidInput ||
      Object.values(normalizedConfig).some((value) => value <= 0)
    ) {
      alert("Configuration values must be valid positive numbers.");
      return;
    }

    setConfig((previous) => ({ ...previous, ...normalizedConfig }));
    localStorage.setItem("grid-config", JSON.stringify(normalizedConfig));
    appendAudit("admin", "Updated system configuration");
    alert("Configuration saved.");
  };

  const loadSavedConfig = () => {
    const persisted = localStorage.getItem("grid-config");

    if (!persisted) {
      alert("No saved config found.");
      return;
    }

    setConfig({ ...defaultConfig, ...JSON.parse(persisted) });
    appendAudit("admin", "Loaded saved configuration");
  };

  const resetToDefaults = () => {
    setConfig(defaultConfig);
    appendAudit("admin", "Reset configuration to defaults");
  };

  return (
    <div>
      <h1>Configuration</h1>

      <div className="config-layout">
        {/* LEFT COLUMN - Non-Company Settings */}
        <div className="config-column">
          {/* Damage / Gopher Settings */}
          <div className="config-section">
            <h2>Damage / Gopher Settings</h2>
            <div className="form-grid">
              <label htmlFor="width">Grid Width: {config.width}</label>
              <input
                id="width"
                name="width"
                type="number"
                min="1"
                value={config.width}
                onChange={handleChange}
              />

              <label htmlFor="height">Grid Height: {config.height}</label>
              <input
                id="height"
                name="height"
                type="number"
                min="1"
                value={config.height}
                onChange={handleChange}
              />

              <label htmlFor="maxDamageRange">Max Damage Range: {config.maxDamageRange}</label>
              <input
                id="maxDamageRange"
                name="maxDamageRange"
                type="number"
                value={config.maxDamageRange}
                onChange={handleChange}
              />

<label htmlFor="gopherDamageLikelihood">
  Gopher Damage Likelihood: {Number(config.gopherDamageLikelihood || 0).toFixed(2)}
</label>
              <input
                id="gopherDamageLikelihood"
                name="gopherDamageLikelihood"
                type="number"
                step="0.01"
                min="0"
                max="1"
                value={config.gopherDamageLikelihood}
                onChange={handleChange}
              />

              <label htmlFor="gopherDamageProximity">
                Gopher Damage Proximity: {config.gopherDamageProximity}
              </label>
              <input
                id="gopherDamageProximity"
                name="gopherDamageProximity"
                type="number"
                min="1"
                value={config.gopherDamageProximity}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* Connection Limits */}
          <div className="config-section">
            <h2>Connection Limits</h2>
            <div className="form-grid">
              <label htmlFor="maxPowerplantConnections">
                Max PowerPlant Connections:{" "}
                {config.maxPowerplantConnections ?? config.maxPlantConnections}
              </label>
              <input
                id="maxPowerplantConnections"
                name="maxPowerplantConnections"
                type="number"
                value={config.maxPowerplantConnections ?? config.maxPlantConnections}
                onChange={handleChange}
              />

              <label htmlFor="maxSubstationConnections">Max Substation Connections: {config.maxSubstationConnections}</label>
              <input
                id="maxSubstationConnections"
                name="maxSubstationConnections"
                type="number"
                value={config.maxSubstationConnections}
                onChange={handleChange}
              />

              <label htmlFor="maxTransformerConnections">Max Transformer Connections: {config.maxTransformerConnections}</label>
              <input
                id="maxTransformerConnections"
                name="maxTransformerConnections"
                type="number"
                value={config.maxTransformerConnections}
                onChange={handleChange}
              />

              <label htmlFor="maxDistance">Max Distance: {config.maxDistance}</label>
              <input
                id="maxDistance"
                name="maxDistance"
                type="number"
                value={config.maxDistance}
                onChange={handleChange}
              />

              <label htmlFor="maxPoplToSubDistance">
                Max Plant-to-Substation Distance: {config.maxPoplToSubDistance}
              </label>
              <input
                id="maxPoplToSubDistance"
                name="maxPoplToSubDistance"
                type="number"
                min="1"
                value={config.maxPoplToSubDistance}
                onChange={handleChange}
              />

              <label htmlFor="maxSubToTranDistance">
                Max Substation-to-Transformer Distance: {config.maxSubToTranDistance}
              </label>
              <input
                id="maxSubToTranDistance"
                name="maxSubToTranDistance"
                type="number"
                min="1"
                value={config.maxSubToTranDistance}
                onChange={handleChange}
              />

              <label htmlFor="maxTranToCustDistance">
                Max Transformer-to-Customer Distance: {config.maxTranToCustDistance}
              </label>
              <input
                id="maxTranToCustDistance"
                name="maxTranToCustDistance"
                type="number"
                min="1"
                value={config.maxTranToCustDistance}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="config-section">
            <h2>Repair Hour Ranges</h2>
            <div className="form-grid">
              <label htmlFor="lowMinRepairHours">Low Min Repair Hours: {config.lowMinRepairHours}</label>
              <input id="lowMinRepairHours" name="lowMinRepairHours" type="number" min="1" value={config.lowMinRepairHours} onChange={handleChange} />
              <label htmlFor="lowMaxRepairHours">Low Max Repair Hours: {config.lowMaxRepairHours}</label>
              <input id="lowMaxRepairHours" name="lowMaxRepairHours" type="number" min="1" value={config.lowMaxRepairHours} onChange={handleChange} />
              <label htmlFor="mediumMinRepairHours">Medium Min Repair Hours: {config.mediumMinRepairHours}</label>
              <input id="mediumMinRepairHours" name="mediumMinRepairHours" type="number" min="1" value={config.mediumMinRepairHours} onChange={handleChange} />
              <label htmlFor="mediumMaxRepairHours">Medium Max Repair Hours: {config.mediumMaxRepairHours}</label>
              <input id="mediumMaxRepairHours" name="mediumMaxRepairHours" type="number" min="1" value={config.mediumMaxRepairHours} onChange={handleChange} />
              <label htmlFor="highMinRepairHours">High Min Repair Hours: {config.highMinRepairHours}</label>
              <input id="highMinRepairHours" name="highMinRepairHours" type="number" min="1" value={config.highMinRepairHours} onChange={handleChange} />
              <label htmlFor="highMaxRepairHours">High Max Repair Hours: {config.highMaxRepairHours}</label>
              <input id="highMaxRepairHours" name="highMaxRepairHours" type="number" min="1" value={config.highMaxRepairHours} onChange={handleChange} />
              <label htmlFor="crucialMinRepairHours">Crucial Min Repair Hours: {config.crucialMinRepairHours}</label>
              <input id="crucialMinRepairHours" name="crucialMinRepairHours" type="number" min="1" value={config.crucialMinRepairHours} onChange={handleChange} />
              <label htmlFor="crucialMaxRepairHours">Crucial Max Repair Hours: {config.crucialMaxRepairHours}</label>
              <input id="crucialMaxRepairHours" name="crucialMaxRepairHours" type="number" min="1" value={config.crucialMaxRepairHours} onChange={handleChange} />
            </div>
          </div>

          <div className="config-section">
            <h2>Material Cost Ranges</h2>
            <div className="form-grid">
              <label htmlFor="lowMinMaterialCost">Low Min Material Cost: {config.lowMinMaterialCost}</label>
              <input id="lowMinMaterialCost" name="lowMinMaterialCost" type="number" min="1" value={config.lowMinMaterialCost} onChange={handleChange} />
              <label htmlFor="lowMaxMaterialCost">Low Max Material Cost: {config.lowMaxMaterialCost}</label>
              <input id="lowMaxMaterialCost" name="lowMaxMaterialCost" type="number" min="1" value={config.lowMaxMaterialCost} onChange={handleChange} />
              <label htmlFor="mediumMinMaterialCost">Medium Min Material Cost: {config.mediumMinMaterialCost}</label>
              <input id="mediumMinMaterialCost" name="mediumMinMaterialCost" type="number" min="1" value={config.mediumMinMaterialCost} onChange={handleChange} />
              <label htmlFor="mediumMaxMaterialCost">Medium Max Material Cost: {config.mediumMaxMaterialCost}</label>
              <input id="mediumMaxMaterialCost" name="mediumMaxMaterialCost" type="number" min="1" value={config.mediumMaxMaterialCost} onChange={handleChange} />
              <label htmlFor="highMinMaterialCost">High Min Material Cost: {config.highMinMaterialCost}</label>
              <input id="highMinMaterialCost" name="highMinMaterialCost" type="number" min="1" value={config.highMinMaterialCost} onChange={handleChange} />
              <label htmlFor="highMaxMaterialCost">High Max Material Cost: {config.highMaxMaterialCost}</label>
              <input id="highMaxMaterialCost" name="highMaxMaterialCost" type="number" min="1" value={config.highMaxMaterialCost} onChange={handleChange} />
              <label htmlFor="crucialMinMaterialCost">Crucial Min Material Cost: {config.crucialMinMaterialCost}</label>
              <input id="crucialMinMaterialCost" name="crucialMinMaterialCost" type="number" min="1" value={config.crucialMinMaterialCost} onChange={handleChange} />
              <label htmlFor="crucialMaxMaterialCost">Crucial Max Material Cost: {config.crucialMaxMaterialCost}</label>
              <input id="crucialMaxMaterialCost" name="crucialMaxMaterialCost" type="number" min="1" value={config.crucialMaxMaterialCost} onChange={handleChange} />
            </div>
          </div>

          <div className="button-row">
            <button onClick={handleSubmit}>Save Config</button>
            <button onClick={loadSavedConfig}>Load Saved Config</button>
            <button onClick={resetToDefaults}>Reset Defaults</button>
            <button
              onClick={async () => {
                try {
                  await startSimulation?.();
                  alert("Simulation started.");
                } catch (error) {
                  alert(`Could not start simulation.\n\n${error.message}`);
                }
              }}
            >
              Start Simulation
            </button>
            <button
              onClick={async () => {
                try {
                  await restartSimulation?.();
                  alert("Simulation restarted.");
                } catch (error) {
                  alert(`Could not restart simulation.\n\n${error.message}`);
                }
              }}
            >
              Restart Simulation
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN - Company Settings */}
        <div className="config-column">
          {/* Company Setup */}
          <div className="config-section">
            <h2>Company Setup</h2>
            <div className="form-grid">
              <label htmlFor="companyLongName">1) Create Company (longName)</label>
              <input
                id="companyLongName"
                type="text"
                value={companyLongName}
                onChange={(event) => setCompanyLongName(event.target.value)}
                placeholder="Company 1 Long Name"
              />
              <label htmlFor="companyShortName">shortName (C1, C2, GA_POWER)</label>
              <input
                id="companyShortName"
                type="text"
                value={companyShortName}
                onChange={(event) => setCompanyShortName(event.target.value)}
                placeholder="C1"
              />
              <label htmlFor="residentialRate">Residential Rate: {config.residentialRate}</label>
              <input
                id="residentialRate"
                name="residentialRate"
                type="number"
                step="0.01"
                value={config.residentialRate}
                onChange={handleChange}
              />
              <label htmlFor="commercialRate">Commercial Rate: {config.commercialRate}</label>
              <input
                id="commercialRate"
                name="commercialRate"
                type="number"
                step="0.01"
                value={config.commercialRate}
                onChange={handleChange}
              />
              <button type="button" onClick={createCompany}>
                Create Company
              </button>

              <label htmlFor="companySelect">2) Select Company</label>
              <select
                id="companySelect"
                value={selectedCompanyId}
                onChange={(event) => setSelectedCompanyId(event.target.value)}
              >
                {companies.length === 0 ? (
                  <option value="">No companies</option>
                ) : (
                  companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.shortName} - {company.longName}
                    </option>
                  ))
                )}
              </select>

              <label htmlFor="plantName">3) Create Plant under selected company</label>
              <input
                id="plantName"
                type="text"
                value={plantName}
                onChange={(event) => setPlantName(event.target.value)}
                placeholder="Plant Alpha"
              />
              <label htmlFor="plantX">Plant X (0–{GRID_MAX_INDEX}, same as gophers / damage sim)</label>
              <input
                id="plantX"
                type="number"
                min={0}
                max={GRID_MAX_INDEX}
                value={plantX}
                onChange={(event) => setPlantX(event.target.value)}
              />
              <label htmlFor="plantY">Plant Y (0–{GRID_MAX_INDEX})</label>
              <input
                id="plantY"
                type="number"
                min={0}
                max={GRID_MAX_INDEX}
                value={plantY}
                onChange={(event) => setPlantY(event.target.value)}
              />
              <button type="button" onClick={createPlant}>
                Create Plant
              </button>

              <label htmlFor="plantSelect">4) Select Plant</label>
              <select
                id="plantSelect"
                value={selectedPlantId}
                onChange={(event) => setSelectedPlantId(event.target.value)}
              >
                {companyPlants.length === 0 ? (
                  <option value="">No plants</option>
                ) : (
                  companyPlants.map((plant) => (
                    <option key={plant.id} value={plant.id}>
                      {plant.name}
                    </option>
                  ))
                )}
              </select>

              <label htmlFor="substationName">
                5) Create Substation under selected plant
              </label>
              <input
                id="substationName"
                type="text"
                value={substationName}
                onChange={(event) => setSubstationName(event.target.value)}
                placeholder="Substation A"
              />
              <label htmlFor="substationX">Substation X (0–{GRID_MAX_INDEX})</label>
              <input
                id="substationX"
                type="number"
                min={0}
                max={GRID_MAX_INDEX}
                value={substationX}
                onChange={(event) => setSubstationX(event.target.value)}
              />
              <label htmlFor="substationY">Substation Y (0–{GRID_MAX_INDEX})</label>
              <input
                id="substationY"
                type="number"
                min={0}
                max={GRID_MAX_INDEX}
                value={substationY}
                onChange={(event) => setSubstationY(event.target.value)}
              />
              <button type="button" onClick={createSubstation}>
                Create Substation
              </button>

              <label htmlFor="substationSelect">6) Select Substation</label>
              <select
                id="substationSelect"
                value={selectedSubstationId}
                onChange={(event) => setSelectedSubstationId(event.target.value)}
              >
                {plantSubstations.length === 0 ? (
                  <option value="">No substations</option>
                ) : (
                  plantSubstations.map((substation) => (
                    <option key={substation.id} value={substation.id}>
                      {substation.name}
                    </option>
                  ))
                )}
              </select>

              <label htmlFor="transformerName">
                7) Create Transformer under selected substation
              </label>
              <input
                id="transformerName"
                type="text"
                value={transformerName}
                onChange={(event) => setTransformerName(event.target.value)}
                placeholder="Transformer 1"
              />
              <label htmlFor="transformerX">Transformer X (0–{GRID_MAX_INDEX})</label>
              <input
                id="transformerX"
                type="number"
                min={0}
                max={GRID_MAX_INDEX}
                value={transformerX}
                onChange={(event) => setTransformerX(event.target.value)}
              />
              <label htmlFor="transformerY">Transformer Y (0–{GRID_MAX_INDEX})</label>
              <input
                id="transformerY"
                type="number"
                min={0}
                max={GRID_MAX_INDEX}
                value={transformerY}
                onChange={(event) => setTransformerY(event.target.value)}
              />
              <button type="button" onClick={createTransformer}>
                Create Transformer
              </button>

              <label htmlFor="transformerSelect">8) Select Transformer</label>
              <select
                id="transformerSelect"
                value={selectedTransformerId}
                onChange={(event) => setSelectedTransformerId(event.target.value)}
              >
                {substationTransformers.length === 0 ? (
                  <option value="">No transformers</option>
                ) : (
                  substationTransformers.map((transformer) => (
                    <option key={transformer.id} value={transformer.id}>
                      {transformer.name}
                    </option>
                  ))
                )}
              </select>

              <label htmlFor="customerName">
                9) Create Customer under selected transformer
              </label>
              <input
                id="customerName"
                type="text"
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder="Customer Name"
              />
              <label htmlFor="customerType">Customer Type</label>
              <select
                id="customerType"
                value={customerType}
                onChange={(event) => setCustomerType(event.target.value)}
              >
                <option value="residential">residential</option>
                <option value="commercial">commercial</option>
              </select>
              <button type="button" onClick={createCustomer}>
                Create Customer
              </button>

              <label htmlFor="employeeName">10) Create Employee</label>
              <input
                id="employeeName"
                type="text"
                value={employeeName}
                onChange={(event) => setEmployeeName(event.target.value)}
                placeholder="Employee Name"
              />
              <label htmlFor="employeeRate">Hourly Rate</label>
              <input
                id="employeeRate"
                type="number"
                value={employeeRate}
                onChange={(event) => setEmployeeRate(event.target.value)}
              />
              <button type="button" onClick={createEmployee}>
                Create Employee
              </button>

              <label htmlFor="hireCompanySelect">11) Assign to company (hire)</label>
              <select
                id="hireCompanySelect"
                value={hireTargetCompanyId}
                onChange={(event) => setHireTargetCompanyId(event.target.value)}
              >
                {companies.length === 0 ? (
                  <option value="">No companies</option>
                ) : (
                  companies.map((company) => (
                    <option key={company.id} value={company.id}>
                      {company.shortName} - {company.longName}
                    </option>
                  ))
                )}
              </select>
              <label htmlFor="employeeSelect">Select employee to hire</label>
              <select
                id="employeeSelect"
                value={selectedEmployeeId}
                onChange={(event) => setSelectedEmployeeId(event.target.value)}
              >
                {employees.length === 0 ? (
                  <option value="">No employees</option>
                ) : (
                  employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name}
                      {employee.companyId
                        ? ` (hired to ${
                            companies.find(
                              (company) => company.id === employee.companyId
                            )?.shortName || "unknown"
                          })`
                        : " (unassigned)"}
                    </option>
                  ))
                )}
              </select>
              <button type="button" onClick={hireEmployeeToCompany}>
                Hire Employee
              </button>
            </div>          
          </div>
          
        </div>
      </div>
    </div>
  );
}

export default ConfigurationPanel;
