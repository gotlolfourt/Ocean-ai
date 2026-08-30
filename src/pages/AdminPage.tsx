import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Users,
  MapPin,
  Tag,
  BellRing,
  History,
  CheckCircle2,
  Lock,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApiService } from '../services/api';
import { MonitoringZone, UserRole } from '../types';

export const AdminPage: React.FC = () => {
  const { currentRole, switchRole, addToast } = useApp();
  const [activeTab, setActiveTab] = useState<'users' | 'zones' | 'rules' | 'audit'>('users');
  const [zones, setZones] = useState<MonitoringZone[]>([]);

  useEffect(() => {
    const load = async () => {
      try {
        const z = await ApiService.getZones();
        setZones(z);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, []);

  const usersList = [
    { id: 'u1', name: 'Capt. Vance Thorne', email: 'vance@oceanguard.ai', role: 'ADMIN', status: 'ACTIVE' },
    { id: 'u2', name: 'Marcus Chen', email: 'operator@oceanguard.ai', role: 'FIELD_OPERATOR', status: 'ACTIVE' },
    { id: 'u3', name: 'Dr. Aisha Patel', email: 'aisha@oceanguard.ai', role: 'ENVIRONMENTAL_OFFICER', status: 'ACTIVE' },
    { id: 'u4', name: 'David Silva', email: 'david@oceanguard.ai', role: 'CLEANUP_TEAM', status: 'ACTIVE' },
  ];

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-black/[0.08]">
        <div>
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#1C1C1B]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1B]">
              System Administration & Role Governance
            </h1>
          </div>
          <p className="text-xs text-[#71716E] mt-1">
            Manage authorized operators, geofenced sectors, classification taxonomy and security rules
          </p>
        </div>

        {currentRole !== 'ADMIN' && (
          <button
            onClick={() => {
              switchRole('ADMIN');
              addToast({
                title: 'Switched to Administrator Role',
                message: 'Full administrative rights granted.',
                type: 'SUCCESS',
              });
            }}
            className="px-3.5 py-1.5 rounded-lg bg-[#1C1C1B] hover:bg-black text-[#F4F4F2] text-xs font-bold font-mono transition-colors shadow-sm"
          >
            Elevate to Admin Role
          </button>
        )}
      </div>

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 border-b border-black/[0.08]">
        {[
          { id: 'users', label: 'Users & RBAC', icon: <Users className="w-4 h-4" /> },
          { id: 'zones', label: 'Maritime Zones', icon: <MapPin className="w-4 h-4" /> },
          { id: 'rules', label: 'Alert Trigger Rules', icon: <BellRing className="w-4 h-4" /> },
          { id: 'audit', label: 'Security Audit Log', icon: <History className="w-4 h-4" /> },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-semibold border-b-2 transition-all ${
              activeTab === t.id
                ? 'border-black text-[#1C1C1B] bg-black/[0.03]'
                : 'border-transparent text-[#71716E] hover:text-[#1C1C1B]'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Tab: Users */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#1C1C1B] uppercase tracking-wider font-mono">
              Authorized Personnel Directory
            </span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-black/[0.08] bg-[#FFFFFF] shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F9F9F7] text-[#71716E] font-mono text-[11px] uppercase border-b border-black/[0.08]">
                <tr>
                  <th className="px-4 py-3">Operator Name</th>
                  <th className="px-4 py-3">Email Address</th>
                  <th className="px-4 py-3">Role & Permissions</th>
                  <th className="px-4 py-3">Account Status</th>
                  <th className="px-4 py-3 text-right">Switch Active Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.06]">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-[#F9F9F7] transition-colors">
                    <td className="px-4 py-3 font-bold text-[#1C1C1B] font-sans">{u.name}</td>
                    <td className="px-4 py-3 font-mono text-[#71716E]">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#F4F4F2] text-[#1C1C1B] border border-black/10">
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-emerald-800 font-mono font-bold">{u.status}</td>
                    <td className="px-4 py-3 text-right font-mono">
                      <button
                        onClick={() => switchRole(u.role as UserRole)}
                        className="px-2.5 py-1 rounded bg-[#F4F4F2] hover:bg-[#E8E8E6] text-[#1C1C1B] text-[11px] font-semibold border border-black/10 shadow-sm"
                      >
                        Assume Role
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab: Zones */}
      {activeTab === 'zones' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {zones.map((z) => (
              <div key={z.id} className="p-4 rounded-xl border border-black/[0.08] bg-[#FFFFFF] space-y-2 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-[#1C1C1B]">{z.id}</span>
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                      z.riskLevel === 'CRITICAL' ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-[#F4F4F2] text-[#1C1C1B] border border-black/10'
                    }`}
                  >
                    {z.riskLevel} RISK
                  </span>
                </div>
                <h4 className="text-sm font-bold text-[#1C1C1B]">{z.name}</h4>
                <p className="text-xs text-[#71716E]">{z.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab: Rules */}
      {activeTab === 'rules' && (
        <div className="p-5 rounded-xl border border-black/[0.08] bg-[#FFFFFF] space-y-3 text-xs shadow-sm">
          <span className="font-bold text-[#1C1C1B] uppercase tracking-wider font-mono block">
            Automated Alert Rule Configurations
          </span>
          <div className="space-y-2 text-[#1C1C1B] font-mono">
            <div className="p-3.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06] flex justify-between items-center">
              <div>
                <span className="font-bold text-rose-800 block">Critical Hazard Rule (Score ≥ 80)</span>
                <span className="text-[#71716E] text-[11px]">Auto-broadcasts to all command room terminals and sounds high-priority tone.</span>
              </div>
              <span className="text-emerald-800 font-bold">ACTIVE</span>
            </div>
            <div className="p-3.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06] flex justify-between items-center">
              <div>
                <span className="font-bold text-amber-800 block">Marine Sanctuary Proximity Rule (≤ 500m)</span>
                <span className="text-[#71716E] text-[11px]">Triggers preemptive cleanup dispatch ticket for conservation units.</span>
              </div>
              <span className="text-emerald-800 font-bold">ACTIVE</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Audit */}
      {activeTab === 'audit' && (
        <div className="p-5 rounded-xl border border-black/[0.08] bg-[#FFFFFF] space-y-3 text-xs font-mono shadow-sm">
          <span className="font-bold text-[#1C1C1B] uppercase tracking-wider block">
            System Event & Security Logs
          </span>
          <div className="space-y-1.5 text-[#71716E]">
            <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06] flex justify-between">
              <span>[2026-08-30 10:14:02 UTC] MISSION_STATUS_UPDATED: CM-204 -&gt; COMPLETED</span>
              <span className="text-emerald-800 font-semibold">SUCCESS</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06] flex justify-between">
              <span>[2026-08-30 10:02:15 UTC] CRITICAL_ALERT_TRIGGERED: Target #1042 in Sector 4</span>
              <span className="text-rose-800 font-semibold">BROADCAST</span>
            </div>
            <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06] flex justify-between">
              <span>[2026-08-30 09:50:00 UTC] USER_AUTH: Marcus Chen logged in as FIELD_OPERATOR</span>
              <span className="text-[#1C1C1B] font-semibold">AUTH</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
