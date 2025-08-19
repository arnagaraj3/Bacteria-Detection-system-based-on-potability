import React, { useEffect, useState } from "react";

const Visualizations = () => {
  const [potabilityChart, setPotabilityChart] = useState(null);
  const [harmfulBacteriaChart, setHarmfulBacteriaChart] = useState(null);
  const [waterTypeChart, setWaterTypeChart] = useState(null);

  useEffect(() => {
    fetch("http://localhost:5000/visualize-potability")
      .then((res) => res.json())
      .then((data) => setPotabilityChart(data.image))
      .catch((err) => console.error("Error loading potability chart:", err));

    fetch("http://localhost:5000/visualize-harmful-bacteria")
      .then((res) => res.json())
      .then((data) => setHarmfulBacteriaChart(data.image))
      .catch((err) => console.error("Error loading harmful bacteria chart:", err));

    fetch("http://localhost:5000/visualize-water-type")
      .then((res) => res.json())
      .then((data) => setWaterTypeChart(data.image))
      .catch((err) => console.error("Error loading water type chart:", err));
  }, []);

  return (
    <div className="mt-10 space-y-8">
      <h2 className="text-2xl font-semibold text-center text-gray-800">Visual Charts</h2>

      <div className="bg-white p-4 rounded shadow">
        <h3 className="text-lg font-bold mb-2 text-center">Water Potability Overview</h3>
        {potabilityChart ? (
          <img
            id="potabilityChart"
            src={`data:image/png;base64,${potabilityChart}`}
            alt="Potability Chart"
            className="mx-auto"
          />
        ) : (
          <p className="text-center text-gray-500">Loading chart...</p>
        )}
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h3 className="text-lg font-bold mb-2 text-center">Harmful Bacteria Distribution</h3>
        {harmfulBacteriaChart ? (
          <img
            id="bacteriaChart"
            src={`data:image/png;base64,${harmfulBacteriaChart}`}
            alt="Bacteria Chart"
            className="mx-auto"
          />
        ) : (
          <p className="text-center text-gray-500">Loading chart...</p>
        )}
      </div>

      <div className="bg-white p-4 rounded shadow">
        <h3 className="text-lg font-bold mb-2 text-center">Water Type Distribution</h3>
        {waterTypeChart ? (
          <img
            id="waterTypeChart"
            src={`data:image/png;base64,${waterTypeChart}`}
            alt="Water Type Chart"
            className="mx-auto"
          />
        ) : (
          <p className="text-center text-gray-500">Loading chart...</p>
        )}
      </div>
    </div>
  );
};

export default Visualizations;
