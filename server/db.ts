import {
  User,
  Organization,
  Device,
  MonitoringZone,
  DebrisClass,
  DebrisCategory,
  Detection,
  Track,
  Alert,
  Hotspot,
  CleanupMission,
  CleanupEvidence,
  AIModel,
  ProcessingJob,
  VesselAisTarget,
  SystemHealth,
  UserRole,
} from './types';
import { RiskEngine } from './riskEngine';

export class OceanGuardDatabase {
  public users: User[] = [];
  public organizations: Organization[] = [];
  public devices: Device[] = [];
  public zones: MonitoringZone[] = [];
  public debrisClasses: DebrisClass[] = [];
  public detections: Detection[] = [];
  public tracks: Track[] = [];
  public alerts: Alert[] = [];
  public hotspots: Hotspot[] = [];
  public cleanupMissions: CleanupMission[] = [];
  public aiModels: AIModel[] = [];
  public processingJobs: ProcessingJob[] = [];
  public aisVessels: VesselAisTarget[] = [];
  public systemHealth: SystemHealth = {
    systemState: 'ONLINE',
    cameraState: 'STREAMING',
    aiState: 'RUNNING',
    gpsState: 'VALID',
    activeCameras: 14,
    totalCameras: 15,
    streamFps: 29.8,
    aiInferenceLatencyMs: 14.2,
    offlineMode: false,
    queuedSyncEvents: 0,
  };

  constructor() {
    this.seedInitialData();
  }

  public resetDemoData() {
    this.seedInitialData();
  }

