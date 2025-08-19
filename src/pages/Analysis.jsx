import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Analysis = () => {
  const [dataUploaded, setDataUploaded] = useState(false);
  const [manualInput, setManualInput] = useState(false);
  const [downloadLink, setDownloadLink] = useState("");
  const [formData, setFormData] = useState({
    water_body: "",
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

  // Define input restrictions based on the provided data
  const inputRestrictions = {
    pH: { min: 1, max: 14 },
    Turbidity_NTU: { min: 0.5, max: 100 },
    Temperature_C: { min: 0.0, max: 35.0 },
    Dissolved_Oxygen_mgL: { min: 1.0, max: 100.0 },
    Conductivity_uS: { min: 1, max: 1500 },
    Organic_Carbon_mgL: { min: 0.1, max: 10.0 },
    Ammonia_mgL: { min: 0.0, max: 10.0 },
    Nitrates_mgL: { min: 0.0, max: 50.0 },
    Nitrites_mgL: { min: 0.0, max: 5.0 },
    Sulfate_mgL: { min: 0.01, max: 500.0 },
    Solids_ppm: { min: 1, max: 5000 }
  };

  const navigate = useNavigate();

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file && file.name.endsWith(".csv")) {
      setDataUploaded(true);
      setManualInput(false);
      setDownloadLink(""); // clear previous download link
    } else {
      alert("Please upload a valid CSV file.");
    }
  };

  const handleBatchAnalyze = async () => {
    const fileInput = document.querySelector('input[type="file"]');
    const file = fileInput.files[0];
    if (!file) {
      alert("Please upload a CSV file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("http://localhost:5000/upload-batch-analyze", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      alert("✅ Analysis done. Scroll down to download your results.");

      localStorage.setItem("batchSummary", JSON.stringify(result.summary)); // ✅ persist for reports
      setDownloadLink(`http://localhost:5000${result.download_url}`); // 📎 set download link

      console.log("Water Body Distribution:", result.summary.water_bodies);
      console.log("Potability Counts:", result.summary.potability);
    } catch (error) {
      console.error("Batch analysis failed:", error);
      alert("❌ Error analyzing uploaded file.");
    }
  };

  const toggleManualInput = () => {
    setManualInput(!manualInput);
    setDataUploaded(false);
    setDownloadLink("");
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // For numeric fields, enforce min-max restrictions
    if (name !== "water_body" && inputRestrictions[name]) {
      const numValue = parseFloat(value);
      if (value && !isNaN(numValue)) {
        const { min, max } = inputRestrictions[name];
        if (numValue < min) {
          alert(`${name.replace(/_/g, " ")} must be at least ${min}`);
          return;
        }
        if (numValue > max) {
          alert(`${name.replace(/_/g, " ")} must be at most ${max}`);
          return;
        }
      }
    }
    
    setFormData({ ...formData, [name]: value });
  };

  const waterBodyEncoding = {
    Ocean: 0,
    River: 1,
    Lake: 2,
    Reservoir: 3,
    Pond: 4,
  };

  const runFullAnalysis = async () => {
    const requiredFields = [
      "water_body",
      "pH", "Turbidity_NTU", "Temperature_C", "Dissolved_Oxygen_mgL",
      "Conductivity_uS", "Organic_Carbon_mgL", "Ammonia_mgL", "Nitrates_mgL",
      "Nitrites_mgL", "Sulfate_mgL", "Solids_ppm"
    ];

    for (let field of requiredFields) {
      if (!formData[field]) {
        alert(`Please fill in the ${field.replace(/_/g, " ")}`);
        return;
      }
    }

    const features = [
      waterBodyEncoding[formData.water_body] ?? 0,
      parseFloat(formData.pH) || 0,
      parseFloat(formData.Turbidity_NTU) || 0,
      parseFloat(formData.Temperature_C) || 0,
      parseFloat(formData.Dissolved_Oxygen_mgL) || 0,
      parseFloat(formData.Conductivity_uS) || 0,
      parseFloat(formData.Organic_Carbon_mgL) || 0,
      parseFloat(formData.Ammonia_mgL) || 0,
      parseFloat(formData.Nitrates_mgL) || 0,
      parseFloat(formData.Nitrites_mgL) || 0,
      parseFloat(formData.Sulfate_mgL) || 0,
      parseFloat(formData.Solids_ppm) || 0,
    ];

    const payload = {
      features,
      water_body: formData.water_body,
    };

    try {
      const res = await fetch("http://localhost:5000/full-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (result.predicted_bacteria === 640) {
        alert("⚠️ The analysis result seems abnormal. Please check input data.");
      } else {
        alert(`✅ Bacteria: ${result.predicted_bacteria.toFixed(2)}\nPotability: ${result.potability ? "Yes" : "No"}`);
      }

      await fetch("http://localhost:5000/log-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          predicted_bacteria: result.predicted_bacteria,
          potability: result.potability,
          bacteria_harmful: result.bacteria_harmful,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch (error) {
      console.error("Full analysis failed:", error);
      alert("❌ Error running analysis. Please try again.");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-green-600">Water Quality Analysis</h1>
      <p className="text-lg text-gray-700 mt-2">Upload your water quality data or enter values manually.</p>

      <div className="mt-4">
        <input
          type="file"
          accept=".csv"
          onChange={handleFileUpload}
          className="p-2 border rounded-md"
        />
        <button
          onClick={handleBatchAnalyze}
          disabled={!dataUploaded}
          className={`mt-2 ml-4 p-2 text-white rounded ${
            dataUploaded ? "bg-indigo-600 hover:bg-indigo-700" : "bg-gray-400 cursor-not-allowed"
          }`}
        >
          Run File Analysis
        </button>

        {downloadLink && (
          <a
            href={downloadLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 block bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            Download Processed CSV
          </a>
        )}
      </div>

      <div className="mt-4">
        <button
          onClick={toggleManualInput}
          className="p-2 bg-gray-700 text-white rounded-lg hover:bg-gray-800"
        >
          {manualInput ? "Cancel Manual Input" : "Enter Data Manually"}
        </button>
      </div>

      {manualInput && (
        <div className="mt-6 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold text-gray-700">Enter Water Quality Parameters</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-black">
            <div>
              <label className="block font-medium text-gray-700">Water Body</label>
              <select
                name="water_body"
                value={formData.water_body}
                onChange={handleChange}
                className="w-full p-2 border rounded-md"
              >
                <option value="">Select Water Body</option>
                <option value="Ocean">Ocean</option>
                <option value="River">River</option>
                <option value="Lake">Lake</option>
                <option value="Reservoir">Reservoir</option>
                <option value="Pond">Pond</option>
              </select>
            </div>

            {Object.keys(formData)
              .filter((key) => key !== "water_body")
              .map((key) => (
                <div key={key}>
                  <label className="block font-medium text-gray-700">
                    {key.replace(/_/g, " ")}
                    {inputRestrictions[key] && (
                      <span className="text-xs text-gray-500 ml-1">
                        ({inputRestrictions[key].min} - {inputRestrictions[key].max})
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    name={key}
                    value={formData[key]}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-md"
                    placeholder={`Enter ${key}`}
                    min={inputRestrictions[key]?.min}
                    max={inputRestrictions[key]?.max}
                    step="any"
                  />
                </div>
              ))}
          </div>

          <button
            onClick={runFullAnalysis}
            className="mt-6 p-3 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 w-full"
          >
            Run Full Analysis & Log
          </button>
        </div>
      )}

      {(dataUploaded || manualInput) && (
        <div className="mt-6">
          <h2 className="text-xl font-bold">Select Analysis Method:</h2>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <button
              onClick={() => navigate("/classification")}
              className="p-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
            >
              Classification
            </button>
            <button
              onClick={() => navigate("/clustering")}
              className="p-4 bg-green-500 text-white rounded-lg hover:bg-green-600"
            >
              Clustering
            </button>
            <button
              onClick={() => navigate("/outliers")}
              className="p-4 bg-red-500 text-white rounded-lg hover:bg-red-600"
            >
              Outlier Detection
            </button>
            <button
              onClick={() => navigate("/association")}
              className="p-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
            Association Rule Mining
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analysis;