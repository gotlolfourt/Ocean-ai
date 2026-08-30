import React, { useState, useEffect } from 'react';
import {
  LifeBuoy,
  Plus,
  Search,
  Filter,
  Kanban,
  List,
  Calendar,
  User,
  MapPin,
  CheckCircle2,
  Clock,
  ArrowRight,
  TrendingUp,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiService } from '../services/api';
import { CleanupMission, CleanupStatus, Priority, MonitoringZone } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';

export const CleanupPage: React.FC = () => {
  const { navigate, addToast, refreshData } = useApp();
  const [missions, setMissions] = useState<CleanupMission[]>([]);
  const [zones, setZones] = useState<MonitoringZone[]>([]);
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);

  // Form states
  const [formTitle, setFormTitle] = useState<string>('');
  const [formZoneId, setFormZoneId] = useState<string>('zone-4');
  const [formTeam, setFormTeam] = useState<string>('Coastal Team A');
  const [formPriority, setFormPriority] = useState<Priority>('HIGH');
  const [formKg, setFormKg] = useState<number>(82);
  const [formNotes, setFormNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  const loadMissions = async () => {
    try {
      const [ms, zs] = await Promise.all([ApiService.getCleanupMissions(), ApiService.getZones()]);
      setMissions(ms);
      setZones(zs);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadMissions();
  }, []);

  const handleCreateMission = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const newMission = await ApiService.createCleanupMission({
        title: formTitle || 'Coastal Fairway Debris Intercept',
        zoneId: formZoneId,
        assignedTeam: formTeam,
        priority: formPriority,
        estimatedQuantityKg: formKg,
        notes: formNotes,
      });
      addToast({
        title: 'Mission Scheduled',
        message: `Recovery mission ${newMission.missionCode || newMission.id} dispatched for ${formTeam}.`,
        type: 'SUCCESS',
      });
      setShowCreateModal(false);
      await loadMissions();
      await refreshData();
      navigate(`/cleanup/${newMission.id}`);
    } catch (err: any) {
      addToast({
        title: 'Error',
        message: err.message || 'Failed to create cleanup mission',
        type: 'ERROR',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredMissions = missions.filter((m) => {
    if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        m.title.toLowerCase().includes(q) ||
        m.missionCode.toLowerCase().includes(q) ||
        m.zoneName.toLowerCase().includes(q) ||
        m.assignedTeam.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const columns: { status: CleanupStatus; label: string; color: string }[] = [
    { status: 'DRAFT', label: 'Draft / Planning', color: 'border-sky-900/15 bg-[#F0F6FA]/60' },
    { status: 'SCHEDULED', label: 'Scheduled', color: 'border-sky-300 bg-sky-50/60' },
    { status: 'ASSIGNED', label: 'Assigned', color: 'border-amber-200 bg-amber-50/50' },
    { status: 'IN_PROGRESS', label: 'In Progress (Active)', color: 'border-cyan-300 bg-cyan-50/60' },
    { status: 'COMPLETED', label: 'Completed & Resolved', color: 'border-emerald-200 bg-emerald-50/60' },
  ];

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-sky-900/10">
        <div>
          <div className="flex items-center gap-2.5">
            <LifeBuoy className="w-5 h-5 text-[#0284C7]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#0A1C30]">
              Marine Cleanup Operations & Dispatch Hub
            </h1>
          </div>
          <p className="text-xs text-[#567394] mt-1">
            Coordinate recovery vessels, skimmers, coastal crews and verify evidence documentation
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center p-1 rounded-lg bg-[#FFFFFF] border border-sky-900/15 shadow-xs">
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-1.5 rounded text-xs font-mono flex items-center gap-1 transition-colors ${
                viewMode === 'kanban' ? 'bg-[#0A2540] text-white font-semibold shadow-xs' : 'text-[#567394] hover:text-[#0A1C30]'
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              <span>Kanban</span>
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded text-xs font-mono flex items-center gap-1 transition-colors ${
                viewMode === 'list' ? 'bg-[#0A2540] text-white font-semibold shadow-xs' : 'text-[#567394] hover:text-[#0A1C30]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List</span>
            </button>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0A2540] hover:bg-[#0c3156] text-white text-xs font-semibold transition-all shadow-xs"
          >
            <Plus className="w-4 h-4 text-sky-300" />
            <span>Create Cleanup Mission</span>
          </button>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-[#567394] absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search missions by code, team, zone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#FFFFFF] border border-sky-900/15 text-[#0A1C30] text-xs font-mono focus:outline-none focus:border-sky-500 shadow-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#FFFFFF] border border-sky-900/15 text-[#0A1C30] text-xs font-mono focus:outline-none focus:border-sky-500 shadow-xs"
          >
            <option value="ALL">All Mission Stages</option>
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>
      </div>

      {/* Kanban Board View */}
      {viewMode === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {columns.map((col) => {
            const colMissions = filteredMissions.filter((m) => m.status === col.status);
            return (
              <div key={col.status} className={`p-3 rounded-xl border ${col.color} space-y-3 min-h-[450px]`}>
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold font-mono uppercase tracking-wider text-[#0A1C30]">
                    {col.label}
                  </span>
                  <span className="text-xs font-mono font-bold px-1.5 py-0.2 rounded bg-[#FFFFFF] text-[#567394] border border-sky-900/15 shadow-xs">
                    {colMissions.length}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {colMissions.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => navigate(`/cleanup/${m.id}`)}
                      className="p-3.5 rounded-xl border border-sky-900/10 bg-[#FFFFFF] hover:border-sky-400 hover:shadow-md transition-all cursor-pointer space-y-2.5 shadow-xs group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-[#0A1C30]">
                          {m.missionCode}
                        </span>
                        <StatusBadge status={m.priority} type="priority" size="sm" />
                      </div>

                      <div className="space-y-1">
                        <div className="text-xs font-bold text-[#0A1C30] line-clamp-1">{m.title}</div>
                        <div className="text-[11px] text-[#567394] flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#0284C7] shrink-0" />
                          <span className="truncate">{m.zoneName}</span>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-sky-900/10 flex items-center justify-between text-[11px] font-mono text-[#567394]">
                        <span>{m.assignedTeam}</span>
                        <span className="font-bold text-[#0A1C30]">{m.estimatedQuantityKg} kg</span>
                      </div>
                    </div>
                  ))}

                  {colMissions.length === 0 && (
                    <div className="p-6 text-center text-[#567394] font-mono text-[11px]">
                      No missions in this stage.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="overflow-x-auto rounded-xl border border-sky-900/15 bg-[#FFFFFF] shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F0F6FA] text-[#567394] font-mono text-[10px] uppercase border-b border-sky-900/10 tracking-wider">
              <tr>
                <th className="px-4 py-3">Code / Mission</th>
                <th className="px-4 py-3">Zone & Location</th>
                <th className="px-4 py-3">Assigned Crew</th>
                <th className="px-4 py-3">Est. Load (kg)</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Stage Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-900/10">
              {filteredMissions.map((m) => (
                <tr
                  key={m.id}
                  onClick={() => navigate(`/cleanup/${m.id}`)}
                  className="hover:bg-[#F0F6FA] cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="font-mono font-bold text-[#0A1C30]">{m.missionCode}</div>
                    <div className="text-[#0A1C30] font-medium">{m.title}</div>
                  </td>
                  <td className="px-4 py-3 text-[#567394]">{m.zoneName}</td>
                  <td className="px-4 py-3 font-mono text-[#567394]">{m.assignedTeam}</td>
                  <td className="px-4 py-3 font-mono font-bold text-[#0A1C30]">{m.estimatedQuantityKg} kg</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={m.priority} type="priority" size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={m.status} type="cleanup" size="sm" />
                  </td>
                  <td className="px-4 py-3 text-right font-mono">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/cleanup/${m.id}`);
                      }}
                      className="px-2.5 py-1 rounded bg-[#0A2540] hover:bg-[#0c3156] text-white text-[10px] font-semibold transition-colors shadow-xs"
                    >
                      Open Detail
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Mission Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1C30]/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-[#FFFFFF] border border-sky-900/20 rounded-2xl shadow-2xl overflow-hidden font-sans">
            <div className="flex items-center justify-between px-6 py-4 border-b border-sky-900/10 bg-[#F0F6FA]">
              <div className="flex items-center gap-2">
                <LifeBuoy className="w-5 h-5 text-[#0284C7]" />
                <h3 className="text-base font-bold text-[#0A1C30]">Schedule New Cleanup Mission</h3>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-[#567394] hover:text-[#0A1C30] rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateMission} className="p-6 space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-[#0A1C30]">Mission Title / Objective</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Mumbai Coastal Sector 4 Net Recovery"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] font-mono focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-semibold text-[#0A1C30]">Target Maritime Zone</label>
                  <select
                    value={formZoneId}
                    onChange={(e) => setFormZoneId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] font-mono focus:outline-none focus:border-sky-500"
                  >
                    {zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-[#0A1C30]">Assigned Response Team</label>
                  <select
                    value={formTeam}
                    onChange={(e) => setFormTeam(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] font-mono focus:outline-none focus:border-sky-500"
                  >
                    <option value="Coastal Team A">Coastal Team A (Skimmer 01)</option>
                    <option value="Offshore Unit Bravo">Offshore Unit Bravo (Barge 03)</option>
                    <option value="EcoHarbor Drone Squad">EcoHarbor Drone Squad</option>
                    <option value="Port Authority Fleet">Port Authority Fleet</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-semibold text-[#0A1C30]">Priority Level</label>
                  <select
                    value={formPriority}
                    onChange={(e) => setFormPriority(e.target.value as Priority)}
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] font-mono focus:outline-none focus:border-sky-500"
                  >
                    <option value="CRITICAL">Critical Hazard</option>
                    <option value="HIGH">High Priority</option>
                    <option value="MEDIUM">Medium Priority</option>
                    <option value="LOW">Low Priority</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-semibold text-[#0A1C30]">Est. Debris Payload (kg)</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formKg}
                    onChange={(e) => setFormKg(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] font-mono focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-[#0A1C30]">Operational Notes</label>
                <textarea
                  rows={3}
                  placeholder="Deployment instructions, coordinates, shallow draft constraints..."
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] font-mono focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-sky-900/10">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg bg-[#EBF3F9] hover:bg-[#DEECF6] text-[#0A1C30] font-medium border border-sky-900/15"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-lg bg-[#0A2540] hover:bg-[#0c3156] text-white font-semibold transition-all shadow-xs disabled:opacity-50"
                >
                  {submitting ? 'Dispatching...' : 'Dispatch Mission'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