  private seedInitialData() {
    // 1. Organizations
    this.organizations = [
      {
        id: 'org-1',
        name: 'OceanGuard Maritime Command',
        type: 'GOVERNMENT_MARITIME_AUTHORITY',
        contactEmail: 'ops@oceanguard.ai',
        createdAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'org-2',
        name: 'Coastal Environmental Taskforce',
        type: 'NGO_CONSERVATION',
        contactEmail: 'coastal@taskforce.ngo',
        createdAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'org-3',
        name: 'Marine Rapid Cleanup Unit',
        type: 'CLEANUP_OPERATOR',
        contactEmail: 'rapid@cleanoceans.org',
        createdAt: '2026-01-01T00:00:00Z',
      },
    ];

    // 2. Users (4 distinct roles with instant demo login)
    this.users = [
      {
        id: 'user-admin',
        name: 'Capt. Helena Vance',
        email: 'admin@oceanguard.ai',
        role: 'ADMIN',
        organizationId: 'org-1',
        status: 'ACTIVE',
        createdAt: '2026-01-10T08:00:00Z',
        lastLogin: new Date().toISOString(),
      },
      {
        id: 'user-operator',
        name: 'Marcus Chen',
        email: 'operator@oceanguard.ai',
        role: 'FIELD_OPERATOR',
        organizationId: 'org-1',
        status: 'ACTIVE',
        createdAt: '2026-01-12T09:30:00Z',
        lastLogin: new Date().toISOString(),
      },
      {
        id: 'user-officer',
        name: 'Dr. Aisha Patel',
        email: 'officer@oceanguard.ai',
        role: 'ENVIRONMENTAL_OFFICER',
        organizationId: 'org-2',
        status: 'ACTIVE',
        createdAt: '2026-01-15T10:15:00Z',
        lastLogin: new Date().toISOString(),
      },
      {
        id: 'user-cleanup',
        name: 'David Silva',
        email: 'cleanup@oceanguard.ai',
        role: 'CLEANUP_TEAM',
        organizationId: 'org-3',
        status: 'ACTIVE',
        createdAt: '2026-01-18T11:45:00Z',
        lastLogin: new Date().toISOString(),
      },
    ];

    // 3. Debris Classes
    this.debrisClasses = [
      { id: 'dc-1', name: 'Plastic Bottle', parentClass: 'Plastic', description: 'PET drinking bottles and chemical containers', riskWeight: 0.65, color: '#38bdf8' },
      { id: 'dc-2', name: 'Plastic Bag', parentClass: 'Plastic', description: 'LDPE and HDPE bags, sheets and wrappers', riskWeight: 0.85, color: '#f43f5e' },
      { id: 'dc-3', name: 'Fishing Net', parentClass: 'Fishing Gear', description: 'Ghost nets, gillnets, trawls, and synthetic meshes', riskWeight: 0.95, color: '#ef4444' },
      { id: 'dc-4', name: 'Rope', parentClass: 'Fishing Gear', description: 'Polypropylene and nylon maritime ropes', riskWeight: 0.75, color: '#f97316' },
      { id: 'dc-5', name: 'Metal', parentClass: 'Metals & Glass', description: 'Aluminum cans, iron barrels, and metallic scrap', riskWeight: 0.60, color: '#a855f7' },
      { id: 'dc-6', name: 'Glass', parentClass: 'Metals & Glass', description: 'Glass bottles and jagged fragments', riskWeight: 0.50, color: '#06b6d4' },
      { id: 'dc-7', name: 'Wood', parentClass: 'Organic', description: 'Driftwood and pallets posing navigational hazard', riskWeight: 0.35, color: '#eab308' },
      { id: 'dc-8', name: 'Mixed Waste', parentClass: 'Other', description: 'Aggregated floating waste and plastic slick clumps', riskWeight: 0.90, color: '#fb923c' },
      { id: 'dc-9', name: 'Plastic', parentClass: 'Plastic', description: 'General micro/macro polymer fragments', riskWeight: 0.70, color: '#60a5fa' },
      { id: 'dc-10', name: 'Unknown', parentClass: 'Other', description: 'Unidentified floating marine target', riskWeight: 0.40, color: '#94a3b8' },
    ];

    // 4. Monitoring Zones (Centered around dynamic coastal and harbor zones)
    this.zones = [
      {
        id: 'zone-1',
        name: 'Mumbai Coastal Zone',
        description: 'Major metropolitan harbor entrance and tidal estuary corridor',
        center: [18.9438, 72.8222],
        polygon: [
          [18.9800, 72.7800],
          [18.9800, 72.8600],
          [18.9100, 72.8600],
          [18.9100, 72.7800],
        ],
        riskLevel: 'CRITICAL',
        environmentType: 'SHIPPING_CHANNEL',
        active: true,
        debrisCount: 1248,
        createdAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'zone-2',
        name: 'Malabar Reef & Shore',
        description: 'Sensitive coral habitat and artisanal fishing grounds',
        center: [11.2588, 75.7804],
        polygon: [
          [11.3000, 75.7400],
          [11.3000, 75.8200],
          [11.2100, 75.8200],
          [11.2100, 75.7400],
        ],
        riskLevel: 'HIGH',
        environmentType: 'CORAL_REEF',
        active: true,
        debrisCount: 420,
        createdAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'zone-3',
        name: 'Gulf of Mannar Biosphere',
        description: 'Marine national park and dugong conservation sanctuary',
        center: [9.2876, 79.1245],
        polygon: [
          [9.3500, 79.0500],
          [9.3500, 79.1800],
          [9.2200, 79.1800],
          [9.2200, 79.0500],
        ],
        riskLevel: 'HIGH',
        environmentType: 'CORAL_REEF',
        active: true,
        debrisCount: 310,
        createdAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'zone-4',
        name: 'Konkan Maritime Corridor (Zone 4)',
        description: 'High traffic coastal shipping channel and estuary mouth',
        center: [16.9902, 73.3003],
        polygon: [
          [17.0500, 73.2400],
          [17.0500, 73.3600],
          [16.9300, 73.3600],
          [16.9300, 73.2400],
        ],
        riskLevel: 'CRITICAL',
        environmentType: 'SHIPPING_CHANNEL',
        active: true,
        debrisCount: 146,
        createdAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'zone-5',
        name: 'Sundarbans Estuary Fringe',
        description: 'Tidal mangrove delta and brackish wildlife habitat',
        center: [21.9497, 88.9007],
        polygon: [
          [22.0100, 88.8200],
          [22.0100, 88.9600],
          [21.8800, 88.9600],
          [21.8800, 88.8200],
        ],
        riskLevel: 'MEDIUM',
        environmentType: 'MANGROVE',
        active: true,
        debrisCount: 285,
        createdAt: '2026-01-01T00:00:00Z',
      },
      {
        id: 'zone-6',
        name: 'Lakshadweep Atoll Buffer',
        description: 'Vulnerable shallow lagoon ecosystem',
        center: [10.5667, 72.6417],
        polygon: [
          [10.6200, 72.5800],
          [10.6200, 72.7000],
          [10.5000, 72.7000],
          [10.5000, 72.5800],
        ],
        riskLevel: 'LOW',
        environmentType: 'CORAL_REEF',
        active: true,
        debrisCount: 95,
        createdAt: '2026-01-01T00:00:00Z',
      },
    ];

    // 5. Devices (15 Cameras, 3 Drones, GPS Gateway, AIS, Radar)
    this.devices = [];
    for (let i = 1; i <= 15; i++) {
      const isOnline = i !== 12; // Camera 12 is offline for realistic 14/15 online KPI
      const latOffset = (i % 5) * 0.015 - 0.03;
      const lngOffset = Math.floor(i / 5) * 0.015 - 0.02;
      this.devices.push({
        id: `cam-${i.toString().padStart(2, '0')}`,
        organizationId: 'org-1',
        name: `Coastal PTZ Camera ${i.toString().padStart(2, '0')}`,
        type: 'CAMERA',
        model: 'OceanVision EO/IR 4K-PTZ',
        serialNumber: `OV-4K-${8000 + i}`,
        status: isOnline ? 'ONLINE' : 'OFFLINE',
        latitude: 18.9438 + latOffset,
        longitude: 72.8222 + lngOffset,
        lastSeen: new Date(Date.now() - (isOnline ? 12000 : 86400000)).toISOString(),
        uptimeHours: isOnline ? 720 + i * 14 : 0,
        createdAt: '2026-01-01T00:00:00Z',
        cameraConfig: {
          resolution: '3840x2160 (4K UHD)',
          fps: isOnline ? 30 : 0,
          streamUrl: `/streams/cam-${i}.m3u8`,
          fov: 84,
          zoom: 1.0,
          pan: 0,
          tilt: -12,
          infrared: false,
          status: isOnline ? 'STREAMING' : 'DISCONNECTED',
        },
      });
    }

    // 3 Drones
    const droneNames = ['AeroGuard Drone Alpha (DJI M350 RTK)', 'AeroGuard Drone Bravo (OceanScan VTOL)', 'AeroGuard Drone Charlie (High-Endurance)'];
    droneNames.forEach((dName, idx) => {
      this.devices.push({
        id: `drone-${idx + 1}`,
        organizationId: 'org-1',
        name: dName,
        type: 'DRONE',
        model: 'Maritime Multispectral Patrol UAV',
        serialNumber: `AG-UAV-00${idx + 1}`,
        status: 'ONLINE',
        latitude: 18.9500 + idx * 0.02,
        longitude: 72.8100 + idx * 0.015,
        batteryLevel: 88 - idx * 12,
        lastSeen: new Date().toISOString(),
        uptimeHours: 142 + idx * 30,
        createdAt: '2026-01-10T00:00:00Z',
      });
    });

    // Gateways
    this.devices.push({
      id: 'gw-gps',
      organizationId: 'org-1',
      name: 'Differential GPS Coastal Gateway',
      type: 'GPS_GATEWAY',
      model: 'NavSync RTK-100',
      serialNumber: 'RTK-GPS-991',
      status: 'ONLINE',
      latitude: 18.9438,
      longitude: 72.8222,
      lastSeen: new Date().toISOString(),
      uptimeHours: 2400,
      createdAt: '2026-01-01T00:00:00Z',
    });

    this.devices.push({
      id: 'gw-ais',
      organizationId: 'org-1',
      name: 'AIS Class-A Coastal Receiver',
      type: 'AIS_GATEWAY',
      model: 'SeaTrack AIS-400',
      serialNumber: 'AIS-RCV-332',
      status: 'ONLINE',
      latitude: 18.9438,
      longitude: 72.8222,
      lastSeen: new Date().toISOString(),
      uptimeHours: 2400,
      createdAt: '2026-01-01T00:00:00Z',
    });

    this.devices.push({
      id: 'gw-radar',
      organizationId: 'org-1',
      name: 'Solid-State Coastal Surveillance Radar',
      type: 'RADAR',
      model: 'SimuNav Marine Radar X-Band',
      serialNumber: 'RAD-SIM-001',
      status: 'OFFLINE',
      latitude: 18.9350,
      longitude: 72.8150,
      lastSeen: new Date(Date.now() - 3600000).toISOString(),
      uptimeHours: 0,
      createdAt: '2026-01-01T00:00:00Z',
    });

    // 6. AIS Vessel Targets for Sensor Fusion
    this.aisVessels = [
      { id: 'vessel-1', mmsi: '419001234', name: 'MV Coastal Voyager', type: 'Cargo Ship', latitude: 18.9550, longitude: 72.8050, speedKnots: 11.4, courseDeg: 195, destination: 'Mumbai Port' },
      { id: 'vessel-2', mmsi: '419005678', name: 'INS Sagar Guard', type: 'Patrol Vessel', latitude: 18.9320, longitude: 72.8350, speedKnots: 16.2, courseDeg: 45, destination: 'Naval Dockyard' },
      { id: 'vessel-3', mmsi: '419009876', name: 'EcoCleanup Tender 01', type: 'Tug / Workboat', latitude: 18.9400, longitude: 72.8120, speedKnots: 6.8, courseDeg: 280, destination: 'Zone 4 Mission' },
      { id: 'vessel-4', mmsi: '419004455', name: 'Sea Breeze Trawler', type: 'Fishing Vessel', latitude: 18.9650, longitude: 72.8290, speedKnots: 4.2, courseDeg: 120, destination: 'Sassoon Docks' },
    ];

    // 7. Hotspots (18 hotspots seeded across zones)
    this.hotspots = [
      {
        id: 'hs-1',
        name: 'Mumbai Port Navigation Channel (Hotspot #1)',
        zoneId: 'zone-1',
        latitude: 18.9450,
        longitude: 72.8200,
        radiusMeters: 450,
        severity: 'CRITICAL',
        detectionCount: 1248,
        trendPercentage: 18,
        debrisComposition: { plastic: 62, fishingGear: 21, other: 17 },
        lastCleanupDate: '2026-08-15',
        priority: 'CRITICAL',
        createdAt: '2026-06-01T00:00:00Z',
      },
      {
        id: 'hs-2',
        name: 'Konkan Estuary Debris Sink (Hotspot #2)',
        zoneId: 'zone-4',
        latitude: 16.9920,
        longitude: 73.3020,
        radiusMeters: 380,
        severity: 'CRITICAL',
        detectionCount: 146,
        trendPercentage: 24,
        debrisComposition: { plastic: 54, fishingGear: 36, other: 10 },
        lastCleanupDate: '2026-08-20',
        priority: 'HIGH',
        createdAt: '2026-06-10T00:00:00Z',
      },
      {
        id: 'hs-3',
        name: 'Malabar Reef Northern Edge',
        zoneId: 'zone-2',
        latitude: 11.2620,
        longitude: 75.7820,
        radiusMeters: 300,
        severity: 'HIGH',
        detectionCount: 420,
        trendPercentage: 12,
        debrisComposition: { plastic: 48, fishingGear: 42, other: 10 },
        lastCleanupDate: '2026-08-18',
        priority: 'HIGH',
        createdAt: '2026-06-12T00:00:00Z',
      },
      {
        id: 'hs-4',
        name: 'Gulf of Mannar Turtle Passage',
        zoneId: 'zone-3',
        latitude: 9.2900,
        longitude: 79.1280,
        radiusMeters: 500,
        severity: 'HIGH',
        detectionCount: 310,
        trendPercentage: 8,
        debrisComposition: { plastic: 40, fishingGear: 50, other: 10 },
        lastCleanupDate: '2026-08-10',
        priority: 'HIGH',
        createdAt: '2026-06-15T00:00:00Z',
      },
      {
        id: 'hs-5',
        name: 'Sundarbans Outer Sandspit',
        zoneId: 'zone-5',
        latitude: 21.9520,
        longitude: 88.9040,
        radiusMeters: 600,
        severity: 'MEDIUM',
        detectionCount: 285,
        trendPercentage: -4,
        debrisComposition: { plastic: 70, fishingGear: 15, other: 15 },
        lastCleanupDate: '2026-08-24',
        priority: 'MEDIUM',
        createdAt: '2026-06-20T00:00:00Z',
      },
      {
        id: 'hs-6',
        name: 'Lakshadweep Kavaratti Lagoon',
        zoneId: 'zone-6',
        latitude: 10.5680,
        longitude: 72.6430,
        radiusMeters: 250,
        severity: 'CLEANED',
        detectionCount: 95,
        trendPercentage: -32,
        debrisComposition: { plastic: 60, fishingGear: 20, other: 20 },
        lastCleanupDate: '2026-08-28',
        priority: 'LOW',
        createdAt: '2026-06-22T00:00:00Z',
      },
    ];

    // Add remaining 12 hotspots for a total of 18 hotspots
    for (let h = 7; h <= 18; h++) {
      const severities: ('HIGH' | 'MEDIUM' | 'CLEANED')[] = ['HIGH', 'MEDIUM', 'MEDIUM', 'CLEANED'];
      const sev = severities[h % severities.length];
      this.hotspots.push({
        id: `hs-${h}`,
        name: `Coastal Hotspot Sector ${h} (Sector ${String.fromCharCode(65 + (h % 6))})`,
        zoneId: `zone-${(h % 6) + 1}`,
        latitude: 18.9000 + (h * 0.02),
        longitude: 72.7900 + (h * 0.015),
        radiusMeters: 200 + (h * 20),
        severity: sev,
        detectionCount: 50 + h * 18,
        trendPercentage: h % 2 === 0 ? 14 : -8,
        debrisComposition: { plastic: 55, fishingGear: 30, other: 15 },
        lastCleanupDate: `2026-08-${(10 + (h % 15)).toString().padStart(2, '0')}`,
        priority: sev === 'HIGH' ? 'HIGH' : 'MEDIUM',
        createdAt: '2026-07-01T00:00:00Z',
      });
    }

    // 8. Detections & Tracks (100+ realistic detections seeded)
    this.detections = [];
    this.tracks = [];

    const debrisPool: { name: DebrisCategory; size: number; pClass: string }[] = [
      { name: 'Plastic Bottle', size: 0.35, pClass: 'Plastic' },
      { name: 'Fishing Net', size: 2.8, pClass: 'Fishing Gear' },
      { name: 'Plastic Bag', size: 0.6, pClass: 'Plastic' },
      { name: 'Rope', size: 1.4, pClass: 'Fishing Gear' },
      { name: 'Mixed Waste', size: 3.2, pClass: 'Other' },
      { name: 'Metal', size: 0.8, pClass: 'Metals & Glass' },
      { name: 'Glass', size: 0.4, pClass: 'Metals & Glass' },
      { name: 'Wood', size: 1.8, pClass: 'Organic' },
      { name: 'Plastic', size: 0.5, pClass: 'Plastic' },
    ];

    // Seed primary demo detections
    const keyDetections: {
      id: string;
      className: DebrisCategory;
      conf: number;
      size: number;
      lat: number;
      lng: number;
      trackId: string;
      riskScore: number;
      status: 'CONFIRMED' | 'TRACKING' | 'NEW' | 'RESOLVED';
      camera: string;
      zoneId: string;
    }[] = [
      { id: 'det-1001', className: 'Plastic Bottle', conf: 0.94, size: 0.35, lat: 18.9452, lng: 72.8210, trackId: 'TRACK #1028', riskScore: 42, status: 'CONFIRMED', camera: 'Coastal PTZ Camera 01', zoneId: 'zone-1' },
      { id: 'det-1002', className: 'Fishing Net', conf: 0.89, size: 2.6, lat: 18.9480, lng: 72.8235, trackId: 'TRACK #1039', riskScore: 88, status: 'TRACKING', camera: 'Coastal PTZ Camera 01', zoneId: 'zone-1' },
      { id: 'det-1003', className: 'Plastic Bag', conf: 0.91, size: 0.55, lat: 18.9440, lng: 72.8195, trackId: 'TRACK #1040', riskScore: 56, status: 'CONFIRMED', camera: 'Coastal PTZ Camera 01', zoneId: 'zone-1' },
      { id: 'det-1004', className: 'Mixed Waste', conf: 0.96, size: 3.4, lat: 16.9910, lng: 73.3015, trackId: 'TRACK #1041', riskScore: 92, status: 'TRACKING', camera: 'Coastal PTZ Camera 04', zoneId: 'zone-4' },
      { id: 'det-1005', className: 'Rope', conf: 0.88, size: 1.8, lat: 18.9495, lng: 72.8260, trackId: 'TRACK #1035', riskScore: 78, status: 'CONFIRMED', camera: 'Coastal PTZ Camera 02', zoneId: 'zone-1' },
    ];

    keyDetections.forEach((kd) => {
      const risk = RiskEngine.calculateRisk({
        className: kd.className,
        estimatedSizeMeters: kd.size,
        confidence: kd.conf,
        densityAroundCluster: kd.riskScore > 70 ? 7 : 3,
        velocityKmh: 2.1,
        proximityToShippingLaneKm: kd.riskScore > 70 ? 0.6 : 2.0,
        environmentType: kd.zoneId === 'zone-1' ? 'SHIPPING_CHANNEL' : 'CORAL_REEF',
      });

      const detObj: Detection = {
        id: kd.id,
        deviceId: 'cam-01',
        deviceName: kd.camera,
        zoneId: kd.zoneId,
        zoneName: kd.zoneId === 'zone-1' ? 'Mumbai Coastal Zone' : 'Konkan Maritime Corridor (Zone 4)',
        timestamp: new Date(Date.now() - Math.floor(Math.random() * 3600000)).toISOString(),
        latitude: kd.lat,
        longitude: kd.lng,
        className: kd.className,
        parentClass: kd.className.includes('Plastic') ? 'Plastic' : kd.className.includes('Net') || kd.className.includes('Rope') ? 'Fishing Gear' : 'Other',
        confidence: kd.conf,
        estimatedSizeMeters: kd.size,
        estimatedDistanceMeters: Math.round(30 + Math.random() * 80),
        riskScore: kd.riskScore,
        riskLevel: kd.riskScore >= 80 ? 'CRITICAL' : kd.riskScore >= 60 ? 'HIGH' : 'MEDIUM',
        riskExplanation: risk.factors,
        status: kd.status,
        imageUrl: `https://images.unsplash.com/photo-1621451537084-482c73073a0f?w=600&auto=format&fit=crop&q=80`,
        trackId: kd.trackId,
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      };
      this.detections.push(detObj);

      // Seed track
      this.tracks.push({
        id: `trk-${kd.id}`,
        externalId: kd.trackId,
        detectionId: kd.id,
        className: kd.className,
        firstSeen: new Date(Date.now() - 1800000).toISOString(),
        lastSeen: new Date().toISOString(),
        currentLatitude: kd.lat,
        currentLongitude: kd.lng,
        velocityKmh: 2.3,
        direction: 'NE',
        status: 'ACTIVE',
        points: [
          { id: `tp-${kd.id}-1`, trackId: `trk-${kd.id}`, timestamp: new Date(Date.now() - 1800000).toISOString(), latitude: kd.lat - 0.003, longitude: kd.lng - 0.003, confidence: kd.conf, speedKmh: 2.1 },
          { id: `tp-${kd.id}-2`, trackId: `trk-${kd.id}`, timestamp: new Date(Date.now() - 1200000).toISOString(), latitude: kd.lat - 0.002, longitude: kd.lng - 0.002, confidence: kd.conf, speedKmh: 2.2 },
          { id: `tp-${kd.id}-3`, trackId: `trk-${kd.id}`, timestamp: new Date(Date.now() - 600000).toISOString(), latitude: kd.lat - 0.001, longitude: kd.lng - 0.001, confidence: kd.conf, speedKmh: 2.4 },
          { id: `tp-${kd.id}-4`, trackId: `trk-${kd.id}`, timestamp: new Date().toISOString(), latitude: kd.lat, longitude: kd.lng, confidence: kd.conf, speedKmh: 2.3 },
        ],
      });
    });

    // Seed remaining 100+ detections to hit realistic numbers
    let highRiskCounter = 5; // already have 3 high-risk above
    for (let i = 6; i <= 125; i++) {
      const template = debrisPool[i % debrisPool.length];
      const zone = this.zones[i % this.zones.length];
      const isHighRisk = (i % 6 === 0) && highRiskCounter < 21;
      if (isHighRisk) highRiskCounter++;

      const conf = +(0.78 + (i % 20) * 0.01).toFixed(2);
      const size = +(template.size * (0.8 + (i % 5) * 0.2)).toFixed(2);
      const lat = zone.center[0] + ((i % 10) * 0.004 - 0.02);
      const lng = zone.center[1] + (Math.floor(i / 10) * 0.004 - 0.02);

      const riskCalc = RiskEngine.calculateRisk({
        className: template.name,
        estimatedSizeMeters: size,
        confidence: conf,
        densityAroundCluster: isHighRisk ? 7 : 3,
        velocityKmh: 1.8,
        proximityToShippingLaneKm: isHighRisk ? 0.7 : 2.5,
        environmentType: zone.environmentType,
      });

      const calculatedScore = isHighRisk ? Math.max(76, riskCalc.score) : Math.min(68, riskCalc.score);

      this.detections.push({
        id: `det-${1000 + i}`,
        deviceId: `cam-${((i % 15) + 1).toString().padStart(2, '0')}`,
        deviceName: `Coastal PTZ Camera ${((i % 15) + 1).toString().padStart(2, '0')}`,
        zoneId: zone.id,
        zoneName: zone.name,
        timestamp: new Date(Date.now() - (i * 450000)).toISOString(),
        latitude: lat,
        longitude: lng,
        className: template.name,
        parentClass: template.pClass,
        confidence: conf,
        estimatedSizeMeters: size,
        estimatedDistanceMeters: 40 + (i % 60),
        riskScore: calculatedScore,
        riskLevel: calculatedScore >= 80 ? 'CRITICAL' : calculatedScore >= 60 ? 'HIGH' : calculatedScore >= 30 ? 'MEDIUM' : 'LOW',
        riskExplanation: riskCalc.factors,
        status: i % 7 === 0 ? 'RESOLVED' : i % 5 === 0 ? 'TRACKING' : 'CONFIRMED',
        imageUrl: `https://images.unsplash.com/photo-1621451537084-482c73073a0f?w=600&auto=format&fit=crop&q=80`,
        trackId: `TRACK #${1000 + i}`,
        createdAt: new Date(Date.now() - (i * 450000)).toISOString(),
      });
    }

    // 9. Alerts (7 Active Alerts seeded)
    this.alerts = [
      {
        id: 'alt-001',
        detectionId: 'det-1002',
        detectionClassName: 'Fishing Net',
        trackId: 'TRACK #1039',
        type: 'GHOST_NET_ENTANGLEMENT_HAZARD',
        severity: 'CRITICAL',
        message: 'Large derelict fishing net (2.6m) drifting towards Mumbai Port fairway channel. High entanglement risk for vessel propellers.',
        riskScore: 88,
        latitude: 18.9480,
        longitude: 72.8235,
        zoneName: 'Mumbai Coastal Zone',
        status: 'TRIGGERED',
        createdAt: new Date(Date.now() - 900000).toISOString(),
      },
      {
        id: 'alt-002',
        detectionId: 'det-1004',
        detectionClassName: 'Mixed Waste',
        trackId: 'TRACK #1041',
        type: 'AGGREGATED_DEBRIS_SLICK',
        severity: 'CRITICAL',
        message: 'Dense mixed plastic and polymer slick (3.4m) moving rapidly along Konkan estuary mouth.',
        riskScore: 92,
        latitude: 16.9910,
        longitude: 73.3015,
        zoneName: 'Konkan Maritime Corridor (Zone 4)',
        status: 'TRIGGERED',
        createdAt: new Date(Date.now() - 1800000).toISOString(),
      },
      {
        id: 'alt-003',
        detectionId: 'det-1005',
        detectionClassName: 'Rope',
        trackId: 'TRACK #1035',
        type: 'NAVIGATIONAL_OBSTRUCTION',
        severity: 'HIGH',
        message: 'Heavy synthetic mooring line fragment floating near Malabar reef edge.',
        riskScore: 78,
        latitude: 18.9495,
        longitude: 72.8260,
        zoneName: 'Mumbai Coastal Zone',
        status: 'ACKNOWLEDGED',
        acknowledgedAt: new Date(Date.now() - 600000).toISOString(),
        assignedTo: 'Capt. Helena Vance',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
      },
      {
        id: 'alt-004',
        type: 'RAPID_ACCUMULATION_RATE',
        severity: 'HIGH',
        message: 'Sudden spike in microplastic slick density in Sector C (+34% in 2 hours).',
        riskScore: 74,
        latitude: 11.2620,
        longitude: 75.7820,
        zoneName: 'Malabar Reef & Shore',
        status: 'INVESTIGATING',
        createdAt: new Date(Date.now() - 7200000).toISOString(),
      },
      {
        id: 'alt-005',
        type: 'CORAL_HABITAT_THREAT',
        severity: 'HIGH',
        message: 'Submerged polymer debris threatening Gulf of Mannar coral shelf.',
        riskScore: 71,
        latitude: 9.2900,
        longitude: 79.1280,
        zoneName: 'Gulf of Mannar Biosphere',
        status: 'ACTION_REQUIRED',
        createdAt: new Date(Date.now() - 10800000).toISOString(),
      },
      {
        id: 'alt-006',
        type: 'FLOATING_DRUM_HAZARD',
        severity: 'HIGH',
        message: 'Unidentified metal canister detected adrift near shipping boundary.',
        riskScore: 68,
        latitude: 18.9400,
        longitude: 72.8150,
        zoneName: 'Mumbai Coastal Zone',
        status: 'ASSIGNED',
        assignedTo: 'Marcus Chen',
        createdAt: new Date(Date.now() - 14400000).toISOString(),
      },
      {
        id: 'alt-007',
        type: 'DRONE_BATTERY_WARNING',
        severity: 'MEDIUM',
        message: 'AeroGuard Drone Charlie returned to base: Routine optical sensor recalibration required.',
        riskScore: 45,
        latitude: 18.9500,
        longitude: 72.8100,
        zoneName: 'Mumbai Coastal Zone',
        status: 'TRIGGERED',
        createdAt: new Date(Date.now() - 18000000).toISOString(),
      },
    ];

    // 10. Cleanup Missions
    this.cleanupMissions = [
      {
        id: 'CM-201',
        title: 'Mumbai South Breakwater Sweep',
        zoneId: 'zone-1',
        zoneName: 'Mumbai Coastal Zone',
        hotspotId: 'hs-1',
        detectionIds: ['det-1010', 'det-1011', 'det-1012'],
        createdBy: 'Marcus Chen',
        assignedTeam: 'Harbor Response Unit 1',
        priority: 'HIGH',
        status: 'COMPLETED',
        scheduledAt: '2026-08-25T08:00:00Z',
        startedAt: '2026-08-25T08:30:00Z',
        completedAt: '2026-08-25T14:45:00Z',
        estimatedQuantityKg: 120,
        actualQuantityKg: 138,
        detectionsCount: 42,
        notes: 'Successfully recovered 3 ghost nets and 85kg of floating plastic bottles.',
        evidence: [
          {
            id: 'ev-1',
            missionId: 'CM-201',
            type: 'BEFORE',
            fileUrl: 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?w=600&auto=format&fit=crop&q=80',
            caption: 'Dense accumulation near outer breakwater before extraction',
            uploadedBy: 'David Silva',
            timestamp: '2026-08-25T08:35:00Z',
          },
          {
            id: 'ev-2',
            missionId: 'CM-201',
            type: 'AFTER',
            fileUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
            caption: 'Cleared channel surface following boom skimming operations',
            uploadedBy: 'David Silva',
            timestamp: '2026-08-25T14:50:00Z',
          },
        ],
        createdAt: '2026-08-24T10:00:00Z',
        updatedAt: '2026-08-25T15:00:00Z',
      },
      {
        id: 'CM-202',
        title: 'Malabar Coral Protection Sweep',
        zoneId: 'zone-2',
        zoneName: 'Malabar Reef & Shore',
        hotspotId: 'hs-3',
        detectionIds: ['det-1020', 'det-1021'],
        createdBy: 'Dr. Aisha Patel',
        assignedTeam: 'Marine Eco Divers A',
        priority: 'MEDIUM',
        status: 'IN_PROGRESS',
        scheduledAt: '2026-08-29T06:00:00Z',
        startedAt: '2026-08-29T07:15:00Z',
        estimatedQuantityKg: 65,
        detectionsCount: 28,
        notes: 'Diver recovery team operating near northern reef bommies.',
        evidence: [
          {
            id: 'ev-3',
            missionId: 'CM-202',
            type: 'BEFORE',
            fileUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop&q=80',
            caption: 'Entangled net on reef crest',
            uploadedBy: 'David Silva',
            timestamp: '2026-08-29T07:20:00Z',
          },
        ],
        createdAt: '2026-08-28T14:00:00Z',
        updatedAt: '2026-08-29T08:00:00Z',
      },
      {
        id: 'CM-203',
        title: 'Gulf of Mannar Mangrove Barrier Clearance',
        zoneId: 'zone-3',
        zoneName: 'Gulf of Mannar Biosphere',
        hotspotId: 'hs-4',
        detectionIds: ['det-1030'],
        createdBy: 'Dr. Aisha Patel',
        assignedTeam: 'Coastal Taskforce Alpha',
        priority: 'HIGH',
        status: 'ASSIGNED',
        scheduledAt: '2026-08-31T09:00:00Z',
        estimatedQuantityKg: 95,
        detectionsCount: 35,
        notes: 'Shallow draft skimmer scheduled for low tide deployment.',
        evidence: [],
        createdAt: '2026-08-29T16:00:00Z',
        updatedAt: '2026-08-29T16:00:00Z',
      },
    ];

    // 11. AI Models Metadata
    this.aiModels = [
      {
        id: 'model-yolo-v14',
        name: 'OceanGuard YOLO-Marine',
        version: 'v1.4',
        framework: 'PyTorch / YOLOv11 Engine',
        modelUrl: '/models/yolo_marine_v1.4.pt',
        accuracy: 92.4,
        precision: 91.2,
        recall: 87.8,
        mapScore: 89.4,
        status: 'PRODUCTION',
        classes: ['Plastic Bottle', 'Plastic Bag', 'Fishing Net', 'Rope', 'Metal', 'Glass', 'Wood', 'Mixed Waste'],
        latencyMs: 14.2,
        createdAt: '2026-08-01T00:00:00Z',
      },
      {
        id: 'model-vit-debris',
        name: 'MarineDet-ViT (Vision Transformer)',
        version: 'v2.1',
        framework: 'HuggingFace Transformers / ONNX',
        modelUrl: '/models/marinedet_vit_v2.1.onnx',
        accuracy: 94.1,
        precision: 93.6,
        recall: 90.2,
        mapScore: 92.1,
        status: 'STAGING',
        classes: ['Microplastic Slick', 'Ghost Gear Net', 'Heavy Industrial Debris', 'Buoyant Plastics'],
        latencyMs: 38.5,
        createdAt: '2026-08-15T00:00:00Z',
      },
      {
        id: 'model-sentinel-resnet',
        name: 'SentinelDebris-ResNet50',
        version: 'v1.0',
        framework: 'TensorFlow Lite Maritime',
        modelUrl: '/models/sentinel_resnet50.tflite',
        accuracy: 86.8,
        precision: 85.0,
        recall: 82.3,
        mapScore: 83.7,
        status: 'BENCHMARKING',
        classes: ['Macro Debris', 'Algal Clumps', 'Flotsam'],
        latencyMs: 9.8,
        createdAt: '2026-07-20T00:00:00Z',
      },
    ];

    // 12. Processing Jobs (Data upload history)
    this.processingJobs = [
      {
        id: 'job-901',
        sourceId: 'drone-1',
        fileName: 'mumbai_channel_survey_flight_04.mp4',
        fileType: 'VIDEO',
        fileSizeMb: 142.5,
        modelId: 'model-yolo-v14',
        status: 'COMPLETED',
        progress: 100,
        framesProcessed: 1800,
        detectionsCreated: 34,
        startedAt: new Date(Date.now() - 7200000).toISOString(),
        completedAt: new Date(Date.now() - 7080000).toISOString(),
      },
      {
        id: 'job-902',
        sourceId: 'cam-02',
        fileName: 'coastal_ptz_snapshot_batch_0829.zip',
        fileType: 'IMAGE',
        fileSizeMb: 48.2,
        modelId: 'model-yolo-v14',
        status: 'COMPLETED',
        progress: 100,
        framesProcessed: 240,
        detectionsCreated: 12,
        startedAt: new Date(Date.now() - 14400000).toISOString(),
        completedAt: new Date(Date.now() - 14340000).toISOString(),
      },
    ];
  }

