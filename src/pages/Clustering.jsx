import React, { useState } from "react";
import { saveAs } from "file-saver";

const inputRestrictions = {
  ph: { min: 1, max: 14 },
  turbidity_ntu: { min: 0.5, max: 100 },
  temperature_c: { min: 0.0, max: 35.0 },
  dissolved_oxygen_mgl: { min: 1.0, max: 100.0 },
  conductivity_us: { min: 1, max: 1500 },
  organic_carbon_mgl: { min: 0.1, max: 10.0 },
  ammonia_mgl: { min: 0.0, max: 10.0 },
  nitrates_mgl: { min: 0.0, max: 50.0 },
  nitrites_mgl: { min: 0.0, max: 5.0 },
  sulfate_mgl: { min: 0.01, max: 500.0 },
  solids_ppm: { min: 1, max: 5000 }
};

const Clustering = () => {
  const [formData, setFormData] = useState(Object.fromEntries(Object.keys(inputRestrictions).map(key => [key, ""])));
  const [clusterResult, setClusterResult] = useState(null);
  const [csvClusters, setCsvClusters] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleManualChange = (e) => {
    const { name, value } = e.target;
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && inputRestrictions[name]) {
      const { min, max } = inputRestrictions[name];
      if (numValue < min || numValue > max) {
        alert(`${name.replace(/_/g, " ")} must be between ${min} and ${max}`);
        return;
      }
    }
    setFormData({ ...formData, [name]: value });
  };

  const handleManualSubmit = async () => {
    const features = Object.values(formData).map(v => parseFloat(v) || 0);
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/predict-cluster", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features })
      });
      const data = await res.json();
      setClusterResult(`Cluster ${data.cluster}`);
    } catch (err) {
      setClusterResult("❌ Error in clustering.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !file.name.endsWith(".csv")) {
      alert("Please upload a valid CSV file.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/upload-cluster", {
        method: "POST",
        body: formData
      });
      const data = await res.json();
      if (data.clusters) {
        const indexed = data.clusters.map((cluster, idx) => ({ index: idx + 1, cluster }));
        setCsvClusters(indexed);
      } else {
        alert("❌ No clusters returned.");
      }
    } catch (err) {
      alert("❌ Failed to perform clustering on CSV.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCSV = () => {
    const header = "Index,Cluster\n";
    const rows = csvClusters.map(({ index, cluster }) => `${index},${cluster}`).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8" });
    saveAs(blob, "cluster_results.csv");
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-green-700">Clustering Analysis</h1>
      <p className="text-gray-700 mt-2">Upload your CSV or enter sample values to identify clusters.</p>

      {/* CSV Upload */}
      <div className="mt-6 mb-6 bg-white p-4 rounded shadow text-yellow-600">
        <h2 className="text-xl text-yellow-900 font-semibold mb-2">📁 Upload CSV File</h2>
        <input type="file" accept=".csv" onChange={handleFileUpload} className="p-2 border rounded" />
        {csvClusters.length > 0 && (
          <div className="mt-4">
            <h3 className="text-lg font-semibold">Cluster Results (First 5 Samples)</h3>
            <table className="min-w-full mt-2 text-sm border bg-white rounded shadow">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-2">Sample #</th>
                  <th className="px-4 py-2">Assigned Cluster</th>
                </tr>
              </thead>
              <tbody>
                {csvClusters.slice(0, 5).map((row, i) => (
                  <tr key={i} className="border-t">
                    <td className="px-4 py-2">Row {row.index}</td>
                    <td className="px-4 py-2 text-indigo-600 font-medium">Cluster {row.cluster}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Download button */}
            <button
              onClick={handleDownloadCSV}
              className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              📥 Download Full Cluster Results
            </button>
          </div>
        )}
      </div>

      {/* Manual Entry */}
      <div className="bg-white p-6 rounded shadow">
        <h2 className="text-xl text-yellow-700 font-semibold mb-4">✍️ Manual Entry</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-black">
          {Object.entries(inputRestrictions).map(([key, { min, max }]) => (
            <div key={key}>
              <label className="block font-medium text-gray-700">
                {key.replace(/_/g, " ")} ({min}–{max})
              </label>
              <input
                type="number"
                name={key}
                value={formData[key]}
                onChange={handleManualChange}
                className="w-full p-2 border rounded"
                min={min}
                max={max}
                step="any"
                placeholder={`Enter ${key}`}
              />
            </div>
          ))}
        </div>
        <button
          onClick={handleManualSubmit}
          className="mt-6 w-full bg-green-600 text-white p-3 rounded hover:bg-green-700"
        >
          {loading ? "Clustering..." : "Run Manual Clustering"}
        </button>
        {clusterResult && (
          <p className="mt-4 text-lg font-semibold text-center text-green-500">
            Result: {clusterResult}
          </p>
        )}
      </div>
    </div>
  );
};

export default Clustering;
