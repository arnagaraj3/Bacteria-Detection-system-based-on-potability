import { useState } from "react";
import { jsPDF } from "jspdf";

const Classification = () => {
  // Define input restrictions based on the provided data
  const inputRestrictions = {
    pH: { min: 1, max: 14 },
    Turbidity: { min: 0.5, max: 100 },
    Temperature: { min: 0.0, max: 35.0 },
    Dissolved_Oxygen: { min: 1.0, max: 100.0 },
    Conductivity: { min: 1, max: 1500 },
    Organic_Carbon: { min: 0.1, max: 10.0 },
    Ammonia: { min: 0.0, max: 10.0 },
    Nitrates: { min: 0.0, max: 50.0 },
    Nitrites: { min: 0.0, max: 5.0 },
    Sulfate: { min: 0.01, max: 500.0 },
    Solids: { min: 1, max: 5000 }
  };

  const [formData, setFormData] = useState({
    water_body: "",
    pH: "",
    Turbidity: "",
    Temperature: "",
    Dissolved_Oxygen: "",
    Conductivity: "",
    Organic_Carbon: "",
    Ammonia: "",
    Nitrates: "",
    Nitrites: "",
    Sulfate: "",
    Solids: "",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const waterBodyEncoding = {
    Ocean: 0,
    River: 1,
    Lake: 2,
    Reservoir: 3,
    Pond: 4,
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

  const handleSubmit = async () => {
    // Validate all fields before submission
    for (const key in formData) {
      if (key !== "water_body" && formData[key]) {
        const numValue = parseFloat(formData[key]);
        if (inputRestrictions[key]) {
          const { min, max } = inputRestrictions[key];
          if (numValue < min || numValue > max) {
            alert(`${key.replace(/_/g, " ")} must be between ${min} and ${max}`);
            return;
          }
        }
      }
    }

    const features = [
      waterBodyEncoding[formData.water_body] ?? 0,
      parseFloat(formData.pH) || 0,
      parseFloat(formData.Turbidity) || 0,
      parseFloat(formData.Temperature) || 0,
      parseFloat(formData.Dissolved_Oxygen) || 0,
      parseFloat(formData.Conductivity) || 0,
      parseFloat(formData.Organic_Carbon) || 0,
      parseFloat(formData.Ammonia) || 0,
      parseFloat(formData.Nitrates) || 0,
      parseFloat(formData.Nitrites) || 0,
      parseFloat(formData.Sulfate) || 0,
      parseFloat(formData.Solids) || 0,
    ];

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/predict-potability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features }),
      });
      const data = await res.json();
      setResult(data.potability ? "✅ Potable" : "❌ Not Potable");
    } catch (err) {
      setResult("Error during classification.");
    } finally {
      setLoading(false);
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const date = new Date().toLocaleString();

    doc.setFontSize(18);
    doc.text("Water Potability Classification Report", 10, 10);

    doc.setFontSize(12);
    doc.text(`Generated: ${date}`, 10, 20);

    doc.setFontSize(14);
    doc.text("Input Parameters:", 10, 35);

    let yOffset = 45;
    Object.entries(formData).forEach(([key, value]) => {
      doc.text(`${key.replace(/_/g, " ")}: ${value || "N/A"}`, 10, yOffset);
      yOffset += 8;
    });

    doc.setFontSize(14);
    doc.text("Classification Result:", 10, yOffset + 10);
    doc.setFontSize(12);
    doc.text(`Result: ${result || "N/A"}`, 10, yOffset + 20);

    doc.save("classification_report.pdf");
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-blue-600">Classification</h1>
      <p className="text-lg text-gray-700 mt-2">
        This page will predict if the water is potable or not using machine learning.
      </p>

      <div className="mt-6 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">Enter Parameters</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-600 dark:text-gray-300 mb-1">Water Body</label>
            <select
              name="water_body"
              value={formData.water_body}
              onChange={handleChange}
              className="w-full p-2 border rounded dark:bg-gray-700"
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
                <label className="block text-gray-600 dark:text-gray-300 mb-1">
                  {key.replace(/_/g, " ")}
                  {inputRestrictions[key] && (
                    <span className="text-xs text-gray-500 dark:text-gray-400 ml-1">
                      ({inputRestrictions[key].min} - {inputRestrictions[key].max})
                    </span>
                  )}
                </label>
                <input
                  type="number"
                  name={key}
                  value={formData[key]}
                  onChange={handleChange}
                  className="w-full p-2 border rounded dark:bg-gray-700"
                  placeholder={`Enter ${key}`}
                  min={inputRestrictions[key]?.min}
                  max={inputRestrictions[key]?.max}
                  step="any"
                />
              </div>
            ))}
        </div>

        <button
          onClick={handleSubmit}
          className="mt-6 w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700"
        >
          {loading ? "Predicting..." : "Predict Potability"}
        </button>

        {result && (
          <>
            <p className="mt-4 text-lg font-semibold text-center">
              Result: <span className={result.includes("Potable") ? "text-green-500" : "text-red-500"}>{result}</span>
            </p>

            <button
              onClick={generatePDF}
              className="mt-6 w-full bg-green-600 text-white p-3 rounded hover:bg-green-700"
            >
              Download Classification Report
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Classification;