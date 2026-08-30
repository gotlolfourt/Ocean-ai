export type UserRole = 'ADMIN' | 'FIELD_OPERATOR' | 'ENVIRONMENTAL_OFFICER' | 'CLEANUP_TEAM';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organizationId: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
  lastLogin: string;
}

export interface Organization {
  id: string;
  name: string;
  type: string;
  contactEmail: string;
  createdAt: string;
}

export type DeviceType = 'CAMERA' | 'DRONE' | 'GPS_GATEWAY' | 'AIS_GATEWAY' | 'RADAR';
export type DeviceStatus = 'ONLINE' | 'OFFLINE' | 'DEGRADED' | 'MAINTENANCE';

export interface Device {
  id: string;
  organizationId: string;
  name: string;
  type: DeviceType;
  model: string;
  serialNumber: string;
  status: DeviceStatus;
  latitude: number;
  longitude: number;
  lastSeen: string;
  zoneName?: string;
  latencyMs?: number;
  uptimePercentage?: number;
  batteryLevel?: number;
  uptimeHours: number;
  createdAt: string;
  cameraConfig?: {
    resolution: string;
    fps: number;
    streamUrl: string;
    fov: number;
    zoom: number;
    pan: number;
    tilt: number;
    infrared: boolean;
    status: 'ONLINE' | 'STREAMING' | 'NO_SIGNAL' | 'LOW_FPS' | 'DISCONNECTED';
  };
}

export interface MonitoringZone {
  id: string;
  name: string;
  description: string;
  polygon: [number, number][];
  center: [number, number];
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  environmentType: 'CORAL_REEF' | 'COASTAL_BEACH' | 'MANGROVE' | 'SHIPPING_CHANNEL' | 'HARBOR';
  active: boolean;
  debrisCount: number;
  createdAt: string;
}

export type DebrisCategory = 
  | 'Plastic Bottle'
  | 'Plastic Bag' 
  | 'Fishing Net' 
  | 'Rope' 
  | 'Metal' 
  | 'Glass' 
  | 'Wood' 
  | 'Mixed Waste' 
  | 'Plastic'
  | 'Bottle'
  | 'Unknown';

export interface DebrisClass {
  id: string;
  name: DebrisCategory;
  parentClass: 'Plastic' | 'Fishing Gear' | 'Metals & Glass' | 'Organic' | 'Other';
  description: string;
  riskWeight: number;
  color: string;
}

export type DetectionStatus = 'NEW' | 'VALIDATING' | 'CONFIRMED' | 'TRACKING' | 'LOST' | 'FALSE_POSITIVE' | 'EXPIRED' | 'RESOLVED';

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RiskFactor {
  name: string;
  score: number;
  reason: string;
}

export interface Detection {
  id: string;
  deviceId: string;
  deviceName: string;
  zoneId: string;
  zoneName: string;
  timestamp: string;
  latitude: number;
  longitude: number;
  className: DebrisCategory;
  parentClass: string;
  confidence: number;
  estimatedSizeMeters: number;
  estimatedDistanceMeters: number;
  riskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskExplanation: RiskFactor[];
  status: DetectionStatus;
  imageUrl: string;
  videoTimestamp?: string;
  trackId?: string;
  bbox?: BoundingBox;
  missionId?: string;
  createdAt: string;
}

export interface TrackPoint {
  id: string;
  trackId: string;
  timestamp: string;
  latitude: number;
  longitude: number;
  confidence: number;
  speedKmh: number;
}

export interface Track {
  id: string;
  externalId: string;
  detectionId: string;
  className: DebrisCategory;
  firstSeen: string;
  lastSeen: string;
  currentLatitude: number;
  currentLongitude: number;
  velocityKmh: number;
  direction: 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW';
  status: 'ACTIVE' | 'LOST' | 'RECOVERED';
  points: TrackPoint[];
}

export type AlertSeverity = 'INFO' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type AlertStatus = 'TRIGGERED' | 'ACKNOWLEDGED' | 'INVESTIGATING' | 'ACTION_REQUIRED' | 'ASSIGNED' | 'RESOLVED' | 'DISMISSED';

