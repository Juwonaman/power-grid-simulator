import React from "react";

function ConfigurationPanel({ config, setConfig, defaultConfig, appendAudit }) {
  const handleChange = (event) => {
    const { name, value } = event.target;
    setConfig((prevConfig) => ({ ...prevConfig, [name]: value }));
  };

  const handleSubmit = () => {
    const normalizedConfig = {
      maxDistance: Number(config.maxDistance),
      maxConnections: Number(config.maxConnections),
      residentialRate: Number(config.residentialRate),
      commercialRate: Number(config.commercialRate),
      gopherDamageIntensity: Number(config.gopherDamageIntensity),
      startingPlants: Number(config.startingPlants),
      startingSubstations: Number(config.startingSubstations),
      startingTransformers: Number(config.startingTransformers),
      startingCustomers: Number(config.startingCustomers),
    };

    const hasInvalidInput = Object.values(normalizedConfig).some(
      (value) => Number.isNaN(value) || value < 0
    );

    if (
      hasInvalidInput ||
      normalizedConfig.maxDistance <= 0 ||
      normalizedConfig.maxConnections <= 0 ||
      normalizedConfig.gopherDamageIntensity <= 0 ||
      normalizedConfig.startingPlants <= 0 ||
      normalizedConfig.startingSubstations <= 0 ||
      normalizedConfig.startingTransformers <= 0 ||
      normalizedConfig.startingCustomers <= 0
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

      <div className="form-grid">
        <label htmlFor="maxDistance">Max Damage Range: {config.maxDistance}</label>
        <input
          id="maxDistance"
          name="maxDistance"
          type="number"
          value={config.maxDistance}
          onChange={handleChange}
        />

<label htmlFor="maxConnections">Max Connections: {config.maxConnections}</label>        <input
          id="maxConnections"
          name="maxConnections"
          type="number"
          value={config.maxConnections}
          onChange={handleChange}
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

        <label htmlFor="gopherDamageIntensity">Gopher Damage Intensity: {config.gopherDamageIntensity}</label>
        <input
          id="gopherDamageIntensity"
          name="gopherDamageIntensity"
          type="number"
          value={config.gopherDamageIntensity}
          onChange={handleChange}
        />

        <label htmlFor="startingPlants">Starting Plants: {config.startingPlants}</label>
        <input
          id="startingPlants"
          name="startingPlants"
          type="number"
          value={config.startingPlants}
          onChange={handleChange}
        />

        <label htmlFor="startingSubstations">Starting Substations: {config.startingSubstations}</label>
        <input
          id="startingSubstations"
          name="startingSubstations"
          type="number"
          value={config.startingSubstations}
          onChange={handleChange}
        />

        <label htmlFor="startingTransformers">Starting Transformers: {config.startingTransformers}</label>
        <input
          id="startingTransformers"
          name="startingTransformers"
          type="number"
          value={config.startingTransformers}
          onChange={handleChange}
        />

        <label htmlFor="startingCustomers">Starting Customers: {config.startingCustomers}</label>
        <input
          id="startingCustomers"
          name="startingCustomers"
          type="number"
          value={config.startingCustomers}
          onChange={handleChange}
        />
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