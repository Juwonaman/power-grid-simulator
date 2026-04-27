import React, { useEffect, useMemo, useState } from "react";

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

function Dashboard({
  config,
  gophers,
  gridData,
  appendAudit,
  triggerDamageSimulation,
}) {
  const [selectedCompanyId, setSelectedCompanyId] = useState(
    gridData.companies[0] ? String(gridData.companies[0].id) : ""
  );

  const [selectedPlantId, setSelectedPlantId] = useState("");
  const [selectedSubstationId, setSelectedSubstationId] = useState("");
  const [selectedTransformerId, setSelectedTransformerId] = useState("");
  const [selectedFinancialsCompanyId, setSelectedFinancialsCompanyId] = useState(
    gridData.companies[0] ? String(gridData.companies[0].id) : ""
  );
  const [selectedBillingCompanyId, setSelectedBillingCompanyId] = useState(
    gridData.companies[0] ? String(gridData.companies[0].id) : ""
  );
  const [selectedFacilitiesCompanyId, setSelectedFacilitiesCompanyId] = useState(
    gridData.companies[0] ? String(gridData.companies[0].id) : ""
  );
  const [companyTotalCosts, setCompanyTotalCosts] = useState(0);
  const [openMaintenanceIssueCount, setOpenMaintenanceIssueCount] = useState(0);
  const [billingCycleCount, setBillingCycleCount] = useState(0);
  const [lastGeneratedBills, setLastGeneratedBills] = useState(0);
  const [paidCustomerIds, setPaidCustomerIds] = useState(() => new Set());

  const companyPlants = useMemo(
    () =>
      gridData.plants.filter(
        (plant) => String(plant.companyId) === selectedCompanyId
      ),
    [gridData.plants, selectedCompanyId]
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
    ? gridData.substations.filter(
        (substation) => substation.sourcePlantId === selectedPlant.id
      )
    : [];

  useEffect(() => {
    if (
      !selectedSubstations.some(
        (substation) => String(substation.id) === selectedSubstationId
      )
    ) {
      setSelectedSubstationId(
        selectedSubstations[0] ? String(selectedSubstations[0].id) : ""
      );
    }
  }, [selectedSubstations, selectedSubstationId]);

  const selectedSubstation = gridData.substations.find(
    (substation) => String(substation.id) === selectedSubstationId
  );

  const selectedSubstationTransformers = selectedSubstation
    ? gridData.transformers.filter(
        (transformer) =>
          transformer.sourceSubstationId === selectedSubstation.id
      )
    : [];

  useEffect(() => {
    if (
      !selectedSubstationTransformers.some(
        (transformer) => String(transformer.id) === selectedTransformerId
      )
    ) {
      setSelectedTransformerId(
        selectedSubstationTransformers[0]
          ? String(selectedSubstationTransformers[0].id)
          : ""
      );
    }
  }, [selectedSubstationTransformers, selectedTransformerId]);

  const selectedTransformer = gridData.transformers.find(
    (transformer) => String(transformer.id) === selectedTransformerId
  );

  const selectedTransformerCustomers = selectedTransformer
    ? gridData.customers.filter(
        (customer) => customer.transformerId === selectedTransformer.id
      )
    : [];

  const selectedPlantTransformers = selectedPlant
    ? gridData.transformers.filter((transformer) => {
        const substation = gridData.substations.find(
          (s) => s.id === transformer.sourceSubstationId
        );
        return substation?.sourcePlantId === selectedPlant.id;
      })
    : [];

  const selectedPlantCustomers = selectedPlant
    ? gridData.customers.filter((customer) => {
        const transformer = gridData.transformers.find(
          (t) => t.id === customer.transformerId
        );
        const substation = gridData.substations.find(
          (s) => s.id === transformer?.sourceSubstationId
        );
        return substation?.sourcePlantId === selectedPlant.id;
      })
    : [];

  const companyCustomers = gridData.customers.filter((customer) => {
    const transformer = gridData.transformers.find(
      (t) => t.id === customer.transformerId
    );
    const substation = gridData.substations.find(
      (s) => s.id === transformer?.sourceSubstationId
    );
    const plant = gridData.plants.find((p) => p.id === substation?.sourcePlantId);
    return String(plant?.companyId) === selectedCompanyId;
  });

  const selectedCompany = gridData.companies.find(
    (company) => String(company.id) === selectedCompanyId
  );

  const financialsCompany = gridData.companies.find(
    (company) => String(company.id) === selectedFinancialsCompanyId
  );

  useEffect(() => {
    const fetchOpenMaintenanceIssueCount = async () => {
      const companies = gridData.companies || [];
      if (companies.length === 0) {
        setOpenMaintenanceIssueCount(0);
        return;
      }
      try {
        const issueLists = await Promise.all(
          companies.map(async (company) => {
            if (!company.shortName) {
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
            return Array.isArray(issues) ? issues : [];
          })
        );
        const openCount = issueLists
          .flat()
          .filter((issue) => issue?.issueResolved === false).length;
        setOpenMaintenanceIssueCount(openCount);
      } catch {
        // Fallback to local shape when backend fetch fails
        const fallback = (gridData.maintenanceIssues || []).filter(
          (item) => item?.issueResolved === false || item?.status === "open"
        ).length;
        setOpenMaintenanceIssueCount(fallback);
      }
    };
    fetchOpenMaintenanceIssueCount();
  }, [gridData.companies, gridData.maintenanceIssues]);

  useEffect(() => {
    const fetchFinancialSummary = async () => {
      if (!financialsCompany?.shortName) {
        setCompanyTotalCosts(0);
        return;
      }
      try {
        const response = await fetch(
          `${API_URL}/power-companies/${encodeURIComponent(
            financialsCompany.shortName
          )}/financial-summary`
        );
        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }
        const data = await response.json();
        setCompanyTotalCosts(parseMoneyValue(data?.totalCosts));
      } catch {
        setCompanyTotalCosts(0);
      }
    };

    fetchFinancialSummary();
  }, [financialsCompany?.shortName, gridData.billingCycles.length]);

  const billingCompany = gridData.companies.find(
    (company) => String(company.id) === selectedBillingCompanyId
  );

  const facilitiesCompany = gridData.companies.find(
    (company) => String(company.id) === selectedFacilitiesCompanyId
  );

  // Calculate financials for selected financials company
  const financialsCompanyCustomers = gridData.customers.filter((customer) => {
    const transformer = gridData.transformers.find(
      (t) => t.id === customer.transformerId
    );
    const substation = gridData.substations.find(
      (s) => s.id === transformer?.sourceSubstationId
    );
    const plant = gridData.plants.find((p) => p.id === substation?.sourcePlantId);
    return String(plant?.companyId) === selectedFinancialsCompanyId;
  });

  const financialMetrics = useMemo(() => {
    const totalRevenue = financialsCompanyCustomers.reduce(
      (sum, customer) => sum + (customer.billDue || 0),
      0
    );
    const totalCustomers = financialsCompanyCustomers.length;
    const avgCustomerBill = totalCustomers > 0 ? totalRevenue / totalCustomers : 0;
    return {
      totalRevenue,
      totalCosts: companyTotalCosts,
      totalCustomers,
      avgCustomerBill,
    };
  }, [financialsCompanyCustomers, companyTotalCosts]);

  // Get customers for selected billing company
  const billingCompanyCustomers = gridData.customers.filter((customer) => {
    const transformer = gridData.transformers.find(
      (t) => t.id === customer.transformerId
    );
    const substation = gridData.substations.find(
      (s) => s.id === transformer?.sourceSubstationId
    );
    const plant = gridData.plants.find((p) => p.id === substation?.sourcePlantId);
    return String(plant?.companyId) === selectedBillingCompanyId;
  });

  // Get facilities for selected facilities company
  const facilitiesCompanyFacilities = useMemo(() => {
    const plants = gridData.plants
      .filter((plant) => String(plant.companyId) === selectedFacilitiesCompanyId)
      .map((entry) => ({ ...entry, type: "Plant" }));
    
    const substations = gridData.substations
      .filter((substation) => {
        const plant = gridData.plants.find((p) => p.id === substation.sourcePlantId);
        return String(plant?.companyId) === selectedFacilitiesCompanyId;
      })
      .map((entry) => ({ ...entry, type: "Substation" }));
    
    const transformers = gridData.transformers
      .filter((transformer) => {
        const substation = gridData.substations.find(
          (s) => s.id === transformer.sourceSubstationId
        );
        const plant = gridData.plants.find((p) => p.id === substation?.sourcePlantId);
        return String(plant?.companyId) === selectedFacilitiesCompanyId;
      })
      .map((entry) => ({ ...entry, type: "Transformer" }));
    
    return [...plants, ...substations, ...transformers];
  }, [gridData.plants, gridData.substations, gridData.transformers, selectedFacilitiesCompanyId]);

  const failedFacilities = [
    ...gridData.plants,
    ...gridData.substations,
    ...gridData.transformers,
  ].filter((facility) => facility.health === 0);

  const nearbyFacilitiesByGopher = useMemo(() => {
    const facilities = [
      ...gridData.plants.map((entry) => ({ ...entry, type: "Plant" })),
      ...gridData.substations.map((entry) => ({ ...entry, type: "Substation" })),
      ...gridData.transformers.map((entry) => ({ ...entry, type: "Transformer" })),
    ];
    const distanceLimit = Number(config.gopherDamageProximity) || 0;

    return gophers.map((gopher) => {
      const nearby = facilities.filter((facility) => {
        const distance = Math.hypot(
          Number(facility.x) - Number(gopher.xCoordinate),
          Number(facility.y) - Number(gopher.yCoordinate)
        );
        return distance <= distanceLimit;
      });
      return { gopher, nearby };
    });
  }, [
    gophers,
    gridData.plants,
    gridData.substations,
    gridData.transformers,
    config.gopherDamageProximity,
  ]);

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

  const handleRunBillingCycle = () => {
    const nextCycle = billingCycleCount + 1;
    setBillingCycleCount(nextCycle);
    setLastGeneratedBills(billingCompanyCustomers.length);
    setPaidCustomerIds((previous) => {
      const next = new Set(previous);
      billingCompanyCustomers.forEach((customer) => next.add(customer.id));
      return next;
    });
    appendAudit("admin", `Ran billing cycle for ${selectedCompany?.longName}`);
    alert(`Billing Cycle #${nextCycle} completed`);
  };

  const hasCompletedBillingCycle = billingCycleCount > 0;
  const displayedRevenue = hasCompletedBillingCycle ? financialMetrics.totalRevenue : 0;
  const displayedCosts = hasCompletedBillingCycle ? financialMetrics.totalCosts : 0;
  const displayedCustomers = hasCompletedBillingCycle ? financialMetrics.totalCustomers : 0;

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
          <p>Employees: {gridData.employees?.length ?? 0}</p>
        </div>

        <div className="card">
          <h3>Operational Health</h3>
          <p>Active gophers: {gophers.length}</p>
          <p>
            Open maintenance issues:{" "}
            {openMaintenanceIssueCount}
          </p>
          <p>Failed facilities: {failedFacilities.length}</p>
          <p>Gopher damage proximity: {config.gopherDamageProximity}</p>
        </div>

        <div className="card">
          <h3>Financials</h3>
          <select
            value={selectedFinancialsCompanyId}
            onChange={(event) => setSelectedFinancialsCompanyId(event.target.value)}
            className="company-select"
          >
            {gridData.companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.longName}
              </option>
            ))}
          </select>
          <p>Latest revenue: ${displayedRevenue.toFixed(2)}</p>
          <p>Total costs: ${displayedCosts.toFixed(2)}</p>
          <p>Total customers: {displayedCustomers}</p>
          {hasCompletedBillingCycle && (
            <p>
              Bills Generated: {lastGeneratedBills}
            </p>
          )}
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
            <button
              onClick={async () => {
                try {
                  await triggerDamageSimulation?.();
                } catch (error) {
                  alert(`Could not run backend damage simulation.\n\n${error.message}`);
                }
              }}
            >
              Run Damage Simulation
            </button>

      <button onClick={handleRunBillingCycle} className="billing-button">
          Run Billing Cycle
        </button>

      <div className="relationship-layout">
        <div>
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
                <p>
                  Status: {getHealthStatus(selectedPlant.health)}
                </p>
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
                  <div>
                    <p>
                      <strong>{selectedSubstation.name}</strong> - Status:{" "}
                      {getHealthStatus(selectedSubstation.health)}
                    </p>

                    <label htmlFor="transformerSelect">Select Transformer:</label>
                    <select
                      id="transformerSelect"
                      value={selectedTransformerId}
                      onChange={(event) =>
                        setSelectedTransformerId(event.target.value)
                      }
                      className="transformer-select"
                    >
                      {selectedSubstationTransformers.map((transformer) => (
                        <option key={transformer.id} value={transformer.id}>
                          {transformer.name}
                        </option>
                      ))}
                    </select>

                    {selectedTransformer ? (
                      <div className="tree">
                        <p>
                          <strong>{selectedTransformer.name}</strong> - Status:{" "}
                          {getHealthStatus(selectedTransformer.health)}
                        </p>

                        <h4>Connected Customers</h4>

                        {selectedTransformerCustomers.length === 0 ? (
                          <p>No customers connected to this transformer.</p>
                        ) : (
                          <ul>
                            {selectedTransformerCustomers.map((customer) => (
                              <li key={customer.id}>
                                {customer.name} ({customer.type}) - bill $
                                {customer.billDue.toFixed(2)}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ) : (
                      <p>No transformers for this substation.</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="card">
            <h3>Damage & Impact Status</h3>
            <p><strong>Active Gophers:</strong> {gophers.length}</p>
            <h4>Nearby Facilities By Gopher</h4>
            {nearbyFacilitiesByGopher.length === 0 ? (
              <p>No active gophers.</p>
            ) : (
              <ul>
                {nearbyFacilitiesByGopher.map(({ gopher, nearby }) => (
                  <li key={gopher.name}>
                    <strong>{gopher.name}</strong> ({gopher.severityLevel}) near{" "}
                    {nearby.length === 0
                      ? "no facilities"
                      : nearby
                          .map((facility) => `${facility.type}: ${facility.name}`)
                          .join(", ")}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      <div className="card billing-section">
        <h3>Billing Management</h3>
        
        <select
          value={selectedBillingCompanyId}
          onChange={(event) => setSelectedBillingCompanyId(event.target.value)}
          className="company-select"
        >
          {gridData.companies.map((company) => (
            <option key={company.id} value={company.id}>
              {company.longName}
            </option>
          ))}
        </select>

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
            {billingCompanyCustomers.length === 0 ? (
              <tr>
                <td colSpan="4">No customers for this company.</td>
              </tr>
            ) : (
              billingCompanyCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.name}</td>
                  <td>{customer.usage} kWh</td>
                  <td>${customer.billDue.toFixed(2)}</td>
                  <td>
                    {customer.paid || paidCustomerIds.has(customer.id) ? "Yes" : "No"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Dashboard;