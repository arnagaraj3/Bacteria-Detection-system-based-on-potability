import { useState } from "react";

const Outliers = () => {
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
    solids_ppm: { min: 1, max: 5000 },
  };

  const [formData, setFormData] = useState({
    ph: "",
    turbidity_ntu: "",
    temperature_c: "",
    dissolved_oxygen_mgl: "",
    conductivity_us: "",
    organic_carbon_mgl: "",
    ammonia_mgl: "",
    nitrates_mgl: "",
    nitrites_mgl: "",
    sulfate_mgl: "",
    solids_ppm: "",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (inputRestrictions[name]) {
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
    for (const key in formData) {
      if (formData[key]) {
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

    const features = Object.values(formData).map((val) => parseFloat(val) || 0);
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/detect-outliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ features }),
      });

      const data = await res.json();
      setResult(data.outlier ? "❌ Outlier Detected" : "✅ Sample is Normal");
    } catch (err) {
      setResult("Error during detection.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 text-black">
      <h1 className="text-3xl font-bold text-red-600">Outlier Detection</h1>
      <p className="text-blue-500 mt-2">
        Identify if a water sample has abnormal quality metrics.
      </p>
      <div className="mt-6 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Enter Parameters</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Object.keys(formData).map((key) => (
            <div key={key}>
              <label className="block mb-1 text-gray-600 dark:text-gray-300">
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
          className="mt-6 w-full bg-red-600 text-white p-3 rounded hover:bg-red-700"
        >
          {loading ? "Checking..." : "Check for Outliers"}
        </button>
        {result && (
          <p className="mt-4 text-lg font-semibold text-center text-red-500">
            Result: {result}
          </p>
        )}
      </div>
    </div>
  );
};

export default Outliers;