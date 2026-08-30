import React, { useState, useEffect } from 'react';
import {
  Radar,
  Search,
  Filter,
  ArrowUpDown,
  Download,
  Eye,
  CheckCircle2,
  XCircle,
  ShieldAlert,
  Compass,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiService } from '../services/api';
import { Detection, DebrisCategory } from '../types';
import { RiskBadge } from '../components/common/RiskBadge';
import { StatusBadge } from '../components/common/StatusBadge';
import { ExplainableRiskModal } from '../components/common/ExplainableRiskModal';

export const DetectionsPage: React.FC = () => {
  const { navigate } = useApp();
  const [detections, setDetections] = useState<Detection[]>([]);
  const [filteredDetections, setFilteredDetections] = useState<Detection[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [riskFilter, setRiskFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [selectedRiskModal, setSelectedRiskModal] = useState<Detection | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const fetchDetections = async () => {
    setLoading(true);
    try {
      const data = await ApiService.getDetections();
      setDetections(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetections();
  }, []);

  useEffect(() => {
    let result = [...detections];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (d) =>
          d.id.toLowerCase().includes(q) ||
          d.className.toLowerCase().includes(q) ||
          d.zoneName.toLowerCase().includes(q) ||
          (d.trackId && d.trackId.toLowerCase().includes(q))
      );
    }

    if (classFilter !== 'ALL') {
      result = result.filter((d) => d.className === classFilter);
    }

    if (riskFilter !== 'ALL') {
      result = result.filter((d) => d.riskLevel === riskFilter);
    }

    if (statusFilter !== 'ALL') {
      result = result.filter((d) => d.status === statusFilter);
    }

    setFilteredDetections(result);
  }, [detections, searchQuery, classFilter, riskFilter, statusFilter]);

  const classes: DebrisCategory[] = [
    'Plastic Bottle',
    'Plastic Bag',
    'Fishing Net',
    'Rope',
    'Metal',
    'Glass',
    'Wood',
    'Mixed Waste',
  ];

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-sky-900/10">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0A1C30] flex items-center gap-2.5">
            <Radar className="w-5 h-5 text-[#0284C7]" />
            <span>Marine Debris Detection Catalog</span>
          </h1>
          <p className="text-xs text-[#567394] mt-1">
            Indexed floating targets, optical bounding records, confidence ratings and risk classifications
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchDetections}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#EBF3F9] text-[#0A1C30] border border-sky-900/15 text-xs font-mono transition-colors shadow-xs"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#0284C7]" />
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-3 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search Box */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#567394] absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search by ID, class, zone, track..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] text-xs font-mono focus:outline-none focus:border-sky-500"
            />
          </div>

          {/* Class Filter */}
          <div>
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] text-xs font-mono focus:outline-none focus:border-sky-500"
            >
              <option value="ALL">All Debris Classes</option>
              {classes.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Risk Level Filter */}
          <div>
            <select
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] text-xs font-mono focus:outline-none focus:border-sky-500"
            >
              <option value="ALL">All Risk Levels</option>
              <option value="CRITICAL">Critical (80-100)</option>
              <option value="HIGH">High (60-79)</option>
              <option value="MEDIUM">Medium (30-59)</option>
              <option value="LOW">Low (0-29)</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] text-xs font-mono focus:outline-none focus:border-sky-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="NEW">New</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="TRACKING">Tracking</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 text-xs font-mono text-[#567394]">
          <span>Showing <strong>{filteredDetections.length}</strong> of {detections.length} total records</span>
          {(classFilter !== 'ALL' || riskFilter !== 'ALL' || statusFilter !== 'ALL' || searchQuery) && (
            <button
              onClick={() => {
                setClassFilter('ALL');
                setRiskFilter('ALL');
                setStatusFilter('ALL');
                setSearchQuery('');
              }}
              className="text-[#0284C7] font-semibold hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Detections Data Table */}
      <div className="overflow-x-auto rounded-xl border border-sky-900/15 bg-[#FFFFFF] shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#F0F6FA] text-[#567394] font-mono text-[10px] uppercase border-b border-sky-900/10 tracking-wider">
            <tr>
              <th className="px-4 py-3.5">ID / Track</th>
              <th className="px-4 py-3.5">Debris Class</th>
              <th className="px-4 py-3.5">Confidence</th>
              <th className="px-4 py-3.5">Risk Score</th>
              <th className="px-4 py-3.5">Location & Range</th>
              <th className="px-4 py-3.5">Sensor Source</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sky-900/10 font-sans">
            {filteredDetections.length > 0 ? (
              filteredDetections.map((det) => (
                <tr key={det.id} className="hover:bg-[#F0F6FA] transition-colors">
                  <td className="px-4 py-3 font-mono">
                    <div className="font-bold text-[#0A1C30]">{det.trackId || det.id}</div>
                    <div className="text-[10px] text-[#567394]">{new Date(det.timestamp).toLocaleString()}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#0A1C30]">{det.className}</div>
                    <div className="text-[11px] text-[#567394] font-mono">Est. {det.estimatedSizeMeters}m</div>
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-[#0A1C30]">
                    {Math.round(det.confidence * 100)}%
                  </td>
                  <td className="px-4 py-3">
                    <RiskBadge
                      score={det.riskScore}
                      level={det.riskLevel}
                      size="sm"
                      onClick={() => setSelectedRiskModal(det)}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#0A1C30]">{det.zoneName}</div>
                    <div className="text-[11px] text-[#567394] font-mono">{det.latitude.toFixed(4)}°N, {det.longitude.toFixed(4)}°E</div>
                  </td>
                  <td className="px-4 py-3 text-[#567394] font-mono text-[11px]">
                    {det.deviceName}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={det.status} type="detection" size="sm" />
                  </td>
                  <td className="px-4 py-3 text-right space-x-1.5 font-mono">
                    <button
                      onClick={() => setSelectedRiskModal(det)}
                      className="px-2.5 py-1 rounded bg-[#EBF3F9] hover:bg-[#DEECF6] text-[#0A1C30] border border-sky-900/15 text-[10px] transition-colors"
                    >
                      Explain
                    </button>
                    <button
                      onClick={() => navigate(`/detections/${det.id}`)}
                      className="px-2.5 py-1 rounded bg-[#0A2540] hover:bg-[#0c3156] text-white text-[10px] font-semibold transition-colors shadow-xs"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="p-8 text-center text-[#567394] font-mono text-xs">
                  No marine debris records match the selected filter criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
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