export interface Alert {
  id: string;
  detectionId?: string;
  detectionClassName?: string;
  trackId?: string;
  type: string;
  severity: AlertSeverity;
  message: string;
  riskScore: number;
  latitude: number;
  longitude: number;
  zoneName: string;
  status: AlertStatus;
  createdAt: string;
  acknowledgedAt?: string;
  resolvedAt?: string;
  assignedTo?: string;
  missionId?: string;
}

export interface Hotspot {
  id: string;
  name: string;
  zoneId: string;
  zoneName?: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'CLEANED';
  detectionCount: number;
  trendPercentage: number;
  estimatedMassKg?: number;
  debrisBreakdown?: Record<string, number>;
  debrisComposition?: {
    plastic: number;
    fishingGear: number;
    other: number;
  };
  lastCleanupDate?: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  createdAt: string;
}

export type CleanupStatus = 'DRAFT' | 'SCHEDULED' | 'ASSIGNED' | 'IN_PROGRESS' | 'PAUSED' | 'COMPLETED' | 'CANCELLED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type CleanupPriority = Priority;

export interface CleanupEvidence {
  id: string;
  missionId: string;
  type: 'BEFORE' | 'DURING' | 'AFTER';
  fileUrl: string;
  imageUrl?: string;
  caption: string;
  notes?: string;
  uploadedBy?: string;
  timestamp?: string;
}

export interface CleanupMission {
  id: string;
  missionCode?: string;
  title: string;
  zoneId: string;
  zoneName: string;
  hotspotId?: string;
  detectionIds: string[];
  createdBy: string;
  assignedTeam: string;
  priority: CleanupPriority;
  status: CleanupStatus;
  scheduledAt?: string;
  scheduledDate?: string;
  startedAt?: string;
  completedAt?: string;
  estimatedQuantityKg: number;
  actualQuantityKg?: number;
  detectionsCount?: number;
  notes: string;
  evidence: CleanupEvidence[];
  createdAt: string;
  updatedAt: string;
}

export interface AIModel {
  id: string;
  name: string;
  version: string;
  framework: string;
  modelUrl: string;
  accuracy: number;
  precision: number;
  recall: number;
  mapScore: number;
  status: 'PRODUCTION' | 'STAGING' | 'BENCHMARKING' | 'TRAINING';
  classes: string[];
  latencyMs: number;
  createdAt: string;
}

export interface ProcessingJob {
  id: string;
  sourceId: string;
  fileName: string;
  fileType: 'IMAGE' | 'VIDEO' | 'DRONE_STREAM';
  fileSizeMb: number;
  modelId: string;
  status: 'QUEUED' | 'VALIDATING' | 'FRAME_EXTRACTION' | 'AI_DETECTION' | 'CLASSIFICATION' | 'TRACKING' | 'RISK_ANALYSIS' | 'COMPLETED' | 'FAILED';
  progress: number;
  framesProcessed: number;
  detectionsCreated: number;
  startedAt: string;
  completedAt?: string;
  errorMessage?: string;
}

export interface VesselAisTarget {
  id: string;
  mmsi: string;
  name: string;
  type: string;
  latitude: number;
  longitude: number;
  speedKnots: number;
  courseDeg: number;
  destination: string;
}

export interface SystemHealth {
  systemState: 'ONLINE' | 'DEGRADED' | 'OFFLINE' | 'MAINTENANCE';
  cameraState: 'ONLINE' | 'STREAMING' | 'LOW_FPS' | 'DISCONNECTED';
  aiState: 'READY' | 'RUNNING' | 'DEGRADED' | 'STOPPED';
  gpsState: 'VALID' | 'SEARCHING' | 'LOW_ACCURACY';
  activeCameras: number;
  totalCameras: number;
  streamFps: number;
  aiInferenceLatencyMs: number;
  offlineMode: boolean;
  queuedSyncEvents: number;
}
