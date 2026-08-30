import React, { useState, useEffect } from 'react';
import {
  Radio,
  Video,
  Camera,
  Compass,
  Battery,
  Wifi,
  WifiOff,
  RefreshCw,
  Search,
  Activity,
  Sliders,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { ApiService } from '../services/api';
import { Device, DeviceType, DeviceStatus } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';

export const DevicesPage: React.FC = () => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  const fetchDevices = async () => {
    setLoading(true);
    try {
      const data = await ApiService.getDevices();
      setDevices(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const handleToggleDeviceStatus = async (deviceId: string, currentStatus: DeviceStatus) => {
    const nextStatus: DeviceStatus = currentStatus === 'ONLINE' ? 'OFFLINE' : 'ONLINE';
    try {
      const updated = await ApiService.updateDeviceStatus(deviceId, nextStatus);
      setDevices((prev) => prev.map((d) => (d.id === deviceId ? updated : d)));
    } catch (err) {
      console.error(err);
    }
  };

  const filteredDevices = devices.filter((d) => {
    if (typeFilter !== 'ALL' && d.type !== typeFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return d.name.toLowerCase().includes(q) || d.model.toLowerCase().includes(q) || d.zoneName.toLowerCase().includes(q);
    }
    return true;
  });

  const onlineCount = devices.filter((d) => d.status === 'ONLINE').length;

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-black/[0.08]">
        <div>
          <div className="flex items-center gap-2.5">
            <Radio className="w-5 h-5 text-[#1C1C1B]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#1C1C1B]">
              Sensor Fleet & Remote Ingestion Gateways
            </h1>
          </div>
          <p className="text-xs text-[#71716E] mt-1">
            Monitor coastal PTZ optical streams, autonomous patrol drones, RTK-GPS receivers and AIS gateways
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-mono font-semibold shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>{onlineCount} / {devices.length} ONLINE ({((onlineCount / (devices.length || 1)) * 100).toFixed(0)}%)</span>
          </div>

          <button
            onClick={fetchDevices}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#F9F9F7] text-[#1C1C1B] border border-black/10 text-xs font-mono transition-colors shadow-sm font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#1C1C1B]" />
            <span>Poll Fleet</span>
          </button>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-[#71716E] absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search sensor nodes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#FFFFFF] border border-black/10 text-[#1C1C1B] text-xs font-mono focus:outline-none focus:border-black shadow-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#FFFFFF] border border-black/10 text-[#1C1C1B] text-xs font-mono focus:outline-none focus:border-black shadow-sm"
          >
            <option value="ALL">All Device Types</option>
            <option value="CAMERA">Coastal PTZ Cameras</option>
            <option value="DRONE">Autonomous UAV Drones</option>
            <option value="RADAR">Marine Coastal Radars</option>
            <option value="AIS_RECEIVER">AIS Gateways</option>
          </select>
        </div>
      </div>

      {/* Device Fleet Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDevices.map((dev) => {
          const isOnline = dev.status === 'ONLINE';

          return (
            <div
              key={dev.id}
              className={`p-5 rounded-xl border bg-[#FFFFFF] transition-all space-y-3 shadow-sm ${
                isOnline ? 'border-black/[0.08] hover:border-black/30' : 'border-rose-300 bg-rose-50/20'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-[#1C1C1B]">{dev.name}</span>
                  </div>
                  <p className="text-xs text-[#71716E] font-mono">
                    Model: {dev.model} • {dev.zoneName}
                  </p>
                </div>
                <StatusBadge status={dev.status} type="device" size="sm" />
              </div>

              {/* Telemetry Metrics */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
                <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                  <span className="text-[#71716E] block text-[10px] font-semibold">STREAM LATENCY</span>
                  <span className="text-[#1C1C1B] font-bold">{dev.latencyMs} ms</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06]">
                  <span className="text-[#71716E] block text-[10px] font-semibold">30-DAY UPTIME</span>
                  <span className="text-emerald-700 font-bold">{dev.uptimePercentage}%</span>
                </div>
                {dev.batteryLevel !== undefined && (
                  <div className="p-2.5 rounded-lg bg-[#F9F9F7] border border-black/[0.06] col-span-2 flex items-center justify-between">
                    <span className="text-[#71716E] text-[10px] flex items-center gap-1 font-semibold">
                      <Battery className="w-3.5 h-3.5 text-[#1C1C1B]" />
                      UAV BATTERY LEVEL
                    </span>
                    <span className="text-[#1C1C1B] font-bold">{dev.batteryLevel}%</span>
                  </div>
                )}
              </div>

              {/* Action bar */}
              <div className="pt-2 border-t border-black/[0.06] flex items-center justify-between text-xs font-mono">
                <span className="text-[#71716E] text-[11px] truncate">
                  {dev.latitude.toFixed(4)}°N, {dev.longitude.toFixed(4)}°E
                </span>
                <button
                  onClick={() => handleToggleDeviceStatus(dev.id, dev.status)}
                  className={`px-2.5 py-1 rounded text-[11px] font-semibold transition-colors shadow-sm ${
                    isOnline
                      ? 'bg-[#F4F4F2] text-[#1C1C1B] hover:bg-rose-100 hover:text-rose-800 border border-black/10'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                  }`}
                >
                  {isOnline ? 'Simulate Disconnect' : 'Reconnect Stream'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
