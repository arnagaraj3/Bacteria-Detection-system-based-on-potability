import React, { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";
import Chart from "../components/Chart";

const Reports = () => {
  const [summary, setSummary] = useState({
    total: 0,
    safe: 0,
    unsafe: 0,
    harmful_bacteria: [],
    water_types: [],
    potabilityData: [],
    bacteriaData: [],
    clusteringResults: {},
    classificationResults: {},
  });

  const [batchSummary, setBatchSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await fetch("http://localhost:5000/user-dashboard-summary");
        if (!response.ok) throw new Error("Failed to fetch summary data");
        const data = await response.json();

        const potabilityData = [
          { name: "Safe", value: data.safe || 0 },
          { name: "Unsafe", value: data.unsafe || 0 },
        ];

        const bacteriaData = (data.harmful_bacteria || []).map((b) => ({
          name: b,
          value: 1,
        }));

        const waterTypesData = (data.water_types || []).map((wt) => ({
          name: wt.type || "Unknown",
          value: wt.count || 0,
        }));

        setSummary({
          total: data.total,
          safe: data.safe,
          unsafe: data.unsafe,
          harmful_bacteria: data.harmful_bacteria || [],
          water_types: waterTypesData,
          potabilityData,
          bacteriaData,
          clusteringResults: data.clusteringResults || {},
          classificationResults: data.classificationResults || {},
        });

        const storedBatch = localStorage.getItem("batchSummary");
        if (storedBatch) {
          setBatchSummary(JSON.parse(storedBatch));
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, []);

  const captureChartsToPDF = async (doc, chartPrefix, title, initialYOffset) => {
    let yOffset = initialYOffset;
  
    const chartIds = [
      { id: `${chartPrefix}potabilityChart`, title: "Water Potability Overview" },
      { id: `${chartPrefix}bacteriaChart`, title: "Harmful Bacteria Distribution" },
      { id: `${chartPrefix}waterTypeChart`, title: "Water Type Distribution" },
    ];
  
    doc.setFontSize(18).text(title, 10, yOffset);
    yOffset += 10;
  
    for (let chart of chartIds) {
      const element = document.getElementById(chart.id);
      if (element) {
        if (yOffset > 220) {
          doc.addPage();
          yOffset = 20;
        }
        doc.setFontSize(14).text(chart.title, 10, yOffset);
        yOffset += 5;
        const canvas = await html2canvas(element, { scale: 2 });
        const imgData = canvas.toDataURL("image/png");
        doc.addImage(imgData, "PNG", 10, yOffset + 5, 180, 90);
        yOffset += 105;
      }
    }
  
    return yOffset;
  };
  

  const generateIndividualPDF = async () => {
    const doc = new jsPDF();
    const date = new Date().toLocaleString();
    let yOffset = 10;
  
    doc.setFontSize(18).text("Individual Water Quality Report", 10, yOffset);
    yOffset += 10;
  
    doc.setFontSize(12).text(`Generated: ${date}`, 10, yOffset);
    yOffset += 15;
  
    doc.setFontSize(14).text("Summary:", 10, yOffset);
    yOffset += 10;
    doc.setFontSize(12);
    doc.text(`- Total Test Cases: ${summary.total}`, 10, yOffset); yOffset += 10;
    doc.text(`- Safe Water Samples: ${summary.safe}`, 10, yOffset); yOffset += 10;
    doc.text(`- Contaminated Samples: ${summary.unsafe}`, 10, yOffset); yOffset += 10;
  
    const status = summary.safe >= summary.unsafe
      ? "✅ Overall Status: Water is Mostly Safe"
      : "❌ Overall Status: Water is Risky";
    doc.text(status, 10, yOffset); yOffset += 15;
  
    if (summary.harmful_bacteria.length > 0) {
      doc.setFontSize(14).text("Detected Harmful Bacteria:", 10, yOffset); yOffset += 10;
      doc.setFontSize(12);
      for (const b of summary.harmful_bacteria) {
        if (yOffset > 270) {
          doc.addPage();
          yOffset = 20;
        }
        doc.text(`- ${b}`, 10, yOffset); yOffset += 10;
      }
    }
  
    yOffset = await captureChartsToPDF(doc, "individual-", "Charts", yOffset);
    doc.save("individual_water_quality_report.pdf");
  };
  

  const generateBatchPDF = async () => {
    const doc = new jsPDF();
    const date = new Date().toLocaleString();
    let yOffset = 10;
  
    doc.setFontSize(18).text("Batch Water Quality Report", 10, yOffset);
    yOffset += 10;
  
    doc.setFontSize(12).text(`Generated: ${date}`, 10, yOffset);
    yOffset += 15;
  
    if (batchSummary) {
      doc.setFontSize(14).text("Summary:", 10, yOffset); yOffset += 10;
      doc.setFontSize(12);
      const total = Object.values(batchSummary.potability).reduce((a, b) => a + b, 0);
      doc.text(`- Total Samples: ${total}`, 10, yOffset); yOffset += 10;
      doc.text(`- Safe: ${batchSummary.potability?.Potable || 0}`, 10, yOffset); yOffset += 10;
      doc.text(`- Unsafe: ${batchSummary.potability?.["Non-Potable"] || 0}`, 10, yOffset); yOffset += 10;
  
      doc.text("Water Body Distribution:", 10, yOffset); yOffset += 10;
      for (const [key, val] of Object.entries(batchSummary.water_bodies)) {
        doc.text(`- ${key}: ${val}`, 10, yOffset); yOffset += 10;
      }
    }
  
    yOffset = await captureChartsToPDF(doc, "batch-", "Charts", yOffset);
    doc.save("batch_water_quality_report.pdf");
  };

  if (loading) return <div>Loading report data...</div>;
  if (error) return <div className="text-red-600">Error: {error}</div>;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold text-blue-600">Generate Reports</h1>

      {/* Individual Data Summary */}
      <div className="mt-6 bg-white p-6 rounded-lg shadow w-full max-w-2xl text-black">
        <h2 className="text-xl font-semibold">Individual Summary</h2>
        <p>Total Test Cases: <strong>{summary.total}</strong></p>
        <p>Safe Water Samples: <strong className="text-green-600">{summary.safe}</strong></p>
        <p>Contaminated Samples: <strong className="text-red-600">{summary.unsafe}</strong></p>
        {summary.harmful_bacteria.length > 0 && (
          <>
            <p className="mt-4 font-semibold">Harmful Bacteria Found:</p>
            <ul className="list-disc list-inside">
              {summary.harmful_bacteria.map((b, i) => <li key={i}>{b}</li>)}
            </ul>
          </>
        )}
      </div>

      {/* Individual Charts */}
      <div className="mt-4" id="individual-charts">
        <Chart
          potabilityStats={summary.potabilityData}
          waterTypeStats={summary.water_types}
          bacteriaStats={summary.bacteriaData}
          chartPrefix="individual-"
        />
        <button
          onClick={generateIndividualPDF}
          className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          📄 Download Individual Report
        </button>
      </div>

      {/* Batch Summary and Charts */}
      {batchSummary && (
        <div className="mt-10">
          <h2 className="text-xl font-bold text-blue-500 mb-2">Batch Upload Summary</h2>
          <div className="bg-gray-100 p-4 rounded mb-6 text-black">
            <p>Total Samples: <strong>{Object.values(batchSummary.potability).reduce((a, b) => a + b, 0)}</strong></p>
            <p>Safe Samples: <strong className="text-green-600">{batchSummary.potability.Potable || 0}</strong></p>
            <p>Unsafe Samples: <strong className="text-red-600">{batchSummary.potability["Non-Potable"] || 0}</strong></p>
            <p>Water Body Distribution:</p>
            <ul className="list-disc list-inside ml-4">
              {Object.entries(batchSummary.water_bodies).map(([type, count]) => (
                <li key={type}>{type}: <strong>{count}</strong></li>
              ))}
            </ul>
          </div>

          <Chart
            potabilityStats={Object.entries(batchSummary.potability).map(([name, value]) => ({ name, value }))}
            waterTypeStats={Object.entries(batchSummary.water_bodies).map(([name, value]) => ({ name, value }))}
            bacteriaStats={[]}  // You can pass batch bacteria data if needed
            chartPrefix="batch-"
          />

          <button
            onClick={generateBatchPDF}
            className="mt-6 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            📄 Download Batch Report
          </button>
        </div>
      )}
    </div>
  );
};

export default Reports;
