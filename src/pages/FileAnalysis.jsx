import React, { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

const FileAnalysis = () => {
  const [data, setData] = useState([]);
  const [isSafe, setIsSafe] = useState(null);
  const [avgBacteriaLevel, setAvgBacteriaLevel] = useState(null);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const text = e.target.result;
      const parsedData = text
        .split("\n")
        .slice(1)
        .map((row, index) => {
          const [day, bacteriaLevel] = row.split(",");
          return { day: `Day ${index + 1}`, bacteriaLevel: parseFloat(bacteriaLevel) };
        });

      setData(parsedData);
      analyzeWaterQuality(parsedData);
    };

    reader.readAsText(file);
  };

  const analyzeWaterQuality = async (parsedData) => {
    const avg = parsedData.reduce((sum, sample) => sum + sample.bacteriaLevel, 0) / parsedData.length;
    const safe = avg < 10;

    setAvgBacteriaLevel(avg);
    setIsSafe(safe);

    // ✅ Log to backend
    try {
      await fetch("http://localhost:5000/log-bacteria-file-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: parsedData,
          averageBacteriaLevel: avg,
          isSafe: safe,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch (err) {
      console.error("Error logging file analysis:", err);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-blue-600">Upload File for Analysis</h1>
      <input
        type="file"
        onChange={handleFileUpload}
        className="mt-4 p-2 border rounded-md"
        accept=".csv"
      />

      {data.length > 0 && (
        <div className="mt-6 bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-bold text-gray-700">Bacteria Level Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="bacteriaLevel" stroke="#8884d8" />
              {avgBacteriaLevel !== null && (
                <ReferenceLine
                  y={avgBacteriaLevel}
                  label={`Avg: ${avgBacteriaLevel.toFixed(2)}`}
                  stroke="red"
                  strokeDasharray="3 3"
                />
              )}
            </LineChart>
          </ResponsiveContainer>

          <p className={`mt-4 text-lg font-bold ${isSafe ? "text-green-500" : "text-red-500"}`}>
            Water is {isSafe ? "Safe ✅" : "Not Safe ❌"}
          </p>

          {avgBacteriaLevel !== null && (
            <p className="text-gray-600 mt-2">Average Bacteria Level: {avgBacteriaLevel.toFixed(2)}</p>
          )}
        </div>
      )}
    </div>
  );
};

export default FileAnalysis;
