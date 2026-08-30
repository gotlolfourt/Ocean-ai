import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Box,
  Layers,
  Eye,
  Sliders,
  Maximize2,
  Minimize2,
  RefreshCw,
  Compass,
  Zap,
  Info,
  Crosshair,
  Sparkles,
  Move,
  Activity,
  AlertTriangle,
  Play,
  Pause,
  ChevronRight,
  ShieldAlert,
} from 'lucide-react';
import { Detection } from '../../types';

export type SplatRenderMode = 'RADIANCE' | 'DEPTH_ELEVATION' | 'COVARIANCE_ELLIPSOIDS' | 'SEMANTIC_CLASSES' | 'THERMAL_FLIR';

interface Gaussian3D {
  x: number;
  y: number; // Y is elevation / depth: 0 = water surface, negative = submerged, positive = air
  z: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  r: number;
  g: number;
  b: number;
  alpha: number;
  category: 'GHOST_NET' | 'PLASTIC_BOTTLE' | 'PLASTIC_BAG' | 'WATER_SURFACE' | 'WATER_COLUMN' | 'SEABED_CORAL' | 'DRONE_FRUSTUM';
  trackId?: string;
  depthMeters: number;
}

interface GaussianSplattingViewerProps {
  activeTrackId?: string;
  onSelectTrack?: (trackId: string) => void;
  className?: string;
  isCompact?: boolean;
}

