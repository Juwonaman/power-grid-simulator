import React, { useEffect, useMemo, useState } from "react";

function Dashboard({ config, gophers, gridData, appendAudit }) {
  const [selectedCompanyId, setSelectedCompanyId] = useState(
    gridData.companies[0] ? String(gridData.companies[0].id) : ""
  );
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
  const latestBillingCycle = gridData.billingCycles[gridData.billingCycles.length - 1];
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
    appendAudit("admin", "Ran billing cycle for all customers");
    alert("Billing cycle executed. All customers marked as paid.");
  };

  const selectedPlant = useMemo(
    () => companyPlants.find((plant) => String(plant.id) === selectedPlantId),
    [companyPlants, selectedPlantId]
  );
  const selectedSubstations = selectedPlant
    ? gridData.substations.filter((entry) => entry.sourcePlantId === selectedPlant.id)
    : [];
  const selectedTransformers = gridData.transformers.filter((entry) =>
    selectedSubstations.some((substation) => substation.id === entry.sourceSubstationId)
  );
  const selectedCustomers = gridData.customers.filter((entry) =>
    selectedTransformers.some((transformer) => transformer.id === entry.transformerId)
  );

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
        </div>

        <div className="card">
          <h3>Operational Health</h3>
          <p>Active gophers: {gophers.length}</p>
          <p>Open maintenance issues: {gridData.maintenanceIssues.filter((item) => item.status === "open").length}</p>
          <p>Failed facilities: {failedFacilities.length}</p>
          <p>Max damage range: {config.maxDistance}</p>
        </div>

        <div className="card">
          <h3>Financials</h3>
          <p>Latest revenue: ${latestBillingCycle.totalRevenue}</p>
          <p>Maintenance costs: ${latestBillingCycle.totalMaintenanceCost}</p>
          <p>Generation costs: ${latestBillingCycle.totalGenerationCost}</p>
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
              <p>Transformers: {selectedTransformers.length}</p>
              <p>Customers: {selectedCustomers.length}</p>
            </div>
          ) : (
            <p>No plant under selected company.</p>
          )}
        </div>

        <div className="card">
          <h3>Grid Relationship View</h3>
          {!selectedPlant ? (
            <p>Select a plant to view relationships.</p>
          ) : (
            <ul className="tree">
              <li key={selectedPlant.id}>
                <strong>{selectedPlant.name}</strong> - {selectedPlant.health}%{" "}
                {getHealthStatus(selectedPlant.health)}
                <ul>
                  {(substationsByPlant[selectedPlant.id] || []).map((substation) => (
                    <li key={substation.id}>
                      Substation: {substation.name} - {substation.health}%{" "}
                      {getHealthStatus(substation.health)}
                      <ul>
                        {(transformersBySubstation[substation.id] || []).map((transformer) => (
                          <li key={transformer.id}>
                            Transformer: {transformer.name} - {transformer.health}%{" "}
                            {getHealthStatus(transformer.health)}
                            <ul>
                              {(customersByTransformer[transformer.id] || []).map((customer) => (
                                <li key={customer.id}>
                                  Customer: {customer.name} ({customer.type}) - bill ${customer.billDue}
                                </li>
                              ))}
                            </ul>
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
      </div>

      <h3>Gopher Damage Snapshot</h3>
      {damagedFacilities.length === 0 ? (
        <p>No facilities damaged yet. Run simulation from Gopher Control.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Facility</th>
              <th>Type</th>
              <th>Health</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {damagedFacilities.map((facility) => (
              <tr key={`${facility.type}-${facility.id}`}>
                <td>{facility.name}</td>
                <td>{facility.type}</td>
                <td>{facility.health}%</td>
                <td>{getHealthStatus(facility.health)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="card">
        <h3>Billing Cycle Management</h3>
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
            {gridData.customers.map((customer) => (
              <tr key={customer.id}>
                <td>{customer.name}</td>
                <td>{customer.usage} kWh</td>
                <td>${customer.billDue.toFixed(2)}</td>
                <td>{customer.paid ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default Dashboard;