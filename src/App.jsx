import React, { useState, useMemo, useRef } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { 
  LayoutDashboard, Upload, FileText, AlertCircle, CheckCircle, TrendingUp, Store
} from 'lucide-react';

export default function App() {
  const [data, setData] = useState([]);
  const fileInputRef = useRef(null);

  // --- CSV PARSER ---
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const rows = text.split('\n').map(row => row.split(','));
      const headers = rows[0].map(h => h.replace(/^"|"$/g, '').trim());
      
      const parsedData = [];
      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];
        if (row.length < 5) continue;
        const obj = {};
        
        // Simple Mapper
        headers.forEach((h, idx) => {
          const val = row[idx] ? row[idx].replace(/^"|"$/g, '').trim() : '';
          if (h === 'Store Name') obj.store_name = val;
          if (h === 'AM') obj.am = val;
          if (h === '%' || h === 'Score') obj.score_final = parseFloat(val) || 0;
          if (h === 'Final Grade') obj.grade = val;
          // Add other fields as needed based on your CSV columns
        });
        
        if (obj.store_name) parsedData.push(obj);
      }
      setData(parsedData);
    };
    reader.readAsText(file);
  };

  // --- METRICS ---
  const totalAudits = data.length;
  const avgScore = totalAudits ? (data.reduce((a, c) => a + c.score_final, 0) / totalAudits).toFixed(1) : 0;
  
  // Grade Distribution
  const gradeCounts = data.reduce((acc, curr) => {
    acc[curr.grade] = (acc[curr.grade] || 0) + 1;
    return acc;
  }, {});
  const pieData = Object.keys(gradeCounts).map(key => ({ name: key, value: gradeCounts[key] }));
  const COLORS = { 'A': '#22c55e', 'B': '#eab308', 'C': '#f97316', 'D': '#ef4444' };

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* HEADER */}
        <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <LayoutDashboard className="text-blue-600"/> Audit Dashboard
            </h1>
            <p className="text-gray-500">Upload your CSV to visualize performance</p>
          </div>
          <div>
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" accept=".csv" />
            <button onClick={() => fileInputRef.current.click()} className="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold hover:bg-blue-700 flex items-center gap-2">
              <Upload className="w-5 h-5"/> Upload CSV
            </button>
          </div>
        </div>

        {/* CONTENT */}
        {data.length === 0 ? (
          <div className="text-center p-12 bg-white rounded-xl border-2 border-dashed border-gray-300">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4"/>
            <h3 className="text-xl font-bold text-gray-400">No Data Loaded</h3>
            <p className="text-gray-400">Please upload your "Store Audit Raw" CSV file.</p>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in">
            {/* KPI CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <p className="text-gray-500 uppercase text-xs font-bold">Total Audits</p>
                <h3 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                  <Store className="w-6 h-6 text-blue-500"/> {totalAudits}
                </h3>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <p className="text-gray-500 uppercase text-xs font-bold">Network Score</p>
                <h3 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-amber-500"/> {avgScore}%
                </h3>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <p className="text-gray-500 uppercase text-xs font-bold">Critical Grades (C/D)</p>
                <h3 className="text-3xl font-bold text-red-600 flex items-center gap-2">
                  <AlertCircle className="w-6 h-6"/> {(gradeCounts['C']||0) + (gradeCounts['D']||0)}
                </h3>
              </div>
            </div>

            {/* CHARTS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border">
                <h3 className="font-bold mb-4 text-gray-700">Grade Distribution</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label>
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#8884d8'} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm border h-96 overflow-auto">
                <h3 className="font-bold mb-4 text-gray-700 sticky top-0 bg-white">Store List</h3>
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-2 text-left">Store</th>
                      <th className="p-2">Score</th>
                      <th className="p-2">Grade</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((row, i) => (
                      <tr key={i} className="border-b">
                        <td className="p-2">{row.store_name}</td>
                        <td className="p-2 font-bold">{row.score_final}%</td>
                        <td className="p-2"><span className={`px-2 py-1 rounded text-xs font-bold ${row.grade === 'D' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>{row.grade}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}