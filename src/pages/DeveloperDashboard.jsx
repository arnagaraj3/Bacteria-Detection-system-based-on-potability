import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DeveloperSidebar from "../components/DeveloperSidebar";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";

const COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#00C49F"];

const DeveloperDashboard = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [recordCount, setRecordCount] = useState(0);
  const [summaryData, setSummaryData] = useState([]);
  const [loading, setLoading] = useState(true);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  useEffect(() => {
    // Fetch record count
    fetch("http://localhost:5000/get-water-data")
      .then((res) => res.json())
      .then((data) => {
        setRecordCount(data.length);
      })
      .catch((error) => console.error("Error fetching data:", error));

    // Fetch water body summary
    fetch("http://localhost:5000/water-body-summary")
      .then((res) => res.json())
      .then((data) => {
        setSummaryData(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching summary:", error);
        setLoading(false);
      });
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-100 text-gray-900 dark:bg-gray-900 dark:text-white">
      <DeveloperSidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      <div className={`flex-1 p-6 transition-all duration-300 ${isSidebarOpen ? "ml-64" : "ml-0"}`}>
        <h1 className="text-3xl font-bold text-purple-600 dark:text-purple-400">Developer Dashboard</h1>
        <p className="text-gray-700 dark:text-gray-300 mt-2">Manage water quality data.</p>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow p-4">
            <h2 className="text-xl font-semibold">📊 Total Records</h2>
            {loading ? (
              <p className="text-sm text-gray-500">Loading...</p>
            ) : (
              <p className="text-3xl font-bold mt-2 text-blue-500">{recordCount}</p>
            )}
          </div>

          <button
            onClick={() => navigate("/developer-add")}
            className="bg-green-500 hover:bg-green-600 text-white font-semibold py-3 rounded-2xl shadow transition"
          >
            ➕ Add New Data
          </button>

          <button
            onClick={() => navigate("/developer-modify")}
            className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 rounded-2xl shadow transition"
          >
            ✏️ Modify Data
          </button>

          <button
            onClick={() => navigate("/developer-delete")}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 rounded-2xl shadow transition"
          >
            🗑️ Delete Data
          </button>
        </div>

        {/* Pie Chart Section */}
        <div className="mt-10 bg-white dark:bg-gray-800 rounded-2xl shadow p-6">
          <h2 className="text-2xl font-semibold mb-4 text-purple-600 dark:text-purple-400">
            Water Body Distribution
          </h2>
          {loading ? (
            <p>Loading chart...</p>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={summaryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  label
                >
                  {summaryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeveloperDashboard;
