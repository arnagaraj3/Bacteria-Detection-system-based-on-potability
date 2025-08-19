import { useEffect, useState } from "react";

const waterBodies = ["Reservoir", "River", "Lake", "Ocean", "Pond"];

const RecordSearchEngine = ({ onSelectRecord, readOnly = false }) => {
  const [filters, setFilters] = useState({
    water_body: "",
    potability: "",
    phMin: "", phMax: "",
    temperatureMin: "", temperatureMax: "",
    turbidityMin: "", turbidityMax: ""
  });

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/get-water-data");
      const data = await res.json();

      const filtered = data.filter((entry) => {
        const matchesWaterBody = !filters.water_body || entry.water_body === filters.water_body;
        const matchesPotability = filters.potability === "" || entry.potability === parseInt(filters.potability);

        const inRange = (key, min, max) => {
          const value = entry[key];
          return (!min || value >= parseFloat(min)) && (!max || value <= parseFloat(max));
        };

        return (
          matchesWaterBody &&
          matchesPotability &&
          inRange("ph", filters.phMin, filters.phMax) &&
          inRange("temperature_c", filters.temperatureMin, filters.temperatureMax) &&
          inRange("turbidity_ntu", filters.turbidityMin, filters.turbidityMax)
        );
      });

      setResults(filtered.slice(0, 50));
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 bg-white dark:bg-gray-800 p-6 rounded-xl shadow mb-6">
        <select name="water_body" value={filters.water_body} onChange={handleChange} className="p-2 border rounded dark:bg-gray-700">
          <option value="">All Water Bodies</option>
          {waterBodies.map((w) => <option key={w} value={w}>{w}</option>)}
        </select>

        <select name="potability" value={filters.potability} onChange={handleChange} className="p-2 border rounded dark:bg-gray-700">
          <option value="">Any Potability</option>
          <option value="1">Potable</option>
          <option value="0">Not Potable</option>
        </select>

        <input type="number" name="phMin" placeholder="pH Min" value={filters.phMin} onChange={handleChange} className="p-2 border rounded dark:bg-gray-700" />
        <input type="number" name="phMax" placeholder="pH Max" value={filters.phMax} onChange={handleChange} className="p-2 border rounded dark:bg-gray-700" />

        <input type="number" name="temperatureMin" placeholder="Temp Min (°C)" value={filters.temperatureMin} onChange={handleChange} className="p-2 border rounded dark:bg-gray-700" />
        <input type="number" name="temperatureMax" placeholder="Temp Max (°C)" value={filters.temperatureMax} onChange={handleChange} className="p-2 border rounded dark:bg-gray-700" />

        <input type="number" name="turbidityMin" placeholder="Turbidity Min" value={filters.turbidityMin} onChange={handleChange} className="p-2 border rounded dark:bg-gray-700" />
        <input type="number" name="turbidityMax" placeholder="Turbidity Max" value={filters.turbidityMax} onChange={handleChange} className="p-2 border rounded dark:bg-gray-700" />
      </div>

      <button onClick={handleSearch} className="mb-6 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded">
        🔍 Search Records
      </button>

      {/* Results Table */}
      {loading ? <p>Loading...</p> : results.length > 0 ? (
        <div className="overflow-auto">
          <table className="table-auto w-full text-sm border-collapse border border-gray-400 dark:border-gray-700">
            <thead className="bg-gray-200 dark:bg-gray-700">
              <tr>
                {Object.keys(results[0]).map((key) => (
                  <th key={key} className="border px-2 py-1">{key}</th>
                ))}
                {!readOnly && <th className="border px-2 py-1">Action</th>}
              </tr>
            </thead>
            <tbody>
              {results.map((entry, idx) => (
                <tr key={idx} className={idx % 2 === 0 ? "bg-white dark:bg-gray-800" : "bg-gray-100 dark:bg-gray-900"}>
                  {Object.values(entry).map((val, i) => (
                    <td key={i} className="border px-2 py-1 text-center">{typeof val === "number" ? val.toFixed(2) : val}</td>
                  ))}
                  {!readOnly && (
                    <td className="border px-2 py-1 text-center">
                      <button onClick={() => onSelectRecord(entry)} className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded">
                        Select
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p>No results found.</p>}
    </div>
  );
};

export default RecordSearchEngine;
