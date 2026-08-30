import React, { useState, useEffect } from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Activity,
  Calendar,
  Sparkles,
  ShieldAlert,
  LifeBuoy,
  Download,
} from 'lucide-react';
import { ApiService } from '../services/api';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

export const AnalyticsPage: React.FC = () => {
  const [trends, setTrends] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [timeRange, setTimeRange] = useState<string>('30d');

  useEffect(() => {
    const loadAnalytics = async () => {
      setLoading(true);
      try {
        const data = await ApiService.getDashboardTrends();
        setTrends(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, [timeRange]);

  const COLORS = ['#0284C7', '#0A2540', '#0EA5E9', '#38BDF8', '#F59E0B', '#10B981'];

  const categoryData = trends?.categoryDistribution || [
    { name: 'Plastic Bottle', value: 420 },
    { name: 'Fishing Net', value: 310 },
    { name: 'Plastic Bag', value: 260 },
    { name: 'Rope & Cordage', value: 140 },
    { name: 'Metal / Drum', value: 85 },
    { name: 'Other', value: 69 },
  ];

  const riskData = trends?.riskDistribution || [
    { name: 'Critical (80-100)', count: 28, color: '#f43f5e' },
    { name: 'High (60-79)', count: 64, color: '#f97316' },
    { name: 'Medium (30-59)', count: 142, color: '#eab308' },
    { name: 'Low (0-29)', count: 320, color: '#10b981' },
  ];

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-sky-900/10">
        <div>
          <div className="flex items-center gap-2.5">
            <BarChart3 className="w-5 h-5 text-[#0284C7]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#0A1C30]">
              Environmental AI & Pollution Analytics
            </h1>
          </div>
          <p className="text-xs text-[#567394] mt-1">
            Statistical hydrodynamic modeling, seasonal debris surges, and recovery efficiency metrics
          </p>
        </div>

        {/* Time Filter */}
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#FFFFFF] border border-sky-900/15 shadow-xs">
          {['7d', '30d', '90d', '1y'].map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-3 py-1 rounded text-xs font-mono font-medium transition-colors ${
                timeRange === range
                  ? 'bg-[#0A2540] text-white font-semibold shadow-xs'
                  : 'text-[#567394] hover:text-[#0A1C30]'
              }`}
            >
              {range.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* 4 Summary Highlight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-1 shadow-xs">
          <span className="text-[11px] font-mono text-[#567394] uppercase font-semibold">Detection Density Index</span>
          <div className="text-2xl font-bold font-mono text-[#0A1C30]">42.8 / km²</div>
          <div className="text-[11px] text-rose-600 font-mono font-semibold">+14.2% vs prior month</div>
        </div>

        <div className="p-5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-1 shadow-xs">
          <span className="text-[11px] font-mono text-[#567394] uppercase font-semibold">Total Recovered Mass</span>
          <div className="text-2xl font-bold font-mono text-emerald-800">3,922 kg</div>
          <div className="text-[11px] text-emerald-700 font-mono font-semibold">94.8% mission fulfillment</div>
        </div>

        <div className="p-5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-1 shadow-xs">
          <span className="text-[11px] font-mono text-[#567394] uppercase font-semibold">Mean Response Latency</span>
          <div className="text-2xl font-bold font-mono text-[#0A1C30]">1.4 hrs</div>
          <div className="text-[11px] text-[#567394] font-mono font-semibold">Autonomous UAV & Skimmer</div>
        </div>

        <div className="p-5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-1 shadow-xs">
          <span className="text-[11px] font-mono text-[#567394] uppercase font-semibold">Ghost Gear Threat Intercepts</span>
          <div className="text-2xl font-bold font-mono text-rose-700">19 Nets</div>
          <div className="text-[11px] text-[#567394] font-mono font-semibold">100% fairways protected</div>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Time-Series Debris Inflow Chart */}
        <div className="p-5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0A1C30] uppercase tracking-wider font-mono">
              Temporal Debris Inflow Pattern
            </span>
            <span className="text-[10px] font-mono text-[#567394] font-semibold">Tidal / Monsoon Correlated</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends?.weeklyDetections || []}>
                <defs>
                  <linearGradient id="colorInflow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284C7" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0284C7" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#567394" fontSize={11} tickLine={false} />
                <YAxis stroke="#567394" fontSize={11} tickLine={false} width={30} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(2,132,199,0.2)', borderRadius: '8px', fontSize: '11px', color: '#0A1C30', boxShadow: '0 4px 12px rgba(10,28,48,0.08)' }}
                />
                <Area type="monotone" dataKey="count" stroke="#0284C7" strokeWidth={2.5} fillOpacity={1} fill="url(#colorInflow)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown Bar Chart */}
        <div className="p-5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#0A1C30] uppercase tracking-wider font-mono">
              Debris Composition by Classification
            </span>
            <span className="text-[10px] font-mono text-[#567394]">Total Count</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical">
                <XAxis type="number" stroke="#567394" fontSize={11} tickLine={false} />
                <YAxis dataKey="name" type="category" stroke="#567394" fontSize={10} tickLine={false} width={85} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(2,132,199,0.2)', borderRadius: '8px', fontSize: '11px', color: '#0A1C30', boxShadow: '0 4px 12px rgba(10,28,48,0.08)' }}
                />
                <Bar dataKey="value" fill="#0A2540" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Lower Row: AI Insights & Risk Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Risk Distribution Pie */}
        <div className="p-5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-4 shadow-xs">
          <span className="text-xs font-bold text-[#0A1C30] uppercase tracking-wider font-mono block">
            Hazard Severity Breakdown
          </span>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={riskData} cx="50%" cy="50%" innerRadius={40} outerRadius={68} paddingAngle={4} dataKey="count">
                  {riskData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(2,132,199,0.2)', borderRadius: '8px', fontSize: '11px', color: '#0A1C30' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
            {riskData.map((r: any) => (
              <div key={r.name} className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: r.color }} />
                <span className="text-[#0A1C30]">{r.name.split(' ')[0]}: <strong>{r.count}</strong></span>
              </div>
            ))}
          </div>
        </div>

        {/* Autonomous AI Insights (2 cols) */}
        <div className="lg:col-span-2 p-5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-3 flex flex-col justify-between shadow-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#0284C7]" />
              <span className="text-xs font-bold text-[#0A1C30] uppercase tracking-wider font-mono">
                Predictive Environmental Intelligence
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-[#0A1C30]">
              <div className="p-3.5 rounded-lg bg-[#F0F6FA] border border-sky-900/10 space-y-1">
                <div className="font-bold text-[#0A1C30] flex items-center gap-1.5">
                  <span>🌊 Spring Tide Debris Drift Warning (Zone 4)</span>
                </div>
                <p className="text-[#567394] leading-relaxed">
                  Hydrodynamic modeling predicts a 28% increase in plastic bottle and packaging ingress over the next 48 hours driven by upcoming spring tidal currents in the Konkan fairway.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-[#F0F6FA] border border-sky-900/10 space-y-1">
                <div className="font-bold text-emerald-800 flex items-center gap-1.5">
                  <span>🛡️ Marine Sanctuary Protection Efficacy: 99.2%</span>
                </div>
                <p className="text-[#567394] leading-relaxed">
                  Early detection of derelict fishing nets within 500m of the Malvan Marine Sanctuary boundary has averted 8 potential coral entanglement events this quarter.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-sky-900/10 flex items-center justify-between text-xs font-mono text-[#567394]">
            <span>Model: OceanGuard Hydro-AI v2.1</span>
            <span className="text-[#0A1C30] font-bold">Confidence: 96.4%</span>
          </div>
        </div>
      </div>
    </div>
  );
};
