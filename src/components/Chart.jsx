import React from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";

const COLORS = ["#00C49F", "#FF8042", "#FFBB28", "#0088FE", "#FF6384", "#36A2EB"];

const Chart = ({ potabilityStats, waterTypeStats, bacteriaStats, chartPrefix = "" }) => {
  return (
    <div className="mt-10 space-y-10">
      {/* Potability Bar Chart */}
      {potabilityStats.length > 0 && (
        <div id={`${chartPrefix}potabilityChart`} className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Water Potability Overview</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={potabilityStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#00C49F" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Water Type Pie Chart */}
      {waterTypeStats.length > 0 && (
        <div id={`${chartPrefix}waterTypeChart`} className="bg-white p-6 rounded-lg shadow-md">
          {chartPrefix === "batch-" && (
            <h1 className="text-xl font-semibold text-gray-800 mb-2">BATCH DATA PROCESSING</h1>
          )}
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Water Type Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={waterTypeStats}
                dataKey="value"
                nameKey="name"
                outerRadius={120}
                label
              >
                {waterTypeStats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Harmful Bacteria Bar Chart */}
      {bacteriaStats.length > 0 && (
        <div id={`${chartPrefix}bacteriaChart`} className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Harmful Bacteria Overview</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={bacteriaStats}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#FF8042" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default Chart;
