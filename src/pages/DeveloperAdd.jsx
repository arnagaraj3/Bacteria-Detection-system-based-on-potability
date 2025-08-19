import { useState } from "react";

const DeveloperAdd = () => {
  const [data, setData] = useState({
    water_body: "",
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
    bacteria_cfu_100ml: "",
    potability: "",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "potability") {
      if (value === "" || value === "0" || value === "1") {
        setData({ ...data, [name]: value });
      }
    } else if (name === "water_body") {
      setData({ ...data, [name]: value });
    } else {
      if (value === "" || (!isNaN(value) && parseFloat(value) >= 0)) {
        setData({ ...data, [name]: value });
      }
    }
  };

  const handleSubmit = async () => {
    // Validate all fields are filled
    for (const key in data) {
      if (data[key] === "") {
        setMessage(`❌ Please fill out ${key.replaceAll("_", " ")}`);
        return;
      }
    }
  
    const payload = {};
    for (const key in data) {
      payload[key] =
        key === "water_body"
          ? data[key]
          : key === "potability"
          ? parseInt(data[key])
          : parseFloat(data[key]);
    };
  
    console.log("Sending payload:", payload);
  
    try {
      const response = await fetch("http://localhost:5000/add-water-data", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
  
      const text = await response.text();
      const result = text ? JSON.parse(text) : {};
  
      if (response.ok) {
        setMessage("✅ Data added successfully!");
        setData({
          water_body: "",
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
          bacteria_cfu_100ml: "",
          potability: "",
        });
      } else {
        setMessage("❌ Error: " + (result.message || result.error || "Invalid data."));
      }
    } catch (error) {
      console.error("Error adding data:", error);
      setMessage("❌ Server error");
    }
  };  

  const waterBodies = ["Reservoir", "River", "Lake", "Ocean", "Pond"];

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-gray-900 dark:bg-gray-900 dark:text-white p-6">
      <h1 className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-6">
        Add New Data
      </h1>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md w-full max-w-2xl space-y-4">
        {/* Water body dropdown */}
        <select
          name="water_body"
          value={data.water_body}
          onChange={handleChange}
          className="w-full p-2 border rounded dark:bg-gray-700"
        >
          <option value="">Select Water Body</option>
          {waterBodies.map((body) => (
            <option key={body} value={body}>
              {body}
            </option>
          ))}
        </select>

        {/* Inputs */}
        {Object.entries(data).map(([key, value]) =>
          key === "water_body" ? null : (
            <input
              key={key}
              type="number"
              name={key}
              step="any"
              min={key === "potability" ? 0 : "0.00001"}
              max={key === "potability" ? 1 : undefined}
              placeholder={key.replaceAll("_", " ").toUpperCase()}
              value={value}
              className="w-full p-2 border rounded dark:bg-gray-700"
              onChange={handleChange}
            />
          )
        )}

        <button
          className="mt-4 p-3 bg-blue-500 text-white rounded w-full hover:bg-blue-700"
          onClick={handleSubmit}
        >
          ➕ Add Data
        </button>

        {message && (
          <p className="text-sm text-center mt-2">{message}</p>
        )}
      </div>
    </div>
  );
};

export default DeveloperAdd;
