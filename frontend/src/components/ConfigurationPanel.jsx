import React from "react";

function ConfigurationPanel({ config, setConfig, defaultConfig, appendAudit }) {
  const handleChange = (event) => {
    const { name, value } = event.target;
    setConfig((prevConfig) => ({ ...prevConfig, [name]: value }));
  };

  const handleSubmit = () => {
    const normalizedConfig = {
      maxDamageRange: Number(config.maxDamageRange),
      gopherDamageIntensity: Number(config.gopherDamageIntensity),
      gopherDamageLikelihood: Number(config.gopherDamageLikelihood),
      maxPlantConnections: Number(config.maxPlantConnections),
      maxSubstationConnections: Number(config.maxSubstationConnections),
      maxTransformerConnections: Number(config.maxTransformerConnections),
      maxDistance: Number(config.maxDistance),
      residentialRate: Number(config.residentialRate),
      commercialRate: Number(config.commercialRate),
      numberOfCompanies: Number(config.numberOfCompanies),
      plantsPerCompany: Number(config.plantsPerCompany),
      substationsPerPlant: Number(config.substationsPerPlant),
      transformersPerSubstation: Number(config.transformersPerSubstation),
      customersPerPlant: Number(config.customersPerPlant),
      employeesPerCompany: Number(config.employeesPerCompany),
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

    setConfig(normalizedConfig);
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

    setConfig(JSON.parse(persisted));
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
              <label htmlFor="maxDamageRange">Max Damage Range: {config.maxDamageRange}</label>
              <input
                id="maxDamageRange"
                name="maxDamageRange"
                type="number"
                value={config.maxDamageRange}
                onChange={handleChange}
              />

              <label htmlFor="gopherDamageIntensity">Gopher Damage Intensity: {config.gopherDamageIntensity}</label>
              <input
                id="gopherDamageIntensity"
                name="gopherDamageIntensity"
                type="number"
                value={config.gopherDamageIntensity}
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
            </div>
          </div>

          {/* Connection Limits */}
          <div className="config-section">
            <h2>Connection Limits</h2>
            <div className="form-grid">
              <label htmlFor="maxPlantConnections">Max Plant Connections: {config.maxPlantConnections}</label>
              <input
                id="maxPlantConnections"
                name="maxPlantConnections"
                type="number"
                value={config.maxPlantConnections}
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
            </div>
          </div>

          {/* Billing / Rates */}
          <div className="config-section">
            <h2>Billing / Rates</h2>
            <div className="form-grid">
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
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN - Company Settings */}
        <div className="config-column">
          {/* Initial Setup */}
          <div className="config-section">
            <h2>Company Setup</h2>
            <div className="form-grid">
              <label htmlFor="numberOfCompanies">Number of Companies: {config.numberOfCompanies}</label>
              <input
                id="numberOfCompanies"
                name="numberOfCompanies"
                type="number"
                value={config.numberOfCompanies}
                onChange={handleChange}
              />

              <label htmlFor="plantsPerCompany">Plants Per Company: {config.plantsPerCompany}</label>
              <input
                id="plantsPerCompany"
                name="plantsPerCompany"
                type="number"
                value={config.plantsPerCompany}
                onChange={handleChange}
              />

              <label htmlFor="substationsPerPlant">Substations Per Plant: {config.substationsPerPlant}</label>
              <input
                id="substationsPerPlant"
                name="substationsPerPlant"
                type="number"
                value={config.substationsPerPlant}
                onChange={handleChange}
              />

              <label htmlFor="transformersPerSubstation">Transformers Per Substations: {config.transformersPerSubstation}</label>
              <input
                id="transformersPerSubstation"
                name="transformersPerSubstation"
                type="number"
                value={config.transformersPerSubstation}
                onChange={handleChange}
              />

              <label htmlFor="customersPerPlant">Customers Per Plants: {config.customersPerPlant}</label>
              <input
                id="customersPerPlant"
                name="customersPerPlant"
                type="number"
                value={config.customersPerPlant}
                onChange={handleChange}
              />

              <label htmlFor="employeesPerCompany">Employees Per Company: {config.employeesPerCompany}</label>
              <input
                id="employeesPerCompany"
                name="employeesPerCompany"
                type="number"
                value={config.employeesPerCompany}
                onChange={handleChange}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="button-row">
        <button onClick={handleSubmit}>Save Config</button>
        <button onClick={loadSavedConfig}>Load Saved Config</button>
        <button onClick={resetToDefaults}>Reset Defaults</button>
      </div>
    </div>
  );
}

export default ConfigurationPanel;
