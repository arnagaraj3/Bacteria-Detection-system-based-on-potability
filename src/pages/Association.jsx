import React, { useState } from "react";

const Association = () => {
  const [file, setFile] = useState(null);
  const [availableColumns, setAvailableColumns] = useState([]);
  const [selectedColumns, setSelectedColumns] = useState([]);
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = async (e) => {
    const uploadedFile = e.target.files[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    setSelectedColumns([]);
    setRules([]);
    setAvailableColumns([]);
    setError(null);

    const formData = new FormData();
    formData.append("file", uploadedFile);

    try {
      console.log("Sending request to fetch columns...");
      const res = await fetch("http://localhost:5000/association-columns", {
        method: "POST",
        body: formData,
      });

      console.log("Response status:", res.status);
      const data = await res.json();
      console.log("Response data:", data);
      
      if (!res.ok) throw new Error(data.error || "Failed to fetch columns");
      setAvailableColumns(data.columns || []);
    } catch (err) {
      console.error("Failed to load columns:", err);
      setError(`Failed to fetch columns: ${err.message}`);
    }
  };

  const toggleColumn = (column) => {
    setSelectedColumns((prev) =>
      prev.includes(column)
        ? prev.filter((c) => c !== column)
        : [...prev, column]
    );
  };

  const runAssociationMining = async () => {
    if (!file || selectedColumns.length < 2) {
      setError("Please upload a file and select at least 2 features.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("columns", JSON.stringify(selectedColumns));

    setLoading(true);
    setError(null);
    try {
      console.log("Sending request to generate rules...");
      console.log("Selected columns:", selectedColumns);
      
      const res = await fetch("http://localhost:5000/association", {
        method: "POST",
        body: formData,
      });

      console.log("Response status:", res.status);
      const data = await res.json();
      console.log("Rules response data:", data);
      
      if (!res.ok) throw new Error(data.error || "Failed to generate rules");
      
      if (data.rules && Array.isArray(data.rules)) {
        setRules(data.rules);
        if (data.rules.length === 0) {
          setError("No rules were found with the current support and confidence thresholds.");
        }
      } else {
        throw new Error("Invalid data format received from server");
      }
    } catch (err) {
      console.error("Error generating rules:", err);
      setError(`Failed to generate association rules: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-indigo-700">Association Rule Mining</h1>

      <p className="text-gray-700 mt-2 mb-2">Upload a CSV file to begin:</p>
      <input
        type="file"
        accept=".csv"
        onChange={handleFileChange}
        className="mb-4 p-2 border rounded"
      />

      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {availableColumns.length > 0 && (
        <>
          <p className="text-gray-700 font-semibold">Select features to analyze:</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2 mb-4">
            {availableColumns.map((col) => (
              <button
                key={col}
                onClick={() => toggleColumn(col)}
                className={`px-4 py-2 rounded border text-sm ${
                  selectedColumns.includes(col)
                    ? "bg-indigo-600 text-white"
                    : "bg-white text-gray-800"
                }`}
              >
                {col}
              </button>
            ))}
          </div>

          <button
            onClick={runAssociationMining}
            disabled={loading}
            className="px-6 py-3 bg-green-600 text-white rounded hover:bg-green-700"
          >
            {loading ? "Mining..." : "🔍 Generate Rules"}
          </button>
        </>
      )}

      {rules.length > 0 && (
        <div className="mt-10">
          <h2 className="text-xl font-bold mb-4 text-green-700">📋 Discovered Rules</h2>
          <table className="min-w-full border text-left text-sm text-gray-800 bg-white shadow rounded">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2">Antecedent</th>
                <th className="px-4 py-2">Consequent</th>
                <th className="px-4 py-2">Support</th>
                <th className="px-4 py-2">Confidence</th>
                <th className="px-4 py-2">Lift</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((rule, index) => (
                <tr key={index} className="border-t">
                  <td className="px-4 py-2">{rule.antecedents.join(", ")}</td>
                  <td className="px-4 py-2">{rule.consequents.join(", ")}</td>
                  <td className="px-4 py-2">{rule.support.toFixed(2)}</td>
                  <td className="px-4 py-2">{rule.confidence.toFixed(2)}</td>
                  <td className="px-4 py-2">{rule.lift.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Association;