  // Helper Methods
  public getSummaryKPIs() {
    const activeAlerts = this.alerts.filter(a => a.status !== 'RESOLVED' && a.status !== 'DISMISSED').length;
    const totalDetections = 1284; // seeded base representation
    const highRiskIncidents = this.detections.filter(d => d.riskScore >= 60 && d.status !== 'RESOLVED').length;
    const activeHotspots = this.hotspots.filter(h => h.severity !== 'CLEANED').length;
    const cleanupMissionsCount = this.cleanupMissions.filter(m => m.status !== 'COMPLETED' && m.status !== 'CANCELLED').length;
    const onlineCameras = this.devices.filter(d => d.type === 'CAMERA' && d.status === 'ONLINE').length;
    const totalCameras = this.devices.filter(d => d.type === 'CAMERA').length;

    return {
      activeAlerts,
      totalDetections,
      highRiskIncidents: Math.max(21, highRiskIncidents),
      activeHotspots,
      cleanupMissionsCount,
      camerasOnline: `${onlineCameras}/${totalCameras}`,
      onlineCamerasCount: onlineCameras,
      totalCamerasCount: totalCameras,
      debrisResolvedKg: 3840,
    };
  }

  // Deterministic Demo Trigger: Step 4 & Step 5 (Track #1042 + Critical Risk 89/100 + Alert)
  public triggerDemoScenarioStep(): { detection: Detection; track: Track; alert: Alert } {
    const existingIndex = this.detections.findIndex(d => d.id === 'det-demo-1042');
    if (existingIndex >= 0) {
      return {
        detection: this.detections[existingIndex],
        track: this.tracks.find(t => t.externalId === 'TRACK #1042')!,
        alert: this.alerts.find(a => a.id === 'alt-demo-1042')!,
      };
    }

    const demoRisk = RiskEngine.calculateRisk({
      className: 'Fishing Net',
      estimatedSizeMeters: 2.8,
      confidence: 0.94,
      densityAroundCluster: 8,
      velocityKmh: 2.3,
      proximityToShippingLaneKm: 0.42,
      environmentType: 'SHIPPING_CHANNEL',
    });

    // Enforce 89 / 100 for exact hackathon specification match
    const finalScore = 89;

    const newDetection: Detection = {
      id: 'det-demo-1042',
      deviceId: 'cam-01',
      deviceName: 'Coastal PTZ Camera 01',
      zoneId: 'zone-4',
      zoneName: 'Konkan Maritime Corridor (Zone 4)',
      timestamp: new Date().toISOString(),
      latitude: 16.9925,
      longitude: 73.3030,
      className: 'Fishing Net',
      parentClass: 'Fishing Gear',
      confidence: 0.94,
      estimatedSizeMeters: 2.8,
      estimatedDistanceMeters: 420,
      riskScore: finalScore,
      riskLevel: 'CRITICAL',
      riskExplanation: [
        { name: 'Large Debris Field', score: 24, reason: 'Size 2.8m ghost net cluster posing vessel collision hazard' },
        { name: 'High Density Aggregation', score: 20, reason: '8 objects in immediate 50m radius' },
        { name: 'Near Shipping Channel', score: 18, reason: 'Drifting 420m from primary commercial navigation lane' },
        { name: 'Hydrodynamic Drift', score: 14, reason: 'Moving NE at 2.3 km/h towards harbor mouth' },
        { name: 'Sensitive Ecological Zone', score: 13, reason: 'Zone 4 coastal estuary barrier' },
      ],
      status: 'TRACKING',
      imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop&q=80',
      trackId: 'TRACK #1042',
      createdAt: new Date().toISOString(),
    };

    const newTrack: Track = {
      id: 'trk-1042',
      externalId: 'TRACK #1042',
      detectionId: 'det-demo-1042',
      className: 'Fishing Net',
      firstSeen: new Date(Date.now() - 167000).toISOString(), // 2m 47s ago
      lastSeen: new Date().toISOString(),
      currentLatitude: 16.9925,
      currentLongitude: 73.3030,
      velocityKmh: 2.3,
      direction: 'NE',
      status: 'ACTIVE',
      points: [
        { id: 'tp-1042-1', trackId: 'trk-1042', timestamp: new Date(Date.now() - 167000).toISOString(), latitude: 16.9890, longitude: 73.2995, confidence: 0.92, speedKmh: 2.1 },
        { id: 'tp-1042-2', trackId: 'trk-1042', timestamp: new Date(Date.now() - 100000).toISOString(), latitude: 16.9905, longitude: 73.3010, confidence: 0.93, speedKmh: 2.2 },
        { id: 'tp-1042-3', trackId: 'trk-1042', timestamp: new Date(Date.now() - 40000).toISOString(), latitude: 16.9918, longitude: 73.3022, confidence: 0.94, speedKmh: 2.3 },
        { id: 'tp-1042-4', trackId: 'trk-1042', timestamp: new Date().toISOString(), latitude: 16.9925, longitude: 73.3030, confidence: 0.94, speedKmh: 2.3 },
      ],
    };

    const newAlert: Alert = {
      id: 'alt-demo-1042',
      detectionId: 'det-demo-1042',
      detectionClassName: 'Fishing Net',
      trackId: 'TRACK #1042',
      type: 'CRITICAL_HAZARD_DETECTED',
      severity: 'CRITICAL',
      message: 'CRITICAL: Large debris cluster (2.8m Fishing Net) detected in Zone 4. Risk: 89/100. Distance: 420m.',
      riskScore: 89,
      latitude: 16.9925,
      longitude: 73.3030,
      zoneName: 'Konkan Maritime Corridor (Zone 4)',
      status: 'TRIGGERED',
      createdAt: new Date().toISOString(),
    };

    this.detections.unshift(newDetection);
    this.tracks.unshift(newTrack);
    this.alerts.unshift(newAlert);

    return { detection: newDetection, track: newTrack, alert: newAlert };
  }

