import React, { useState, useEffect } from 'react';
import {
  Flame,
  Search,
  Filter,
  TrendingUp,
  MapPin,
  LifeBuoy,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  PieChart as PieIcon,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiService } from '../services/api';
import { Hotspot, MonitoringZone } from '../types';
import { SensorFusionMap } from '../components/common/SensorFusionMap';
import { StatusBadge } from '../components/common/StatusBadge';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export const HotspotsPage: React.FC = () => {
  const { navigate } = useApp();
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [zones, setZones] = useState<MonitoringZone[]>([]);
  const [selectedHotspot, setSelectedHotspot] = useState<Hotspot | null>(null);
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [hs, zns] = await Promise.all([ApiService.getHotspots(), ApiService.getZones()]);
        setHotspots(hs);
        setZones(zns);
        if (hs.length > 0) {
          setSelectedHotspot(hs[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const filteredHotspots = hotspots.filter((h) => {
    if (severityFilter !== 'ALL' && h.severity !== severityFilter) return false;
    if (searchQuery.trim() && !h.name.toLowerCase().includes(searchQuery.toLowerCase()) && !h.zoneName.toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  // Hotspot debris composition breakdown
  const pieData = selectedHotspot?.debrisBreakdown
    ? Object.entries(selectedHotspot.debrisBreakdown).map(([name, value]) => ({ name, value }))
    : [
        { name: 'Plastic Bottle', value: 45 },
        { name: 'Plastic Bag', value: 25 },
        { name: 'Fishing Net', value: 20 },
        { name: 'Other', value: 10 },
      ];

  const COLORS = ['#1C1C1B', '#3B82F6', '#059669', '#D97706', '#8B5CF6'];

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-black/[0.08]">
        <div>
          <div className="flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-[#1C1C1B]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1B]">
              Marine Pollution Hotspots & Density Clusters
            </h1>
          </div>
          <p className="text-xs text-[#71716E] mt-1">
            Dynamic hydrodynamic debris accumulation zones across 18 monitored maritime sectors
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('/cleanup')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1C1C1B] hover:bg-black text-[#F4F4F2] text-xs font-semibold transition-all shadow-sm"
          >
            <LifeBuoy className="w-3.5 h-3.5" />
            <span>Plan Sector Cleanup</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Map & Hotspot Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map (2 cols) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1C1C1B] uppercase tracking-wider font-mono">
              Hotspot Spatial Density Map ({filteredHotspots.length} Sectors)
            </span>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono text-[#71716E]">Click marker to inspect</span>
            </div>
          </div>

          <SensorFusionMap
            hotspots={filteredHotspots}
            zones={zones}
            center={selectedHotspot ? [selectedHotspot.latitude, selectedHotspot.longitude] : undefined}
            onSelectHotspot={(h) => setSelectedHotspot(h)}
            heightClass="h-[460px]"
          />
        </div>

        {/* Hotspot Selected Inspector (1 col) */}
        <div className="space-y-4">
          {selectedHotspot ? (
            <div className="p-5 rounded-xl border border-black/[0.08] bg-[#FFFFFF] space-y-4 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-[#1C1C1B]">{selectedHotspot.name}</h3>
                    <StatusBadge status={selectedHotspot.severity} type="hotspot" size="sm" />
                  </div>
                  <p className="text-xs text-[#71716E] font-mono">{selectedHotspot.zoneName}</p>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                  <span className="text-[#71716E] block text-[10px] uppercase font-semibold">TOTAL DETECTIONS</span>
                  <span className="text-xl font-bold text-[#1C1C1B]">{selectedHotspot.detectionCount}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                  <span className="text-[#71716E] block text-[10px] uppercase font-semibold">7-DAY TREND</span>
                  <span className={`text-xl font-bold ${selectedHotspot.trendPercentage > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                    {selectedHotspot.trendPercentage > 0 ? '+' : ''}
                    {selectedHotspot.trendPercentage}%
                  </span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                  <span className="text-[#71716E] block text-[10px] uppercase font-semibold">ESTIMATED MASS</span>
                  <span className="text-[#1C1C1B] font-bold">{selectedHotspot.estimatedMassKg} kg</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                  <span className="text-[#71716E] block text-[10px] uppercase font-semibold">CLUSTER RADIUS</span>
                  <span className="text-[#1C1C1B] font-bold">{selectedHotspot.radiusMeters}m</span>
                </div>
              </div>

              {/* Pie Chart: Composition Breakdown */}
              <div className="pt-2 border-t border-black/[0.06] space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider font-mono text-[#71716E]">
                  Debris Composition Breakdown
                </span>
                <div className="h-36 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={28}
                        outerRadius={52}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {pieData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(0,0,0,0.1)', borderRadius: '8px', fontSize: '11px', color: '#1C1C1B', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] font-mono text-[#71716E]">
                  {pieData.map((d, i) => (
                    <div key={d.name} className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="truncate">{d.name}: <strong className="text-[#1C1C1B]">{d.value}%</strong></span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-3 border-t border-black/[0.06]">
                <button
                  onClick={() =>
                    navigate(
                      `/cleanup/create?zone=${selectedHotspot.zoneId}&hotspot=${selectedHotspot.id}&mass=${selectedHotspot.estimatedMassKg}`
                    )
                  }
                  className="w-full py-2 rounded-lg bg-[#1C1C1B] hover:bg-black text-[#F4F4F2] font-semibold text-xs transition-all shadow-sm flex items-center justify-center gap-1.5"
                >
                  <LifeBuoy className="w-3.5 h-3.5" />
                  <span>Dispatch Mission for {selectedHotspot.name}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center rounded-xl bg-[#FFFFFF] border border-black/[0.08] text-xs text-[#71716E] shadow-sm">
              Select a hotspot on the map to inspect accumulation metrics.
            </div>
          )}
        </div>
      </div>

      {/* Filter & Hotspot Directory Table */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#1C1C1B] uppercase tracking-wider font-mono">
              All Monitored Accumulation Hotspots (18 Total)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#71716E] absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search hotspots..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 pr-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-black/10 text-[#1C1C1B] text-xs font-mono focus:outline-none focus:border-black shadow-sm"
              />
            </div>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] border border-black/10 text-[#1C1C1B] text-xs font-mono focus:outline-none focus:border-black shadow-sm"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="CLEANED">Cleaned</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-black/[0.08] bg-[#FFFFFF] shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F9F9F7] text-[#71716E] font-mono text-[10px] uppercase border-b border-black/[0.06] tracking-wider">
              <tr>
                <th className="px-4 py-3">Hotspot Sector</th>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Detections</th>
                <th className="px-4 py-3">Est. Mass (kg)</th>
                <th className="px-4 py-3">7-Day Trend</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/[0.06]">
              {filteredHotspots.map((h) => (
                <tr
                  key={h.id}
                  onClick={() => setSelectedHotspot(h)}
                  className={`cursor-pointer transition-colors ${
                    selectedHotspot?.id === h.id ? 'bg-[#F4F4F2]' : 'hover:bg-[#F9F9F7]'
                  }`}
                >
                  <td className="px-4 py-3 font-bold text-[#1C1C1B] font-sans">{h.name}</td>
                  <td className="px-4 py-3 text-[#71716E]">{h.zoneName}</td>
                  <td className="px-4 py-3 font-mono font-bold text-[#1C1C1B]">{h.detectionCount}</td>
                  <td className="px-4 py-3 font-mono text-[#71716E]">{h.estimatedMassKg} kg</td>
                  <td className="px-4 py-3 font-mono font-bold">
                    <span className={h.trendPercentage > 0 ? 'text-rose-600' : 'text-emerald-700'}>
                      {h.trendPercentage > 0 ? '+' : ''}
                      {h.trendPercentage}%
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={h.severity} type="hotspot" size="sm" />
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedHotspot(h);
                      }}
                      className="px-2.5 py-1 rounded bg-[#F4F4F2] hover:bg-[#E8E8E6] text-[#1C1C1B] border border-black/10 text-[10px]"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
