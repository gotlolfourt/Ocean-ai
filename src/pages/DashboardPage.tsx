import React, { useState, useEffect } from 'react';
import {
  Radar,
  ShieldAlert,
  Flame,
  Bell,
  Video,
  LifeBuoy,
  TrendingUp,
  Activity,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Anchor,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiService } from '../services/api';
import { Detection, Alert, Hotspot, Device, MonitoringZone, VesselAisTarget } from '../types';
import { SensorFusionMap } from '../components/common/SensorFusionMap';
import { RiskBadge } from '../components/common/RiskBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ExplainableRiskModal } from '../components/common/ExplainableRiskModal';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export const DashboardPage: React.FC = () => {
  const { kpis, activeAlerts, recentDetections, navigate, refreshData } = useApp();
  const [allDetections, setAllDetections] = useState<Detection[]>([]);
  const [hotspots, setHotspots] = useState<Hotspot[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [zones, setZones] = useState<MonitoringZone[]>([]);
  const [aisTargets, setAisTargets] = useState<VesselAisTarget[]>([]);
  const [trends, setTrends] = useState<any>(null);
  const [selectedRiskModal, setSelectedRiskModal] = useState<Detection | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    const loadDashboardData = async () => {
      setLoading(true);
      try {
        const [dets, hs, devs, zns, ais, trnds] = await Promise.all([
          ApiService.getDetections(),
          ApiService.getHotspots(),
          ApiService.getDevices(),
          ApiService.getZones(),
          ApiService.getAisTargets(),
          ApiService.getDashboardTrends(),
        ]);
        setAllDetections(dets);
        setHotspots(hs);
        setDevices(devs);
        setZones(zns);
        setAisTargets(ais);
        setTrends(trnds);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const handleAcknowledgeAlert = async (alertId: string) => {
    try {
      await ApiService.updateAlertStatus(alertId, 'ACKNOWLEDGED', 'Marcus Chen');
      await refreshData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateMissionFromAlert = async (alert: Alert) => {
    try {
      const res = await ApiService.createCleanupMission({
        title: `Rapid Cleanup: ${alert.zoneName}`,
        zoneId: 'zone-4',
        assignedTeam: 'Coastal Team A',
        priority: 'HIGH',
        estimatedQuantityKg: 82,
        notes: `Auto-generated from Critical Alert ${alert.id}: ${alert.message}`,
        detectionIds: alert.detectionId ? [alert.detectionId] : [],
      });
      navigate(`/cleanup/${res.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  // KPI Telemetry Tiles definition (Typography-Driven, No Icon Clutter)
  const kpiTiles = [
    {
      index: '01',
      title: 'Active Alerts',
      value: kpis?.activeAlerts ?? 7,
      unit: 'Urgent Events',
      color: 'border-rose-300/80 bg-[#FFFFFF] text-[#0A1C30]',
      badge: 'ACTION REQ',
      badgeColor: 'bg-rose-50 text-rose-800 border-rose-300 font-bold',
      action: () => navigate('/detections'),
    },
    {
      index: '02',
      title: 'Debris Detected',
      value: kpis?.totalDetections ?? 1284,
      unit: 'Objects Tracked',
      color: 'border-sky-900/10 bg-[#FFFFFF] text-[#0A1C30]',
      badge: '+18% 7d',
      badgeColor: 'bg-[#EBF3F9] text-sky-900 border-sky-200 font-bold',
      action: () => navigate('/detections'),
    },
    {
      index: '03',
      title: 'High Risk Incidents',
      value: kpis?.highRiskIncidents ?? 21,
      unit: 'Score ≥60',
      color: 'border-orange-200 bg-[#FFFFFF] text-[#0A1C30]',
      badge: 'CRITICAL',
      badgeColor: 'bg-orange-50 text-orange-950 border-orange-200 font-bold',
      action: () => navigate('/detections'),
    },
    {
      index: '04',
      title: 'Pollution Hotspots',
      value: kpis?.activeHotspots ?? 18,
      unit: 'Active Sectors',
      color: 'border-sky-900/10 bg-[#FFFFFF] text-[#0A1C30]',
      badge: 'MUMBAI #1',
      badgeColor: 'bg-[#EBF3F9] text-sky-900 border-sky-200 font-bold',
      action: () => navigate('/hotspots'),
    },
    {
      index: '05',
      title: 'Cleanup Missions',
      value: kpis?.cleanupMissionsCount ?? 3,
      unit: 'Active Dispatch',
      color: 'border-sky-900/10 bg-[#FFFFFF] text-[#0A1C30]',
      badge: 'CM-204 NEXT',
      badgeColor: 'bg-[#EBF3F9] text-sky-900 border-sky-200 font-bold',
      action: () => navigate('/cleanup'),
    },
    {
      index: '06',
      title: 'Sensors & Fleet',
      value: kpis?.camerasOnline ?? '14/15',
      unit: 'Streams Online',
      color: 'border-sky-900/10 bg-[#FFFFFF] text-[#0A1C30]',
      badge: '93.3% LIVE',
      badgeColor: 'bg-emerald-50 text-emerald-900 border-emerald-300 font-bold',
      action: () => navigate('/devices'),
    },
  ];

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Top Banner & Quick Trigger */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-sky-900/10">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0A1C30] flex items-center gap-2.5">
            <span>Maritime Command Dashboard</span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-900 border border-sky-300">
              OPERATIONAL
            </span>
          </h1>
          <p className="text-xs text-[#567394] mt-1">
            Real-time multi-sensor debris detection, risk scoring & recovery coordination
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => refreshData()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#EBF3F9] text-[#0A1C30] border border-sky-900/15 text-xs font-mono transition-colors shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#0284C7]" />
            <span>Sync Telemetry</span>
          </button>
          <button
            onClick={() => navigate('/monitoring')}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0A2540] hover:bg-[#0c3156] text-white text-xs font-semibold transition-all shadow-xs"
          >
            <Video className="w-3.5 h-3.5 text-sky-300" />
            <span>Live Monitoring</span>
          </button>
        </div>
      </div>

      {/* 6 Top KPIs Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {kpiTiles.map((tile, i) => (
          <div
            key={i}
            onClick={tile.action}
            className={`p-4 rounded-xl border ${tile.color} hover:border-sky-300 transition-all cursor-pointer space-y-3 flex flex-col justify-between shadow-xs`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-[#567394] tracking-tight">{tile.title}</span>
              <span className="text-[10px] font-mono text-sky-900 font-bold bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200">
                {tile.index}
              </span>
            </div>
            <div>
              <div className="text-2xl font-bold font-mono text-[#0A1C30] tracking-tight">
                {tile.value}
              </div>
              <div className="flex items-center justify-between mt-1.5 text-[10px] font-mono">
                <span className="text-[#567394]">{tile.unit}</span>
                <span className={`px-1.5 py-0.5 rounded border text-[9px] font-semibold ${tile.badgeColor}`}>
                  {tile.badge}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid: Interactive Map (Left/Center) & Active Alerts (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sensor Fusion Map (2 cols) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radar className="w-4 h-4 text-[#0284C7]" />
              <h2 className="text-xs font-bold font-mono text-[#0A1C30] uppercase tracking-wider">
                Live Sensor Fusion Map
              </h2>
            </div>
            <span className="text-xs font-mono text-[#567394]">
              Sector: Mumbai & Konkan Fairway
            </span>
          </div>

          <SensorFusionMap
            detections={allDetections}
            hotspots={hotspots}
            devices={devices}
            zones={zones}
            aisVessels={aisTargets}
            onSelectDetection={(d) => navigate(`/detections/${d.id}`)}
            onSelectHotspot={(h) => navigate('/hotspots')}
            heightClass="h-[460px]"
          />
        </div>

        {/* Active Alerts Panel (1 col) */}
        <div className="space-y-3 flex flex-col">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-rose-600" />
              <h2 className="text-xs font-bold font-mono text-[#0A1C30] uppercase tracking-wider">
                Priority Alerts ({activeAlerts.length})
              </h2>
            </div>
            <button
              onClick={() => navigate('/detections')}
              className="text-xs font-mono text-[#0284C7] hover:underline flex items-center gap-1 font-semibold"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="flex-1 max-h-[460px] overflow-y-auto space-y-2.5 pr-1">
            {activeAlerts.length > 0 ? (
              activeAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3.5 rounded-xl border bg-[#FFFFFF] transition-all shadow-xs ${
                    alert.severity === 'CRITICAL'
                      ? 'border-rose-300'
                      : alert.severity === 'HIGH'
                      ? 'border-orange-300'
                      : 'border-sky-900/10'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <RiskBadge score={alert.riskScore} size="sm" />
                        <span className="font-mono text-[11px] text-[#567394]">{alert.zoneName}</span>
                      </div>
                      <p className="text-xs text-[#0A1C30] font-medium leading-snug">{alert.message}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="mt-3 pt-2.5 border-t border-sky-900/10 flex items-center justify-between text-xs">
                    <StatusBadge status={alert.status} type="alert" size="sm" />
                    <div className="flex items-center gap-1.5">
                      {alert.status === 'TRIGGERED' && (
                        <button
                          onClick={() => handleAcknowledgeAlert(alert.id)}
                          className="px-2 py-1 rounded bg-[#EBF3F9] hover:bg-[#DEECF6] border border-sky-900/15 text-[#0A1C30] text-[11px] font-medium transition-colors"
                        >
                          Acknowledge
                        </button>
                      )}
                      <button
                        onClick={() => handleCreateMissionFromAlert(alert)}
                        className="px-2.5 py-1 rounded bg-[#0A2540] hover:bg-[#0c3156] text-white text-[11px] font-semibold transition-colors shadow-xs"
                      >
                        Dispatch Cleanup
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center rounded-xl bg-[#FFFFFF] border border-sky-900/10 text-xs text-[#567394]">
                No unresolved active alerts in this sector.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Lower Row: Recent Detections Table (Left) & Debris Analytics (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Detections (2 cols) */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#0284C7]" />
              <h2 className="text-xs font-bold font-mono text-[#0A1C30] uppercase tracking-wider">
                Recent AI Detections & Tracking Feed
              </h2>
            </div>
            <button
              onClick={() => navigate('/detections')}
              className="text-xs font-mono text-[#0284C7] hover:underline font-semibold"
            >
              Full Explorer ({kpis?.totalDetections || 1284}) →
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-sky-900/15 bg-[#FFFFFF] shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F0F6FA] text-[#567394] font-mono text-[10px] uppercase border-b border-sky-900/10 tracking-wider">
                <tr>
                  <th className="px-3.5 py-3">Detection / Track</th>
                  <th className="px-3 py-3">Class & Size</th>
                  <th className="px-3 py-3">Confidence</th>
                  <th className="px-3 py-3">Risk Assessment</th>
                  <th className="px-3 py-3">Zone / Source</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-900/10 font-sans">
                {recentDetections.slice(0, 6).map((det) => (
                  <tr key={det.id} className="hover:bg-[#F0F6FA] transition-colors">
                    <td className="px-3.5 py-2.5 font-mono">
                      <div className="font-bold text-[#0A1C30]">{det.trackId || det.id}</div>
                      <div className="text-[10px] text-[#567394]">{new Date(det.timestamp).toLocaleTimeString()}</div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="font-semibold text-[#0A1C30]">{det.className}</div>
                      <div className="text-[10px] text-[#567394] font-mono">Est. {det.estimatedSizeMeters}m</div>
                    </td>
                    <td className="px-3 py-2.5 font-mono font-semibold text-[#0A1C30]">
                      {Math.round(det.confidence * 100)}%
                    </td>
                    <td className="px-3 py-2.5">
                      <RiskBadge
                        score={det.riskScore}
                        level={det.riskLevel}
                        size="sm"
                        onClick={() => setSelectedRiskModal(det)}
                      />
                    </td>
                    <td className="px-3 py-2.5 text-[#0A1C30]">
                      <div className="truncate max-w-[140px] text-xs">{det.zoneName}</div>
                      <div className="text-[10px] text-[#567394] font-mono truncate">{det.deviceName}</div>
                    </td>
                    <td className="px-3 py-2.5 text-right space-x-1.5 font-mono">
                      <button
                        onClick={() => setSelectedRiskModal(det)}
                        className="px-2 py-1 rounded bg-[#EBF3F9] hover:bg-[#DEECF6] text-[#0A1C30] border border-sky-900/10 text-[10px] font-medium"
                      >
                        Explain
                      </button>
                      <button
                        onClick={() => navigate(`/detections/${det.id}`)}
                        className="px-2 py-1 rounded bg-[#0A2540] hover:bg-[#0c3156] text-white text-[10px] font-semibold"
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

        {/* Debris Composition & Trends (1 col) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#0284C7]" />
              <h2 className="text-xs font-bold font-mono text-[#0A1C30] uppercase tracking-wider">
                Debris Volume Trends
              </h2>
            </div>
            <span className="text-xs font-mono text-[#567394]">7-Day Curve</span>
          </div>

          <div className="p-4 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-4 shadow-xs">
            {/* Area Chart */}
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends?.weeklyDetections || []}>
                  <defs>
                    <linearGradient id="debrisGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0284C7" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#0284C7" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" stroke="#567394" fontSize={10} tickLine={false} />
                  <YAxis stroke="#567394" fontSize={10} tickLine={false} width={25} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: 'rgba(2, 132, 199, 0.2)', borderRadius: '8px', fontSize: '11px', color: '#0A1C30', boxShadow: '0 4px 12px rgba(10, 28, 48, 0.08)' }}
                  />
                  <Area type="monotone" dataKey="count" stroke="#0284C7" strokeWidth={2} fillOpacity={1} fill="url(#debrisGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-sky-900/10 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-[#F0F6FA] border border-sky-900/10">
                <span className="text-[#567394] block text-[9px] uppercase tracking-wider">RECOVERY RATE</span>
                <span className="text-emerald-700 font-bold text-sm">3,840 kg</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#F0F6FA] border border-sky-900/10">
                <span className="text-[#567394] block text-[9px] uppercase tracking-wider">AVG CONFIDENCE</span>
                <span className="text-[#0A1C30] font-bold text-sm">91.8%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Explainable Risk Modal */}
      {selectedRiskModal && (
        <ExplainableRiskModal
          isOpen={!!selectedRiskModal}
          onClose={() => setSelectedRiskModal(null)}
          detectionId={selectedRiskModal.trackId || selectedRiskModal.id}
          className={selectedRiskModal.className}
          riskScore={selectedRiskModal.riskScore}
          riskLevel={selectedRiskModal.riskLevel}
          factors={selectedRiskModal.riskExplanation}
          estimatedDistance={selectedRiskModal.estimatedDistanceMeters}
        />
      )}
    </div>
  );
};
