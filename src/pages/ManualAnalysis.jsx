import React, { useState } from "react";

const ManualAnalysis = () => {
  const [formData, setFormData] = useState({
    Water_Body: "",
    pH: "",
    Turbidity_NTU: "",
    Temperature_C: "",
    Dissolved_Oxygen_mgL: "",
    Conductivity_uS: "",
    Organic_Carbon_mgL: "",
    Ammonia_mgL: "",
    Nitrates_mgL: "",
    Nitrites_mgL: "",
    Sulfate_mgL: "",
    Solids_ppm: "",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const analyzeWaterQuality = async () => {
    setLoading(true);
    const features = [
      "pH",
      "Turbidity_NTU",
      "Temperature_C",
      "Dissolved_Oxygen_mgL",
      "Conductivity_uS",
      "Organic_Carbon_mgL",
      "Ammonia_mgL",
      "Nitrates_mgL",
      "Nitrites_mgL",
      "Sulfate_mgL",
      "Solids_ppm",
    ].map((key) => parseFloat(formData[key]) || 0);

    const payload = {
      features,
      water_body: formData.Water_Body || "Unknown",
    };

    try {
      const res = await fetch("http://localhost:5000/full-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      setResult({
        bacteria: data.predicted_bacteria,
        harmful: data.bacteria_harmful,
        potability: data.potability,
      });
    } catch (err) {
      console.error("Analysis failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-blue-600">Manual Water Quality Analysis</h1>
      <p className="text-lg text-gray-700 mt-2">Enter parameters to analyze using the ML model.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {Object.keys(formData).map((key) => (
          <div key={key}>
            <label className="block font-medium text-gray-700">{key.replace(/_/g, " ")}</label>
            <input
              type="text"
              name={key}
              value={formData[key]}
              onChange={handleChange}
              className="w-full p-2 border rounded-md"
              placeholder={`Enter ${key}`}
            />
          </div>
        ))}
      </div>

      <button
        onClick={analyzeWaterQuality}
        disabled={loading}
        className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
      >
        {loading ? "Analyzing..." : "Analyze Water Quality"}
      </button>

      {result && (
        <div className="mt-6 bg-white p-4 rounded shadow text-lg">
          <p><strong>Bacteria Level:</strong> {result.bacteria.toFixed(2)}</p>
          <p>
            <strong>Potability:</strong>{" "}
            <span className={result.potability ? "text-green-500" : "text-red-500"}>
              {result.potability ? "✅ Potable" : "❌ Not Potable"}
            </span>
          </p>
          <p>
            <strong>Bacteria Safety:</strong>{" "}
            <span className={result.harmful ? "text-red-500" : "text-green-500"}>
              {result.harmful ? "❌ Harmful" : "✅ Safe"}
            </span>
          </p>
        </div>
      )}
    </div>
  );
};

export default ManualAnalysis;
