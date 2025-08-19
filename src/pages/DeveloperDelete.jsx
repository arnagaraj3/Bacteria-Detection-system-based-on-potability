import { useState } from "react";
import RecordSearchEngine from "../components/RecordSearchEngine";

const DeveloperDelete = () => {
  const [message, setMessage] = useState("");

  const handleDelete = async (record) => {
    const confirmed = window.confirm(`Are you sure you want to delete:\n${record.water_body} (pH: ${record.ph})?`);
    if (!confirmed) return;

    try {
      const res = await fetch(`http://localhost:5000/delete-water-data/${record._id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      setMessage(result.message || "Record deleted.");
    } catch (err) {
      console.error("Delete failed:", err);
      setMessage("❌ Error deleting record.");
    }
  };

  return (
    <div className="min-h-screen p-6 bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white">
      <h1 className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-6">
        Delete Water Quality Record
      </h1>

      {/* 🔍 Search & Filter */}
      <RecordSearchEngine
        onSelectRecord={handleDelete}
        readOnly={false} // Show Select buttons
      />

      {message && (
        <p className="text-sm text-center mt-6 text-green-600 dark:text-green-400">{message}</p>
      )}
    </div>
  );
};

export default DeveloperDelete;