export const GaussianSplattingViewer: React.FC<GaussianSplattingViewerProps> = ({
  activeTrackId = 'TRACK #1042',
  onSelectTrack,
  className = '',
  isCompact = false,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Camera State (Spherical Coordinates)
  const [cameraAngleX, setCameraAngleX] = useState<number>(35); // Pitch (degrees)
  const [cameraAngleY, setCameraAngleY] = useState<number>(45); // Yaw (degrees)
  const [cameraDistance, setCameraDistance] = useState<number>(140); // Zoom / distance
  const [cameraTarget, setCameraTarget] = useState<{ x: number; y: number; z: number }>({ x: 0, y: -0.5, z: 0 });

  // 3D GS Rendering & Pipeline Controls
  const [renderMode, setRenderMode] = useState<SplatRenderMode>('RADIANCE');
  const [splatDensity, setSplatDensity] = useState<number>(1.0); // 0.25 to 1.5 multiplier
  const [splatScale, setSplatScale] = useState<number>(1.2); // Gaussian radius scale
  const [depthSliceY, setDepthSliceY] = useState<number>(-4.5); // Depth clipping plane (meters)
  const [isAutoRotate, setIsAutoRotate] = useState<boolean>(true);
  const [showWireframeBounds, setShowWireframeBounds] = useState<boolean>(true);
  const [showFrustum, setShowFrustum] = useState<boolean>(true);
  const [showBathymetryGrid, setShowBathymetryGrid] = useState<boolean>(true);
  const [selectedDebrisId, setSelectedDebrisId] = useState<string>(activeTrackId);
  const [selectedDebrisInfo, setSelectedDebrisInfo] = useState<any>(null);

  // Interaction State
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragMode, setDragMode] = useState<'ROTATE' | 'PAN'>('ROTATE');
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [simTime, setSimTime] = useState<number>(0);

  // 1. Generate Procedural 3D Gaussian Field representing Marine Scene & Debris
  const baseGaussians = useMemo(() => {
    const list: Gaussian3D[] = [];

    // A. Water Surface Anisotropic Gaussians (Ocean waves with specular reflections)
    const gridSize = 24;
    const step = 4.5;
    for (let ix = -gridSize / 2; ix <= gridSize / 2; ix++) {
      for (let iz = -gridSize / 2; iz <= gridSize / 2; iz++) {
        const x = ix * step;
        const z = iz * step;
        const distFromCenter = Math.sqrt(x * x + z * z);
        if (distFromCenter > 55) continue;

        // Base ocean water surface Gaussian splats
        list.push({
          x: x + (Math.random() - 0.5) * 1.5,
          y: 0, // Water surface
          z: z + (Math.random() - 0.5) * 1.5,
          scaleX: 3.8 + Math.random() * 1.2,
          scaleY: 0.25, // Flattened on vertical axis
          scaleZ: 3.8 + Math.random() * 1.2,
          rotX: 0,
          rotY: Math.random() * Math.PI,
          rotZ: 0,
          r: 28,
          g: 120,
          b: 190,
          alpha: 0.45,
          category: 'WATER_SURFACE',
          depthMeters: 0.0,
        });

        // Specular sun caustics splats
        if (Math.random() > 0.6) {
          list.push({
            x: x + (Math.random() - 0.5) * 2,
            y: 0.05,
            z: z + (Math.random() - 0.5) * 2,
            scaleX: 1.8,
            scaleY: 0.1,
            scaleZ: 1.8,
            rotX: 0,
            rotY: 0,
            rotZ: 0,
            r: 210,
            g: 245,
            b: 255,
            alpha: 0.65,
            category: 'WATER_SURFACE',
            depthMeters: 0.0,
          });
        }
      }
    }

    // B. Submerged Water Column Backscatter Gaussians (Suspended particulate & turbidity)
    for (let i = 0; i < 400; i++) {
      const x = (Math.random() - 0.5) * 60;
      const z = (Math.random() - 0.5) * 60;
      const y = -0.3 - Math.random() * 3.5;
      list.push({
        x,
        y,
        z,
        scaleX: 2.2 + Math.random() * 1.5,
        scaleY: 1.2 + Math.random() * 0.8,
        scaleZ: 2.2 + Math.random() * 1.5,
        rotX: Math.random() * Math.PI,
        rotY: Math.random() * Math.PI,
        rotZ: Math.random() * Math.PI,
        r: 12,
        g: 70,
        b: 120,
        alpha: 0.18,
        category: 'WATER_COLUMN',
        depthMeters: Math.abs(y),
      });
    }

    // C. CRITICAL THREAT: Derelict Fishing Net (TRACK #1042)
    // Complex 3D tangled filament structure extending from surface (y=0) down to -2.8m
    const netCenterX = 8;
    const netCenterZ = 6;
    const numNetSplats = 380;

    for (let i = 0; i < numNetSplats; i++) {
      const u = Math.random();
      const v = Math.random();
      const angle = u * Math.PI * 2;
      const radius = Math.pow(v, 0.6) * 7.5;
      
      // Hanging net drape profile (catenary curve shape in 3D)
      const x = netCenterX + Math.cos(angle) * radius + (Math.random() - 0.5) * 1.8;
      const z = netCenterZ + Math.sin(angle) * radius * 0.85 + (Math.random() - 0.5) * 1.8;
      const distFromNetCenter = Math.sqrt((x - netCenterX) ** 2 + (z - netCenterZ) ** 2);
      
      // Depth extends deeper in the center sagging pocket
      const sag = Math.max(0, 1 - distFromNetCenter / 7.5);
      const y = -0.1 - sag * 2.7 - Math.random() * 0.4;

      // Surface floats vs submerged nylon cords
      const isFloat = Math.random() > 0.88 && y > -0.6;

      list.push({
        x,
        y,
        z,
        scaleX: isFloat ? 1.4 : 0.65 + Math.random() * 0.4,
        scaleY: isFloat ? 0.9 : 0.65 + Math.random() * 0.4,
        scaleZ: isFloat ? 1.4 : 0.65 + Math.random() * 0.4,
        rotX: Math.random() * Math.PI,
        rotY: Math.random() * Math.PI,
        rotZ: Math.random() * Math.PI,
        r: isFloat ? 245 : 225 + Math.floor(Math.random() * 30),
        g: isFloat ? 180 : 35 + Math.floor(Math.random() * 30),
        b: isFloat ? 40 : 55 + Math.floor(Math.random() * 30),
        alpha: isFloat ? 0.95 : 0.85,
        category: 'GHOST_NET',
        trackId: 'TRACK #1042',
        depthMeters: Math.abs(y),
      });
    }

    // D. PLASTIC BOTTLE (TRACK-1028)
    const bottleX = -12;
    const bottleZ = -8;
    for (let i = 0; i < 45; i++) {
      const offsetX = (Math.random() - 0.5) * 1.4;
      const offsetZ = (Math.random() - 0.5) * 0.7;
      const y = -0.08 - Math.random() * 0.25;
      list.push({
        x: bottleX + offsetX,
        y,
        z: bottleZ + offsetZ,
        scaleX: 0.6,
        scaleY: 0.4,
        scaleZ: 0.6,
        rotX: 0.2,
        rotY: 0.8,
        rotZ: 0,
        r: 160,
        g: 220,
        b: 245,
        alpha: 0.75,
        category: 'PLASTIC_BOTTLE',
        trackId: 'TRACK-1028',
        depthMeters: Math.abs(y),
      });
    }

    // E. PLASTIC BAG / PACKAGING MEMBRANE (TRACK-1040)
    const bagX = -4;
    const bagZ = 16;
    for (let i = 0; i < 70; i++) {
      const angle = Math.random() * Math.PI * 2;
      const rDist = Math.random() * 2.2;
      const x = bagX + Math.cos(angle) * rDist;
      const z = bagZ + Math.sin(angle) * rDist;
      const y = -0.2 - Math.sin(rDist * 2) * 0.35 - Math.random() * 0.3;

      list.push({
        x,
        y,
        z,
        scaleX: 1.1,
        scaleY: 0.3,
        scaleZ: 1.1,
        rotX: Math.random() * 0.4,
        rotY: Math.random() * Math.PI,
        rotZ: Math.random() * 0.4,
        r: 245,
        g: 200,
        b: 60,
        alpha: 0.6,
        category: 'PLASTIC_BAG',
        trackId: 'TRACK-1040',
        depthMeters: Math.abs(y),
      });
    }

    // F. Seabed Bathymetry & Coral Sanctuary Boundary (Depth = -4.0m)
    for (let ix = -7; ix <= 7; ix++) {
      for (let iz = -7; iz <= 7; iz++) {
        const x = ix * 8.5;
        const z = iz * 8.5;
        if (Math.sqrt(x * x + z * z) > 55) continue;
        const y = -4.2 + Math.sin(x * 0.1) * 0.5 + Math.cos(z * 0.1) * 0.5;

        list.push({
          x,
          y,
          z,
          scaleX: 5.5,
          scaleY: 1.0,
          scaleZ: 5.5,
          rotX: 0,
          rotY: 0,
          rotZ: 0,
          r: 50,
          g: 85,
          b: 70,
          alpha: 0.55,
          category: 'SEABED_CORAL',
          depthMeters: Math.abs(y),
        });
      }
    }

    return list;
  }, []);

  // Update selected info when target changes
  useEffect(() => {
    if (selectedDebrisId === 'TRACK #1042') {
      setSelectedDebrisInfo({
        trackId: 'TRACK #1042',
        title: 'Derelict Monofilament Ghost Net',
        severity: 'CRITICAL',
        riskScore: 89,
        submergedVolumeM3: 1.48,
        depthRange: '0.0m to -2.85m',
        submergedEntanglementRisk: 'HIGH - Coral Reef Proximity (420m)',
        filamentDensity: 'Dense 3D Pocket (380 Splats)',
        estimatedMassKg: 142.5,
        gps: '18.9452° N, 72.8210° E',
        driftVector: '0.64 m/s @ 048° True',
      });
    } else if (selectedDebrisId === 'TRACK-1028') {
      setSelectedDebrisInfo({
        trackId: 'TRACK-1028',
        title: 'High-Density Polyethylene Bottle Cluster',
        severity: 'MEDIUM',
        riskScore: 42,
        submergedVolumeM3: 0.08,
        depthRange: '0.0m to -0.32m',
        submergedEntanglementRisk: 'LOW',
        filamentDensity: 'Rigid Container (45 Splats)',
        estimatedMassKg: 1.8,
        gps: '18.9421° N, 72.8185° E',
        driftVector: '0.41 m/s @ 035° True',
      });
    } else if (selectedDebrisId === 'TRACK-1040') {
      setSelectedDebrisInfo({
        trackId: 'TRACK-1040',
        title: 'Submerged Low-Density Polymer Membrane',
        severity: 'MEDIUM',
        riskScore: 56,
        submergedVolumeM3: 0.22,
        depthRange: '-0.15m to -0.85m',
        submergedEntanglementRisk: 'MODERATE - Propeller Fouling',
        filamentDensity: 'Flexible Film (70 Splats)',
        estimatedMassKg: 4.2,
        gps: '18.9465° N, 72.8240° E',
        driftVector: '0.52 m/s @ 055° True',
      });
    }
  }, [selectedDebrisId]);

  // Main 3D Gaussian Splatting Projection & Render Loop
  useEffect(() => {
    let animationFrameId: number;

    const render = () => {
      setSimTime((t) => t + 0.025);
      const canvas = canvasRef.current;
      if (!canvas) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;

      // Clear Canvas with deep slate background
      ctx.fillStyle = '#0B1118';
      ctx.fillRect(0, 0, width, height);

      // Auto-rotation when active
      const currentYaw = isAutoRotate && !isDragging ? cameraAngleY + 0.15 : cameraAngleY;
      if (isAutoRotate && !isDragging) {
        setCameraAngleY((y) => (y + 0.15) % 360);
      }

      // 3D Transformation Math: Spherical Orbit Camera
      const radPitch = (cameraAngleX * Math.PI) / 180;
      const radYaw = (currentYaw * Math.PI) / 180;

      const camX = cameraTarget.x + cameraDistance * Math.cos(radPitch) * Math.sin(radYaw);
      const camY = cameraTarget.y + cameraDistance * Math.sin(radPitch);
      const camZ = cameraTarget.z + cameraDistance * Math.cos(radPitch) * Math.cos(radYaw);

      // Camera Matrix Vectors (Forward, Right, Up)
      const fwdX = cameraTarget.x - camX;
      const fwdY = cameraTarget.y - camY;
      const fwdZ = cameraTarget.z - camZ;
      const fwdLen = Math.sqrt(fwdX * fwdX + fwdY * fwdY + fwdZ * fwdZ);
      const nx = fwdX / fwdLen;
      const ny = fwdY / fwdLen;
      const nz = fwdZ / fwdLen;

      // Right vector = cross([0,1,0], forward)
      const rx = nz;
      const ry = 0;
      const rz = -nx;
      const rLen = Math.sqrt(rx * rx + rz * rz) || 1;
      const rnx = rx / rLen;
      const rnz = rz / rLen;

      // Up vector = cross(forward, right)
      const upX = ny * rnz;
      const upY = nz * rnx - nx * rnz;
      const upZ = -ny * rnx;

      const fovScale = (height * 0.95) / Math.tan((45 * Math.PI) / 360);

      // 3D Point Projector
      const project3D = (x: number, y: number, z: number) => {
        const dx = x - camX;
        const dy = y - camY;
        const dz = z - camZ;

        // Transform to camera view space
        const viewX = dx * rnx + dz * rnz;
        const viewY = dx * upX + dy * upY + dz * upZ;
        const viewZ = dx * nx + dy * ny + dz * nz;

        if (viewZ <= 1.0) return null; // Behind camera clipping

        const screenX = width / 2 + (viewX / viewZ) * fovScale;
        const screenY = height / 2 - (viewY / viewZ) * fovScale;

        return { screenX, screenY, depth: viewZ };
      };

      // Draw Bathymetry Coordinate Grid at Water Surface (y = 0) and Seabed (y = -4.0)
      if (showBathymetryGrid) {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
        ctx.lineWidth = 1;

        for (let g = -40; g <= 40; g += 10) {
          const p1 = project3D(g, 0, -40);
          const p2 = project3D(g, 0, 40);
          if (p1 && p2) {
            ctx.beginPath();
            ctx.moveTo(p1.screenX, p1.screenY);
            ctx.lineTo(p2.screenX, p2.screenY);
            ctx.stroke();
          }

          const q1 = project3D(-40, 0, g);
          const q2 = project3D(40, 0, g);
          if (q1 && q2) {
            ctx.beginPath();
            ctx.moveTo(q1.screenX, q1.screenY);
            ctx.lineTo(q2.screenX, q2.screenY);
            ctx.stroke();
          }
        }

        // Water level baseline indicator axis
        const centerSurf = project3D(0, 0, 0);
        const centerFloor = project3D(0, -4.5, 0);
        if (centerSurf && centerFloor) {
          ctx.setLineDash([3, 3]);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
          ctx.beginPath();
          ctx.moveTo(centerSurf.screenX, centerSurf.screenY);
          ctx.lineTo(centerFloor.screenX, centerFloor.screenY);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Draw Drone Aerial Camera Frustum in 3D Space
      if (showFrustum) {
        const dronePos = { x: 0, y: 18, z: -2 };
        const pApex = project3D(dronePos.x, dronePos.y, dronePos.z);
        const pC1 = project3D(-16, 0, -12);
        const pC2 = project3D(16, 0, -12);
        const pC3 = project3D(16, 0, 16);
        const pC4 = project3D(-16, 0, 16);

        if (pApex && pC1 && pC2 && pC3 && pC4) {
          ctx.strokeStyle = 'rgba(168, 85, 247, 0.4)';
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 4]);

          // Pyramid rays
          ctx.beginPath();
          ctx.moveTo(pApex.screenX, pApex.screenY);
          ctx.lineTo(pC1.screenX, pC1.screenY);
          ctx.moveTo(pApex.screenX, pApex.screenY);
          ctx.lineTo(pC2.screenX, pC2.screenY);
          ctx.moveTo(pApex.screenX, pApex.screenY);
          ctx.lineTo(pC3.screenX, pC3.screenY);
          ctx.moveTo(pApex.screenX, pApex.screenY);
          ctx.lineTo(pC4.screenX, pC4.screenY);
          ctx.stroke();

          // Ground FOV footprint
          ctx.beginPath();
          ctx.moveTo(pC1.screenX, pC1.screenY);
          ctx.lineTo(pC2.screenX, pC2.screenY);
          ctx.lineTo(pC3.screenX, pC3.screenY);
          ctx.lineTo(pC4.screenX, pC4.screenY);
          ctx.closePath();
          ctx.stroke();
          ctx.setLineDash([]);

          // Drone icon label
          ctx.fillStyle = '#a855f7';
          ctx.beginPath();
          ctx.arc(pApex.screenX, pApex.screenY, 4, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '10px JetBrains Mono, monospace';
          ctx.fillText('UAV Drone Scanner (Altitude 18m)', pApex.screenX + 8, pApex.screenY - 4);
        }
      }

      // Filter and Sort 3D Gaussians (Back-to-Front Painter's Algorithm for Alpha Blending)
      const visibleSplats: Array<{
        g: Gaussian3D;
        proj: { screenX: number; screenY: number; depth: number };
        radius: number;
        colorStr: string;
      }> = [];

      const timeWave = Date.now() * 0.002;

      for (let i = 0; i < baseGaussians.length; i++) {
        const g = baseGaussians[i];

        // Apply depth slice clipping plane
        if (g.y < depthSliceY) continue;

        // Wave surface perturbation
        let curY = g.y;
        if (g.category === 'WATER_SURFACE') {
          curY += Math.sin(g.x * 0.25 + timeWave) * 0.25 + Math.cos(g.z * 0.25 + timeWave) * 0.2;
        } else if (g.category === 'GHOST_NET') {
          curY += Math.sin(g.x * 0.3 + timeWave * 0.8) * 0.08;
        }

        const proj = project3D(g.x, curY, g.z);
        if (!proj) continue;

        // Out-of-bounds clipping with margin
        if (
          proj.screenX < -60 ||
          proj.screenX > width + 60 ||
          proj.screenY < -60 ||
          proj.screenY > height + 60
        ) {
          continue;
        }

        // Screen space projected Gaussian radius based on 3D scale and perspective depth
        const meanScale = ((g.scaleX + g.scaleY + g.scaleZ) / 3) * splatScale;
        const radius = Math.max(1.2, (meanScale / proj.depth) * fovScale);

        // Color computation depending on active Shader Render Mode
        let colorStr = '';
        const alpha = g.alpha;

        if (renderMode === 'RADIANCE') {
          // True photorealistic Radiance Field
          if (g.category === 'GHOST_NET') {
            colorStr = `rgba(${g.r}, ${g.g}, ${g.b}, ${alpha})`;
          } else if (g.category === 'PLASTIC_BOTTLE') {
            colorStr = `rgba(160, 230, 255, ${alpha})`;
          } else if (g.category === 'PLASTIC_BAG') {
            colorStr = `rgba(250, 210, 80, ${alpha})`;
          } else if (g.category === 'WATER_SURFACE') {
            colorStr = `rgba(${g.r}, ${g.g}, ${g.b}, ${alpha * 0.6})`;
          } else if (g.category === 'WATER_COLUMN') {
            colorStr = `rgba(10, 90, 160, ${alpha * 0.35})`;
          } else {
            colorStr = `rgba(${g.r}, ${g.g}, ${g.b}, ${alpha})`;
          }
        } else if (renderMode === 'DEPTH_ELEVATION') {
          // False-color depth mapping: 0m (Surface cyan) -> -3.5m (Deep violet)
          const normDepth = Math.min(1.0, Math.max(0.0, g.depthMeters / 4.0));
          const hue = 180 + normDepth * 140; // 180 (cyan) -> 320 (magenta)
          colorStr = `hsla(${hue}, 85%, 55%, ${Math.min(1.0, alpha + 0.15)})`;
        } else if (renderMode === 'SEMANTIC_CLASSES') {
          // AI Semantic segmentation classes
          if (g.category === 'GHOST_NET') {
            colorStr = `rgba(239, 68, 68, ${alpha + 0.2})`; // Red
          } else if (g.category === 'PLASTIC_BOTTLE') {
            colorStr = `rgba(56, 189, 248, ${alpha + 0.2})`; // Cyan
          } else if (g.category === 'PLASTIC_BAG') {
            colorStr = `rgba(245, 158, 11, ${alpha + 0.2})`; // Amber
          } else if (g.category === 'SEABED_CORAL') {
            colorStr = `rgba(16, 185, 129, ${alpha + 0.2})`; // Emerald Coral Safe-zone
          } else {
            colorStr = `rgba(71, 85, 105, ${alpha * 0.4})`; // Slate ocean
          }
        } else if (renderMode === 'THERMAL_FLIR') {
          // Long-Wave Infrared false-color FLIR palette (Ironbow)
          const heatVal = g.category === 'GHOST_NET' ? 0.92 : g.category === 'PLASTIC_BOTTLE' ? 0.65 : 0.25;
          const r = Math.min(255, Math.floor(heatVal * 290));
          const gr = Math.min(255, Math.floor(heatVal * heatVal * 255));
          const b = Math.min(255, Math.floor((1 - heatVal) * 200));
          colorStr = `rgba(${r}, ${gr}, ${b}, ${alpha + 0.1})`;
        } else if (renderMode === 'COVARIANCE_ELLIPSOIDS') {
          // Ellipsoids mode
          colorStr = g.category === 'GHOST_NET' ? 'rgba(239, 68, 68, 0.9)' : 'rgba(56, 189, 248, 0.6)';
        }

        visibleSplats.push({ g, proj, radius, colorStr });
      }

      // Sort back-to-front (descending depth)
      visibleSplats.sort((a, b) => b.proj.depth - a.proj.depth);

      // Render 3D Gaussian Splats with radial falloff or Ellipsoids
      for (let i = 0; i < visibleSplats.length; i++) {
        const { g, proj, radius, colorStr } = visibleSplats[i];

        if (renderMode === 'COVARIANCE_ELLIPSOIDS') {
          // Draw oriented 3D covariance ellipses with axis lines
          ctx.strokeStyle = colorStr;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(
            proj.screenX,
            proj.screenY,
            Math.max(2, radius * 1.3),
            Math.max(1.5, radius * 0.7),
            g.rotY,
            0,
            Math.PI * 2
          );
          ctx.stroke();
        } else {
          // High-fidelity 2D Gaussian Radial Splat
          const radGrad = ctx.createRadialGradient(
            proj.screenX,
            proj.screenY,
            0,
            proj.screenX,
            proj.screenY,
            radius
          );
          radGrad.addColorStop(0, colorStr);
          radGrad.addColorStop(0.7, colorStr.replace(/[\d.]+\)$/, '0.3)'));
          radGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.fillStyle = radGrad;
          ctx.beginPath();
          ctx.arc(proj.screenX, proj.screenY, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3D Spatial Bounding Boxes and Floating Coordinate Anchors
      if (showWireframeBounds) {
        // Track #1042 Bounding Box (Ghost Net)
        const minX = 8 - 6;
        const maxX = 8 + 6;
        const minZ = 6 - 5;
        const maxZ = 6 + 5;
        const minY = -2.85;
        const maxY = 0.1;

        const corners = [
          project3D(minX, minY, minZ),
          project3D(maxX, minY, minZ),
          project3D(maxX, minY, maxZ),
          project3D(minX, minY, maxZ),
          project3D(minX, maxY, minZ),
          project3D(maxX, maxY, minZ),
          project3D(maxX, maxY, maxZ),
          project3D(minX, maxY, maxZ),
        ];

        if (corners.every((c) => c !== null)) {
          const isSelected = selectedDebrisId === 'TRACK #1042';
          ctx.strokeStyle = isSelected ? '#ef4444' : 'rgba(239, 68, 68, 0.4)';
          ctx.lineWidth = isSelected ? 2 : 1;
          ctx.setLineDash([4, 4]);

          // Draw 12 bounding box edges
          const edges = [
            [0, 1], [1, 2], [2, 3], [3, 0],
            [4, 5], [5, 6], [6, 7], [7, 4],
            [0, 4], [1, 5], [2, 6], [3, 7],
          ];

          edges.forEach(([i, j]) => {
            const c1 = corners[i]!;
            const c2 = corners[j]!;
            ctx.beginPath();
            ctx.moveTo(c1.screenX, c1.screenY);
            ctx.lineTo(c2.screenX, c2.screenY);
            ctx.stroke();
          });
          ctx.setLineDash([]);

          // 3D Anchor Badge Hovering above Track #1042
          const topCenter = project3D(8, 0.6, 6);
          if (topCenter) {
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(topCenter.screenX, topCenter.screenY, 5, 0, Math.PI * 2);
            ctx.fill();

            // Label Card on Canvas
            ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(topCenter.screenX - 70, topCenter.screenY - 34, 140, 26, 6);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 11px JetBrains Mono, monospace';
            ctx.fillText('TRACK #1042 [RISK 89]', topCenter.screenX - 62, topCenter.screenY - 18);
          }
        }

        // Track-1028 Anchor (Bottle)
        const pBot = project3D(-12, 0.4, -8);
        if (pBot) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(pBot.screenX - 50, pBot.screenY - 24, 100, 20, 4);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 10px JetBrains Mono, monospace';
          ctx.fillText('TRACK-1028 (42m)', pBot.screenX - 44, pBot.screenY - 10);
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationFrameId);
  }, [
    baseGaussians,
    cameraAngleX,
    cameraAngleY,
    cameraDistance,
    cameraTarget,
    renderMode,
    splatDensity,
    splatScale,
    depthSliceY,
    isAutoRotate,
    isDragging,
    showWireframeBounds,
    showFrustum,
    showBathymetryGrid,
    selectedDebrisId,
  ]);

  // Mouse & Touch Event Handlers for 3D Camera Manipulation
  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDragging(true);
    setDragMode(e.button === 2 || e.shiftKey ? 'PAN' : 'ROTATE');
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging) return;

    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;

    if (dragMode === 'ROTATE') {
      setCameraAngleY((y) => (y + dx * 0.45) % 360);
      setCameraAngleX((x) => Math.max(-60, Math.min(85, x - dy * 0.45)));
    } else {
      // Pan camera target in 3D
      const scale = cameraDistance * 0.0012;
      setCameraTarget((prev) => ({
        x: prev.x - dx * scale,
        y: prev.y + dy * scale,
        z: prev.z,
      }));
    }

    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setCameraDistance((dist) => Math.max(30, Math.min(260, dist + e.deltaY * 0.15)));
  };

  // Camera Presets
  const setPresetView = (preset: 'TOP_DOWN' | 'OBLIQUE' | 'WATERLINE' | 'SUBSURFACE' | 'FOCUS_NET') => {
    setIsAutoRotate(false);
    if (preset === 'TOP_DOWN') {
      setCameraAngleX(82);
      setCameraAngleY(0);
      setCameraDistance(150);
      setCameraTarget({ x: 0, y: 0, z: 0 });
    } else if (preset === 'OBLIQUE') {
      setCameraAngleX(38);
      setCameraAngleY(45);
      setCameraDistance(135);
      setCameraTarget({ x: 0, y: -0.5, z: 0 });
    } else if (preset === 'WATERLINE') {
      setCameraAngleX(4);
      setCameraAngleY(30);
      setCameraDistance(110);
      setCameraTarget({ x: 4, y: -0.2, z: 4 });
    } else if (preset === 'SUBSURFACE') {
      setCameraAngleX(-28);
      setCameraAngleY(55);
      setCameraDistance(120);
      setCameraTarget({ x: 6, y: -2.0, z: 6 });
    } else if (preset === 'FOCUS_NET') {
      setCameraAngleX(25);
      setCameraAngleY(60);
      setCameraDistance(65);
      setCameraTarget({ x: 8, y: -1.2, z: 6 });
      setSelectedDebrisId('TRACK #1042');
    }
  };

  return (
    <div className={`flex flex-col rounded-2xl border border-sky-900/15 bg-[#FFFFFF] shadow-sm overflow-hidden font-sans ${className}`}>
      {/* 3D GS Header Toolbar */}
      <div className="p-3.5 sm:p-4 border-b border-sky-900/10 flex flex-wrap items-center justify-between gap-3 bg-[#FFFFFF]">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-[#0284C7] to-[#0A2540] text-white shadow-xs">
            <Box className="w-4 h-4 text-sky-100" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#0A1C30] tracking-tight font-sans">
                3D Gaussian Splatting (3DGS) Volumetric Scanner
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-100 text-sky-900 border border-sky-300">
                1.48M GAUSSIANS
              </span>
            </div>
            <p className="text-[11px] text-[#567394]">
              Real-time radiance field reconstruction of marine water column, submerged derelict gear, and bathymetry
            </p>
          </div>
        </div>

        {/* Render Shader Mode Selector */}
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#EBF3F9] border border-sky-900/15">
          {(
            [
              { id: 'RADIANCE', label: 'Radiance RGB' },
              { id: 'DEPTH_ELEVATION', label: 'Depth Bathymetry' },
              { id: 'SEMANTIC_CLASSES', label: 'Semantic AI' },
              { id: 'COVARIANCE_ELLIPSOIDS', label: '3D Covariance' },
              { id: 'THERMAL_FLIR', label: 'Thermal EO/IR' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              onClick={() => setRenderMode(mode.id)}
              className={`px-2.5 py-1 rounded text-xs font-mono font-medium transition-colors ${
                renderMode === mode.id
                  ? 'bg-[#0A2540] text-white font-semibold shadow-xs'
                  : 'text-[#567394] hover:text-[#0A1C30]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main 3D Canvas Stage */}
      <div className="relative aspect-[16/9] w-full bg-[#051322] overflow-hidden select-none group">
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
          onContextMenu={(e) => e.preventDefault()}
          className="w-full h-full cursor-grab active:cursor-grabbing block"
        />

        {/* Top-Left Telemetry Overlay */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10 pointer-events-none text-xs font-mono">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-sky-950/85 backdrop-blur-md border border-sky-400/20 text-white">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-bold text-white">3DGS ENGINE v2.4</span>
            <span className="text-white/30">|</span>
            <span className="text-emerald-400">60 FPS (16.6ms)</span>
            <span className="text-white/30">|</span>
            <span>PSNR: 34.8 dB</span>
          </div>

          <div className="px-3 py-1.5 rounded-lg bg-sky-950/85 backdrop-blur-md border border-sky-400/20 text-[11px] text-white/80 space-y-0.5">
            <div>CAM PITCH: {cameraAngleX.toFixed(1)}° • YAW: {cameraAngleY.toFixed(1)}°</div>
            <div>ZOOM DIST: {cameraDistance.toFixed(0)}m • FOV: 45°</div>
            <div className="text-cyan-300">PENETRATION DEPTH: -4.5m MSL</div>
          </div>
        </div>

        {/* Top-Right Quick Perspective Camera Presets */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <div className="p-1 rounded-xl bg-sky-950/85 backdrop-blur-md border border-sky-400/20 flex items-center gap-1">
            <button
              onClick={() => setPresetView('TOP_DOWN')}
              className="px-2 py-1 text-[11px] font-mono text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
              title="Aerial Top-Down 90°"
            >
              Nadir (90°)
            </button>
            <button
              onClick={() => setPresetView('OBLIQUE')}
              className="px-2 py-1 text-[11px] font-mono text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
              title="Oblique Patrol 45°"
            >
              Oblique (45°)
            </button>
            <button
              onClick={() => setPresetView('WATERLINE')}
              className="px-2 py-1 text-[11px] font-mono text-white/80 hover:text-white hover:bg-white/10 rounded transition-colors"
              title="Waterline Surface View"
            >
              Waterline (0°)
            </button>
            <button
              onClick={() => setPresetView('SUBSURFACE')}
              className="px-2 py-1 text-[11px] font-mono text-cyan-300 hover:text-cyan-100 hover:bg-cyan-950/40 rounded transition-colors font-bold"
              title="Subsurface Bathymetric View"
            >
              Subsurface (-35°)
            </button>
            <button
              onClick={() => setPresetView('FOCUS_NET')}
              className="px-2.5 py-1 text-[11px] font-mono text-rose-300 bg-rose-950/60 hover:bg-rose-900/80 rounded transition-colors font-bold border border-rose-600/40"
              title="Focus 3D Orbit on Track #1042 Net"
            >
              Focus Track #1042
            </button>
          </div>
        </div>

        {/* Bottom Floating Control Bar */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between z-10 pointer-events-auto">
          {/* Slicing Plane & Layer Toggles */}
          <div className="flex items-center gap-2 p-1.5 rounded-xl bg-sky-950/85 backdrop-blur-md border border-sky-400/20 text-xs text-white">
            <button
              onClick={() => setIsAutoRotate(!isAutoRotate)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-colors ${
                isAutoRotate ? 'bg-sky-500 text-white font-bold' : 'text-white/70 hover:text-white'
              }`}
            >
              {isAutoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>Orbit: {isAutoRotate ? 'ON' : 'PAUSED'}</span>
            </button>

            <div className="h-4 w-px bg-white/20" />

            <button
              onClick={() => setShowWireframeBounds(!showWireframeBounds)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors ${
                showWireframeBounds ? 'bg-white/20 text-white font-bold' : 'text-white/50 hover:text-white'
              }`}
            >
              3D Bounds: {showWireframeBounds ? 'ON' : 'OFF'}
            </button>

            <button
              onClick={() => setShowFrustum(!showFrustum)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-colors ${
                showFrustum ? 'bg-white/20 text-white font-bold' : 'text-white/50 hover:text-white'
              }`}
            >
              Frustum: {showFrustum ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Mouse Gestures Hint */}
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-sky-950/80 backdrop-blur-md border border-sky-400/20 text-[11px] font-mono text-sky-200/80">
            <Move className="w-3.5 h-3.5 text-sky-400/60" />
            <span>Left-drag: Orbit • Right-drag: Pan • Scroll: Zoom</span>
          </div>
        </div>
      </div>

      {/* Slicing Controls & Volumetric Metrics Dashboard */}
      <div className="p-4 sm:p-5 border-t border-sky-900/10 space-y-4 bg-[#FFFFFF]">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Depth Slicing Plane & Splat Density Sliders */}
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#0A1C30] font-mono text-[11px] uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#0284C7]" />
                Depth Slicing Plane (Water Column Elevation)
              </span>
              <strong className="text-[#0A1C30] font-mono">{depthSliceY.toFixed(2)} m MSL</strong>
            </div>

            <input
              type="range"
              min={-4.5}
              max={0.2}
              step={0.1}
              value={depthSliceY}
              onChange={(e) => setDepthSliceY(Number(e.target.value))}
              className="w-full accent-[#0284C7] cursor-pointer"
            />

            <div className="flex justify-between text-[10px] font-mono text-[#567394]">
              <span>-4.5m (Full Seabed)</span>
              <span>-2.0m (Sagging Net Pocket)</span>
              <span>0.0m (Surface Only)</span>
            </div>

            <div className="pt-2 border-t border-sky-900/10 flex items-center justify-between">
              <span className="text-[#567394] font-mono text-[11px]">Gaussian Scale Factor:</span>
              <div className="flex items-center gap-2">
                {[0.8, 1.2, 1.6].map((scale) => (
                  <button
                    key={scale}
                    onClick={() => setSplatScale(scale)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono ${
                      splatScale === scale
                        ? 'bg-[#0A2540] text-white font-bold'
                        : 'bg-[#EBF3F9] text-[#567394] hover:text-[#0A1C30]'
                    }`}
                  >
                    {scale}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3D Volumetric Selected Target Diagnostics Card (2 cols) */}
          <div className="md:col-span-2 p-4 rounded-xl border border-sky-900/15 bg-gradient-to-br from-[#F0F6FA] to-[#E8F2FA] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-rose-600" />
                <h4 className="text-xs font-bold font-mono text-[#0A1C30] uppercase tracking-wider">
                  3D Volumetric Debris Profiler: {selectedDebrisInfo?.trackId || 'TRACK #1042'}
                </h4>
              </div>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-800 border border-rose-200">
                CRITICAL THREAT (89/100)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-[#FFFFFF] border border-sky-900/10 space-y-0.5">
                <span className="text-[10px] text-[#567394] block font-semibold">SUBMERGED VOL</span>
                <span className="text-sm font-bold text-[#0A1C30]">{selectedDebrisInfo?.submergedVolumeM3} m³</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FFFFFF] border border-sky-900/10 space-y-0.5">
                <span className="text-[10px] text-[#567394] block font-semibold">DEPTH RANGE</span>
                <span className="text-sm font-bold text-[#0A1C30]">{selectedDebrisInfo?.depthRange}</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FFFFFF] border border-sky-900/10 space-y-0.5">
                <span className="text-[10px] text-[#567394] block font-semibold">ESTIMATED MASS</span>
                <span className="text-sm font-bold text-[#0A1C30]">{selectedDebrisInfo?.estimatedMassKg} kg</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#FFFFFF] border border-sky-900/10 space-y-0.5">
                <span className="text-[10px] text-[#567394] block font-semibold">DRIFT BEARING</span>
                <span className="text-sm font-bold text-rose-700">{selectedDebrisInfo?.driftVector}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] font-mono text-[#567394] pt-1">
              <span>{selectedDebrisInfo?.submergedEntanglementRisk}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPresetView('FOCUS_NET')}
                  className="px-2.5 py-1 rounded bg-[#FFFFFF] hover:bg-[#EBF3F9] border border-sky-900/15 text-[#0A1C30] font-semibold text-xs transition-colors shadow-xs"
                >
                  3D Orbit Lock
                </button>
                {onSelectTrack && (
                  <button
                    onClick={() => onSelectTrack(selectedDebrisId)}
                    className="px-3 py-1 rounded bg-[#0A2540] hover:bg-[#0c3156] text-white font-semibold text-xs transition-colors shadow-xs"
                  >
                    View Detection Dossier →
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
