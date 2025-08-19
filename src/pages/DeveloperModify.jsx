import { useState } from "react";
import RecordSearchEngine from "../components/RecordSearchEngine";

const DeveloperModify = () => {
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [formData, setFormData] = useState(null);
  const [message, setMessage] = useState("");

  const handleSelectRecord = (record) => {
    setSelectedRecord(record);
    setFormData({
      water_body: record.water_body,
      ph: record.ph,
      turbidity_ntu: record.turbidity_ntu,
      temperature_c: record.temperature_c,
    });
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleModify = async () => {
    if (!selectedRecord) return;

    const payload = {
      water_body: formData.water_body,
      ph: parseFloat(formData.ph),
      turbidity_ntu: parseFloat(formData.turbidity_ntu),
      temperature_c: parseFloat(formData.temperature_c),
    };

    try {
      const res = await fetch(`http://localhost:5000/update-water-data/${selectedRecord._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await res.json();
      setMessage(result.message || "Update successful");
      setSelectedRecord(null);
      setFormData(null);
    } catch (err) {
      console.error("Update error:", err);
      setMessage("❌ Error updating data.");
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white">
      <h1 className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-6">Modify Water Quality Record</h1>

      {/* 🔍 Search Engine */}
      <RecordSearchEngine onSelectRecord={handleSelectRecord} />

      {/* ✏️ Edit Section */}
      {formData && (
        <div className="mt-8 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md w-full max-w-xl mx-auto">
          <h2 className="text-xl font-semibold mb-4">Modify Selected Record</h2>

          <input
            type="text"
            name="water_body"
            value={formData.water_body}
            onChange={handleChange}
            placeholder="Water Body"
            className="w-full p-2 border rounded mb-2 dark:bg-gray-700"
          />

          <input
            type="number"
            name="ph"
            value={formData.ph}
            onChange={handleChange}
            placeholder="pH"
            className="w-full p-2 border rounded mb-2 dark:bg-gray-700"
          />

          <input
            type="number"
            name="turbidity_ntu"
            value={formData.turbidity_ntu}
            onChange={handleChange}
            placeholder="Turbidity"
            className="w-full p-2 border rounded mb-2 dark:bg-gray-700"
          />

          <input
            type="number"
            name="temperature_c"
            value={formData.temperature_c}
            onChange={handleChange}
            placeholder="Temperature (°C)"
            className="w-full p-2 border rounded mb-2 dark:bg-gray-700"
          />

          <button
            onClick={handleModify}
            className="mt-4 p-3 bg-yellow-500 text-white rounded w-full hover:bg-yellow-600"
          >
            ✏️ Update Record
          </button>
        </div>
      )}

      {message && <p className="text-center mt-4 text-green-600 dark:text-green-400">{message}</p>}
    </div>
  );
};

export default DeveloperModify;
