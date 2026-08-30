import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Detection, Hotspot, Device, MonitoringZone, VesselAisTarget } from '../../types';
import { Layers, Eye, Shield, Anchor, Video, Radio, Maximize2 } from 'lucide-react';

interface SensorFusionMapProps {
  detections?: Detection[];
  hotspots?: Hotspot[];
  devices?: Device[];
  zones?: MonitoringZone[];
  aisVessels?: VesselAisTarget[];
  center?: [number, number];
  zoom?: number;
  selectedDetectionId?: string;
  onSelectDetection?: (detection: Detection) => void;
  onSelectHotspot?: (hotspot: Hotspot) => void;
  heightClass?: string;
}

export const SensorFusionMap: React.FC<SensorFusionMapProps> = ({
  detections = [],
  hotspots = [],
  devices = [],
  zones = [],
  aisVessels = [],
  center = [18.9438, 72.8222], // Mumbai / Konkan Maritime Corridor default
  zoom = 12,
  selectedDetectionId,
  onSelectDetection,
  onSelectHotspot,
  heightClass = 'h-[520px]',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupsRef = useRef<{
    detections: L.LayerGroup;
    hotspots: L.LayerGroup;
    cameras: L.LayerGroup;
    vessels: L.LayerGroup;
    zones: L.LayerGroup;
  }>({
    detections: L.layerGroup(),
    hotspots: L.layerGroup(),
    cameras: L.layerGroup(),
    vessels: L.layerGroup(),
    zones: L.layerGroup(),
  });

  const [layersVisible, setLayersVisible] = useState({
    detections: true,
    hotspots: true,
    cameras: true,
    vessels: true,
    zones: true,
  });

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: center as L.LatLngExpression,
        zoom,
        zoomControl: false,
        attributionControl: false,
      });

      L.control.zoom({ position: 'bottomright' }).addTo(map);

      // CartoDB Positron / Light tiles with clean ocean clarity
      L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd',
      }).addTo(map);

      // Add all layer groups to map
      Object.values(layerGroupsRef.current).forEach((lg) => (lg as L.LayerGroup).addTo(map));
      mapInstanceRef.current = map;
    }

    return () => {
      // Map cleanup if container is unmounted
    };
  }, []);

  // Update center when props change
  useEffect(() => {
    if (mapInstanceRef.current && center) {
      mapInstanceRef.current.setView(center, zoom, { animate: true });
    }
  }, [center, zoom]);

  // Update Layer Visibility
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    const map = mapInstanceRef.current;

    Object.entries(layersVisible).forEach(([key, visible]) => {
      const lg = (layerGroupsRef.current as any)[key] as L.LayerGroup;
      if (lg) {
        if (visible && !map.hasLayer(lg)) {
          map.addLayer(lg);
        } else if (!visible && map.hasLayer(lg)) {
          map.removeLayer(lg);
        }
      }
    });
  }, [layersVisible]);

  // Populate Layers with Data
  useEffect(() => {
    const { detections: detLG, hotspots: hsLG, cameras: camLG, vessels: vesLG, zones: zoneLG } = layerGroupsRef.current;

    detLG.clearLayers();
    hsLG.clearLayers();
    camLG.clearLayers();
    vesLG.clearLayers();
    zoneLG.clearLayers();

    // 1. Zones
    zones.forEach((z) => {
      if (z.polygon && z.polygon.length > 0) {
        const poly = L.polygon(z.polygon, {
          color: z.riskLevel === 'CRITICAL' ? '#e11d48' : z.riskLevel === 'HIGH' ? '#ea580c' : '#0284C7',
          weight: 1.5,
          opacity: 0.8,
          fillColor: z.riskLevel === 'CRITICAL' ? '#e11d48' : '#0284C7',
          fillOpacity: 0.08,
          dashArray: '3, 3',
        });
        poly.bindTooltip(`<div class="font-mono text-xs font-semibold text-[#0A1C30]">${z.name}</div>`, { sticky: true });
        zoneLG.addLayer(poly);
      }
    });

    // 2. Hotspots
    hotspots.forEach((h) => {
      const color =
        h.severity === 'CRITICAL'
          ? '#e11d48'
          : h.severity === 'HIGH'
          ? '#ea580c'
          : h.severity === 'MEDIUM'
          ? '#0284C7'
          : '#0D9488';

      const circle = L.circle([h.latitude, h.longitude], {
        radius: h.radiusMeters || 350,
        color,
        fillColor: color,
        fillOpacity: 0.22,
        weight: 1.5,
      });

      circle.on('click', () => {
        if (onSelectHotspot) onSelectHotspot(h);
      });

      circle.bindTooltip(
        `<div class="p-1.5 font-sans text-xs">
          <div class="font-bold text-[#0A1C30]">${h.name}</div>
          <div class="text-[#567394] font-mono mt-0.5">Detections: ${h.detectionCount} • Trend: ${h.trendPercentage > 0 ? '+' : ''}${h.trendPercentage}%</div>
        </div>`,
        { sticky: true }
      );
      hsLG.addLayer(circle);
    });

    // 3. AIS Vessels (Sensor Fusion)
    aisVessels.forEach((v) => {
      const icon = L.divIcon({
        className: 'custom-ais-icon',
        html: `<div class="relative flex items-center justify-center w-6 h-6 rounded-full bg-[#0A2540] border border-sky-400/50 text-sky-200 shadow-md">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="transform: rotate(${v.courseDeg}deg)">
            <polygon points="12 2 19 21 12 17 5 21 12 2" fill="currentColor"/>
          </svg>
        </div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker([v.latitude, v.longitude], { icon });
      marker.bindTooltip(
        `<div class="font-sans text-xs p-1.5">
          <div class="font-bold text-[#0A1C30] flex items-center gap-1">
            <span>🚢 ${v.name}</span>
            <span class="text-[10px] px-1 bg-sky-100 text-sky-900 border border-sky-300 rounded font-mono font-semibold">AIS</span>
          </div>
          <div class="text-[#567394] font-mono text-[11px] mt-0.5">Type: ${v.type} • Spd: ${v.speedKnots} kts • Crs: ${v.courseDeg}°</div>
          <div class="text-sky-800 font-mono text-[10px]">Dest: ${v.destination}</div>
        </div>`,
        { sticky: true }
      );
      vesLG.addLayer(marker);
    });

    // 4. Cameras
    devices
      .filter((d) => d.type === 'CAMERA' || d.type === 'DRONE')
      .forEach((d) => {
        const isOnline = d.status === 'ONLINE';
        const icon = L.divIcon({
          className: 'custom-cam-icon',
          html: `<div class="flex items-center justify-center w-5 h-5 rounded-md bg-white border ${
            isOnline ? 'border-sky-600 text-sky-800' : 'border-rose-400 text-rose-600'
          } shadow-sm text-[10px]">
            ${d.type === 'CAMERA' ? '📹' : '🚁'}
          </div>`,
          iconSize: [20, 20],
          iconAnchor: [10, 10],
        });

        const marker = L.marker([d.latitude, d.longitude], { icon });
        marker.bindTooltip(
          `<div class="font-sans text-xs p-1.5">
            <div class="font-bold text-[#0A1C30]">${d.name}</div>
            <div class="font-mono text-[10px] ${isOnline ? 'text-emerald-700 font-medium' : 'text-rose-600'}">${d.status} • Model: ${d.model}</div>
          </div>`,
          { sticky: true }
        );
        camLG.addLayer(marker);
      });

    // 5. Detections
    detections.forEach((det) => {
      const isSelected = det.id === selectedDetectionId;
      const isCritical = det.riskScore >= 80;
      const isHigh = det.riskScore >= 60 && det.riskScore < 80;
      const color = isCritical ? '#e11d48' : isHigh ? '#ea580c' : '#0284C7';

      const icon = L.divIcon({
        className: 'custom-det-icon',
        html: `<div class="relative flex items-center justify-center">
          ${isCritical ? '<span class="animate-ping absolute inline-flex h-5 w-5 rounded-full bg-rose-400 opacity-60"></span>' : ''}
          <div class="w-3.5 h-3.5 rounded-full border-2 ${
            isSelected ? 'ring-2 ring-sky-600 scale-125' : ''
          }" style="background-color: ${color}; border-color: #FFFFFF; box-shadow: 0 1px 4px rgba(10,37,64,0.35)"></div>
        </div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      const marker = L.marker([det.latitude, det.longitude], { icon });
      marker.on('click', () => {
        if (onSelectDetection) onSelectDetection(det);
      });

      marker.bindTooltip(
        `<div class="font-sans text-xs p-1.5 space-y-1">
          <div class="flex items-center justify-between gap-2">
            <strong class="text-[#0A1C30]">${det.className}</strong>
            <span class="font-mono text-[10px] px-1 py-0.5 rounded ${
              isCritical ? 'bg-rose-50 text-rose-800 border border-rose-200' : 'bg-sky-50 text-sky-900 border border-sky-200'
            }">Risk: ${det.riskScore}/100</span>
          </div>
          <div class="text-[#567394] font-mono text-[11px]">Conf: ${Math.round(det.confidence * 100)}% • Size: ${det.estimatedSizeMeters}m</div>
          <div class="text-sky-800 font-mono text-[10px]">${det.zoneName} • ${det.trackId || det.id}</div>
        </div>`,
        { sticky: true }
      );
      detLG.addLayer(marker);
    });
  }, [detections, hotspots, devices, zones, aisVessels, selectedDetectionId, onSelectDetection, onSelectHotspot]);

  return (
    <div className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-sky-900/15 bg-[#DCEAF4] shadow-xs`}>
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Layer Controls Bar */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 p-1.5 rounded-lg bg-[#FFFFFF]/95 backdrop-blur-md border border-sky-900/15 text-xs shadow-md shadow-sky-950/10">
        <div className="px-2 py-1 font-mono text-[10px] text-[#567394] uppercase tracking-wider flex items-center gap-1 font-semibold">
          <Layers className="w-3 h-3 text-[#0284C7]" />
          <span>Layers:</span>
        </div>

        <button
          onClick={() => setLayersVisible((p) => ({ ...p, detections: !p.detections }))}
          className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
            layersVisible.detections ? 'bg-[#0A2540] text-white' : 'text-[#567394] hover:text-[#0A1C30] hover:bg-[#EBF3F9]'
          }`}
        >
          Targets ({detections.length})
        </button>

        <button
          onClick={() => setLayersVisible((p) => ({ ...p, hotspots: !p.hotspots }))}
          className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
            layersVisible.hotspots ? 'bg-[#0A2540] text-white' : 'text-[#567394] hover:text-[#0A1C30] hover:bg-[#EBF3F9]'
          }`}
        >
          Hotspots ({hotspots.length})
        </button>

        <button
          onClick={() => setLayersVisible((p) => ({ ...p, vessels: !p.vessels }))}
          className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
            layersVisible.vessels ? 'bg-[#0A2540] text-white' : 'text-[#567394] hover:text-[#0A1C30] hover:bg-[#EBF3F9]'
          }`}
        >
          AIS ({aisVessels.length})
        </button>

        <button
          onClick={() => setLayersVisible((p) => ({ ...p, cameras: !p.cameras }))}
          className={`px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
            layersVisible.cameras ? 'bg-[#0A2540] text-white' : 'text-[#567394] hover:text-[#0A1C30] hover:bg-[#EBF3F9]'
          }`}
        >
          Sensors
        </button>
      </div>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-3 left-3 z-20 flex items-center gap-3 px-3 py-1.5 rounded-lg bg-[#FFFFFF]/95 backdrop-blur-md border border-sky-900/15 text-[11px] font-mono text-[#0A1C30] shadow-md shadow-sky-950/10">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-600"></span>
          <span>Critical (&ge;80)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-orange-600"></span>
          <span>High (60-79)</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[#0284C7]"></span>
          <span>Medium/Low</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-teal-600"></span>
          <span>Cleaned</span>
        </div>
      </div>
    </div>
  );
};