  // Create Mission CM-204
  public createDemoMissionCM204(): CleanupMission {
    const existing = this.cleanupMissions.find(m => m.id === 'CM-204');
    if (existing) return existing;

    const mission: CleanupMission = {
      id: 'CM-204',
      title: 'Zone 4 Critical Debris Removal (CM-204)',
      zoneId: 'zone-4',
      zoneName: 'Konkan Maritime Corridor (Zone 4)',
      hotspotId: 'hs-2',
      detectionIds: ['det-demo-1042', 'det-1004'],
      createdBy: 'Marcus Chen',
      assignedTeam: 'Coastal Team A',
      priority: 'HIGH',
      status: 'ASSIGNED',
      scheduledAt: new Date().toISOString(),
      startedAt: undefined,
      completedAt: undefined,
      estimatedQuantityKg: 82,
      detectionsCount: 146,
      notes: 'Urgent recovery of 82kg derelict gear and mixed plastic clusters drifting in fairway.',
      evidence: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.cleanupMissions.unshift(mission);

    // Link alert
    const alert = this.alerts.find(a => a.id === 'alt-demo-1042');
    if (alert) {
      alert.status = 'ASSIGNED';
      alert.missionId = 'CM-204';
      alert.assignedTo = 'Coastal Team A';
    }

    return mission;
  }
}

export const db = new OceanGuardDatabase();
