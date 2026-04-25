import React, { useEffect, useMemo, useState } from "react";

function Dashboard({ config, gophers, gridData, appendAudit }) {
  const [selectedCompanyId, setSelectedCompanyId] = useState(
    gridData.companies[0] ? String(gridData.companies[0].id) : ""
  );
  const [selectedSubstationId, setSelectedSubstationId] = useState("");
  
  const companyPlants = useMemo(
    () =>
      gridData.plants.filter(
        (plant) => String(plant.companyId) === selectedCompanyId
      ),
    [gridData.plants, selectedCompanyId]
  );
  const [selectedPlantId, setSelectedPlantId] = useState(
    companyPlants[0] ? String(companyPlants[0].id) : ""
  );
  
  useEffect(() => {
    if (!companyPlants.some((plant) => String(plant.id) === selectedPlantId)) {
      setSelectedPlantId(companyPlants[0] ? String(companyPlants[0].id) : "");
    }
  }, [companyPlants, selectedPlantId]);
  
  const selectedPlant = useMemo(
    () => companyPlants.find((plant) => String(plant.id) === selectedPlantId),
    [companyPlants, selectedPlantId]
  );
  
  const selectedSubstations = selectedPlant
    ? gridData.substations.filter((entry) => entry.sourcePlantId === selectedPlant.id)
    : [];
  
  useEffect(() => {
    if (selectedSubstations.length > 0 && !selectedSubstationId) {
      setSelectedSubstationId(String(selectedSubstations[0].id));
    }
  }, [selectedSubstations, selectedSubstationId]);

  const selectedSubstation = gridData.substations.find(
    (s) => String(s.id) === selectedSubstationId
  );

  const selectedSubstationTransformers = selectedSubstation
    ? gridData.transformers.filter((t) => t.sourceSubstationId === selectedSubstation.id)
    : [];

  const selectedSubstationCustomers = gridData.customers.filter((c) =>
    selectedSubstationTransformers.some((t) => t.id === c.transformerId)
  );

  const selectedPlantTransformers = selectedPlant
    ? gridData.transformers.filter((t) => {
        const substation = gridData.substations.find((s) => s.id === t.sourceSubstationId);
        return substation?.sourcePlantId === selectedPlant.id;
      })
    : [];

  const selectedPlantCustomers = selectedPlant
    ? gridData.customers.filter((c) => {
        const transformer = gridData.transformers.find((t) => t.id === c.transformerId);
        const substation = gridData.substations.find((s) => s.id === transformer?.sourceSubstationId);
        return substation?.sourcePlantId === selectedPlant.id;
      })
    : [];

  const companyCustomers = gridData.customers.filter((customer) => {
    const transformer = gridData.transformers.find((t) => t.id === customer.transformerId);
    const substation = gridData.substations.find((s) => s.id === transformer?.sourceSubstationId);
    const plant = gridData.plants.find((p) => p.id === substation?.sourcePlantId);
    return String(plant?.companyId) === selectedCompanyId;
  });

  const selectedCompany = gridData.companies.find((c) => String(c.id) === selectedCompanyId);
  const companyBillingCycle = gridData.billingCycles[gridData.billingCycles.length - 1];

  const failedFacilities = [
    ...gridData.plants,
    ...gridData.substations,
    ...gridData.transformers,
  ].filter((facility) => facility.health === 0);
  
  const customersByTransformer = gridData.customers.reduce((accumulator, customer) => {
    if (!accumulator[customer.transformerId]) {
      accumulator[customer.transformerId] = [];
    }
    accumulator[customer.transformerId].push(customer);
    return accumulator;
  }, {});

  const transformersBySubstation = gridData.transformers.reduce((accumulator, transformer) => {
    if (!accumulator[transformer.sourceSubstationId]) {
      accumulator[transformer.sourceSubstationId] = [];
    }
    accumulator[transformer.sourceSubstationId].push(transformer);
    return accumulator;
  }, {});

  const substationsByPlant = gridData.substations.reduce((accumulator, substation) => {
    if (!accumulator[substation.sourcePlantId]) {
      accumulator[substation.sourcePlantId] = [];
    }
    accumulator[substation.sourcePlantId].push(substation);
    return accumulator;
  }, {});
  
  const allFacilities = [
    ...gridData.plants.map((entry) => ({ ...entry, type: "Plant" })),
    ...gridData.substations.map((entry) => ({ ...entry, type: "Substation" })),
    ...gridData.transformers.map((entry) => ({ ...entry, type: "Transformer" })),
  ];
  
  const getHealthStatus = (health) => {
    if (health === 100) return "Healthy";
    if (health >= 70) return "Degraded";
    if (health > 0) return "Damaged";
    return "Failed";
  };
  
  const damagedFacilities = allFacilities.filter((entry) => entry.health < 100);

  const handleRunBillingCycle = () => {
    appendAudit("admin", `Ran billing cycle for ${selectedCompany?.longName}`);
    alert(`Billing cycle executed for ${selectedCompany?.longName}`);
  };

  return (
    <div>
      <h1>Power Grid Dashboard</h1>
      <div className="cards dashboard-metrics">
        <div className="card">
          <h3>System Counts</h3>
          <p>Companies: {gridData.companies.length}</p>
          <p>Plants: {gridData.plants.length}</p>
          <p>Substations: {gridData.substations.length}</p>
          <p>Transformers: {gridData.transformers.length}</p>
          <p>Customers: {gridData.customers.length}</p>
          <p>Employees: {gridData.companies.length * config.employeesPerCompany}</p>
        </div>

        <div className="card">
          <h3>Operational Health</h3>
          <p>Active gophers: {gophers.length}</p>
          <p>Open maintenance issues: {gridData.maintenanceIssues.filter((item) => item.status === "open").length}</p>
          <p>Failed facilities: {failedFacilities.length}</p>
          <p>Max damage range: {config.maxDamageRange}</p>
        </div>

        <div className="card">
          <h3>Financials</h3>
          <p>Latest revenue: ${companyBillingCycle?.totalRevenue || 0}</p>
          <p>Maintenance costs: ${companyBillingCycle?.totalMaintenanceCost || 0}</p>
          <p>Generation costs: ${companyBillingCycle?.totalGenerationCost || 0}</p>
        </div>
      </div>

  
      <select
        id="companySelect"
        value={selectedCompanyId}
        onChange={(event) => setSelectedCompanyId(event.target.value)}
      >
        {gridData.companies.map((company) => (
          <option key={company.id} value={company.id}>
            {company.longName}
          </option>
        ))}
      </select>

      <div className="relationship-layout">
        <div className="card">
          <h3>Power Plant View</h3>
          <select
            id="plantSelect"
            value={selectedPlantId}
            onChange={(event) => setSelectedPlantId(event.target.value)}
          >
            {companyPlants.map((plant) => (
              <option key={plant.id} value={plant.id}>
                {plant.name}
              </option>
            ))}
          </select>
          {selectedPlant ? (
            <div>
              <h4>{selectedPlant.name}</h4>
              <p>Health: {selectedPlant.health}% {getHealthStatus(selectedPlant.health)}</p>
              <p>Substations: {selectedSubstations.length}</p>
              <p>Transformers: {selectedPlantTransformers.length}</p>
              <p>Customers: {selectedPlantCustomers.length}</p>
            </div>
          ) : (
            <p>No plant under selected company.</p>
          )}
        </div>

        <div className="card">
          <h3>Grid Relationship View</h3>
          {!selectedPlant ? (
            <p>Select a plant to view relationships.</p>
          ) : selectedSubstations.length === 0 ? (
            <p>No substations for this plant.</p>
          ) : (
            <div>
              <label htmlFor="substationSelect">Select Substation:</label>
              <select
                id="substationSelect"
                value={selectedSubstationId}
                onChange={(event) => setSelectedSubstationId(event.target.value)}
                className="substation-select"
              >
                {selectedSubstations.map((substation) => (
                  <option key={substation.id} value={substation.id}>
                    {substation.name}
                  </option>
                ))}
              </select>

              {selectedSubstation && (
                <ul className="tree">
                  <li>
                    <strong>{selectedSubstation.name}</strong> - {selectedSubstation.health}%{" "}
                    {getHealthStatus(selectedSubstation.health)}
                    <ul>
                      {selectedSubstationTransformers.map((transformer) => (
                        <li key={transformer.id}>
                          Transformer: {transformer.name} - {transformer.health}%{" "}
                          {getHealthStatus(transformer.health)}
                          <ul>
                            {(customersByTransformer[transformer.id] || []).map((customer) => (
                              <li key={customer.id}>
                                Customer: {customer.name} ({customer.type}) - bill ${customer.billDue.toFixed(1)}
                              </li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  </li>
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h3>All Facilities Status</h3>
        <ul className="facility-list">
          {allFacilities.map((facility) => (
            <li key={`${facility.type}-${facility.id}`}>
              <span className="facility-name">{facility.name}</span>
              <span className={`health-indicator health-${Math.max(0, Math.min(100, facility.health))}`}>
                {facility.health}%
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="card billing-section">
        <h3>Billing Cycle Management - {selectedCompany?.shortName || "Select Company"}</h3>
        <button onClick={handleRunBillingCycle} className="billing-button">Run Billing Cycle</button>
        
        <h4>Customer Billing Status</h4>
        <table className="data-table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Usage</th>
              <th>Amount Due</th>
              <th>Paid Status</th>
            </tr>
          </thead>
          <tbody>
            {companyCustomers.length === 0 ? (
              <tr>
                <td colSpan="4">No customers for this company.</td>
              </tr>
            ) : (
              companyCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.name}</td>
                  <td>{customer.usage} kWh</td>
                  <td>${customer.billDue.toFixed(2)}</td>
                  <td>{customer.paid ? "Yes" : "No"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        {companyBillingCycle && (
          <div className="billing-summary">
            <h4>Billing Period Summary</h4>
            <p>Period: {companyBillingCycle.startDate} to {companyBillingCycle.endDate}</p>
            <p>Total Revenue: ${companyBillingCycle.totalRevenue}</p>
            <p>Maintenance Cost: ${companyBillingCycle.totalMaintenanceCost}</p>
            <p>Generation Cost: ${companyBillingCycle.totalGenerationCost}</p>
          </div>
        )}
      </div>

    </div>
  );
}

export default Dashboard;