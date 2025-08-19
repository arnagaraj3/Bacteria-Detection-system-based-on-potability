import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

const COLORS = {
  Potable: "#00C49F",
  "Non-Potable": "#FF4C4C",
};

const StatsChart = ({ potabilitySummary = {} }) => {
  // Convert potability object to chart data
  const data = Object.entries(potabilitySummary).map(([label, value]) => ({
    type: label,
    count: value,
  }));

  return (
    <div className="bg-white p-4 rounded-lg shadow-md mt-10">
      <h2 className="text-xl font-bold mb-4">Batch Potability Overview</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="type" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="count" fill="#00C49F">
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[entry.type] || "#8884d8"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StatsChart;
