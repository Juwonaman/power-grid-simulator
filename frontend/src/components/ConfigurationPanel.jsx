import React from "react";

function ConfigurationPanel({ config, setConfig, appendAudit }) {
  const handleChange = (event) => {
    const { name, value } = event.target;
    setConfig((prevConfig) => ({ ...prevConfig, [name]: value }));
  };

  const handleSubmit = () => {
    const numericConfig = {
      maxDistance: Number(config.maxDistance),
      maxConnections: Number(config.maxConnections),
      residentialRate: Number(config.residentialRate),
      commercialRate: Number(config.commercialRate),
    };

    const hasInvalidInput =
      numericConfig.maxDistance <= 0 ||
      numericConfig.maxConnections <= 0 ||
      numericConfig.residentialRate < 0 ||
      numericConfig.commercialRate < 0;

    if (hasInvalidInput) {
      alert("Configuration values must be positive numbers.");
      return;
    }

    setConfig(numericConfig);
    localStorage.setItem("grid-config", JSON.stringify(numericConfig));
    appendAudit("admin", "Updated system configuration");
    alert("Configuration saved.");
  };

  return (
    <div>
      <h1>Configuration</h1>

      <input
        name="maxDistance"
        type="number"
        value={config.maxDistance}
        placeholder="Max Distance"
        onChange={handleChange}
      />
      <br />
      <input
        name="maxConnections"
        type="number"
        value={config.maxConnections}
        placeholder="Max Connections"
        onChange={handleChange}
      />
      <br />
      <input
        name="residentialRate"
        type="number"
        step="0.01"
        value={config.residentialRate}
        placeholder="Residential Rate"
        onChange={handleChange}
      />
      <br />
      <input
        name="commercialRate"
        type="number"
        step="0.01"
        value={config.commercialRate}
        placeholder="Commercial Rate"
        onChange={handleChange}
      />
      <br />
      <br />

      <button onClick={handleSubmit}>Save Config</button>
    </div>
  );
}

export default ConfigurationPanel;