import {
  User,
  SummaryKPIs,
  Detection,
  Track,
  Alert,
  Hotspot,
  CleanupMission,
  Device,
  MonitoringZone,
  AIModel,
  ProcessingJob,
  VesselAisTarget,
  UserRole,
} from '../types';

const API_BASE = '/api';

export class ApiService {
  private static getHeaders() {
    const token = localStorage.getItem('oceanguard_token') || 'jwt_demo_user-operator';
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  }

  // Auth
  public static async login(email: string, password?: string): Promise<{ token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Login failed');
    }
    return res.json();
  }

  public static async demoLogin(role: UserRole): Promise<{ token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/demo-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    return res.json();
  }

  public static async getCurrentUser(): Promise<{ user: User }> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: this.getHeaders(),
    });
    return res.json();
  }

  // Dashboard
  public static async getSummaryKPIs(): Promise<SummaryKPIs> {
    const res = await fetch(`${API_BASE}/dashboard/summary`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async getRecentDetections(): Promise<Detection[]> {
    const res = await fetch(`${API_BASE}/dashboard/recent-detections`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async getDashboardTrends(): Promise<any> {
    const res = await fetch(`${API_BASE}/dashboard/trends`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async getSystemHealth(): Promise<any> {
    const res = await fetch(`${API_BASE}/dashboard/system-health`, { headers: this.getHeaders() });
    return res.json();
  }

  // Detections
  public static async getDetections(params?: {
    className?: string;
    riskLevel?: string;
    status?: string;
    zoneId?: string;
    search?: string;
  }): Promise<Detection[]> {
    const query = new URLSearchParams(params as any).toString();
    const res = await fetch(`${API_BASE}/detections?${query}`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async getDetectionDetail(id: string): Promise<{ detection: Detection; track?: Track }> {
    const res = await fetch(`${API_BASE}/detections/${id}`, { headers: this.getHeaders() });
    if (!res.ok) throw new Error('Detection not found');
    return res.json();
  }

  public static async getDetectionById(id: string): Promise<Detection> {
    const detail = await this.getDetectionDetail(id);
    return detail.detection;
  }

  public static async updateDetectionStatus(id: string, status: string): Promise<Detection> {
    const res = await fetch(`${API_BASE}/detections/${id}/status`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify({ status }),
    });
    return res.json();
  }

  // Alerts
  public static async getAlerts(): Promise<Alert[]> {
    const res = await fetch(`${API_BASE}/alerts`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async updateAlertStatus(id: string, status: string, assignedTo?: string): Promise<Alert> {
    const res = await fetch(`${API_BASE}/alerts/${id}/status`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify({ status, assignedTo }),
    });
    return res.json();
  }

  public static async assignAlert(id: string, assignedTo: string): Promise<Alert> {
    const res = await fetch(`${API_BASE}/alerts/${id}/assign`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ assignedTo }),
    });
    return res.json();
  }

  // Hotspots
  public static async getHotspots(): Promise<Hotspot[]> {
    const res = await fetch(`${API_BASE}/hotspots`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async getHotspotHeatmap(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/hotspots/heatmap`, { headers: this.getHeaders() });
    return res.json();
  }

  // Cleanup Missions
  public static async getCleanupMissions(): Promise<CleanupMission[]> {
    const res = await fetch(`${API_BASE}/cleanup/missions`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async getCleanupMission(id: string): Promise<CleanupMission> {
    const res = await fetch(`${API_BASE}/cleanup/missions/${id}`, { headers: this.getHeaders() });
    if (!res.ok) throw new Error('Mission not found');
    return res.json();
  }

  public static async getCleanupMissionById(id: string): Promise<CleanupMission> {
    return this.getCleanupMission(id);
  }

  public static async createCleanupMission(data: Partial<CleanupMission>): Promise<CleanupMission> {
    const res = await fetch(`${API_BASE}/cleanup/missions`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  }

  public static async updateCleanupMission(id: string, updates: Partial<CleanupMission>): Promise<CleanupMission> {
    const res = await fetch(`${API_BASE}/cleanup/missions/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(updates),
    });
    return res.json();
  }

  public static async updateCleanupMissionStatus(id: string, status: string, actualWeight?: number): Promise<CleanupMission> {
    return this.updateCleanupMission(id, { status: status as any, actualQuantityKg: actualWeight });
  }

  public static async uploadMissionEvidence(
    missionId: string,
    evidence: { type: string; imageUrl?: string; fileUrl?: string; notes?: string; caption?: string; uploadedBy?: string }
  ): Promise<any> {
    const res = await fetch(`${API_BASE}/cleanup/missions/${missionId}/evidence`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({
        type: evidence.type,
        fileUrl: evidence.imageUrl || evidence.fileUrl || '',
        caption: evidence.notes || evidence.caption || 'Photo evidence',
        uploadedBy: evidence.uploadedBy,
      }),
    });
    return res.json();
  }

  // Devices & Gateways
  public static async getDevices(): Promise<Device[]> {
    const res = await fetch(`${API_BASE}/devices`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async updateDevice(id: string, updates: any): Promise<Device> {
    const res = await fetch(`${API_BASE}/devices/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(updates),
    });
    return res.json();
  }

  public static async updateDeviceStatus(id: string, status: string): Promise<Device> {
    return this.updateDevice(id, { status });
  }

  // Media & Video Ingestion
  public static async getProcessingJobs(): Promise<ProcessingJob[]> {
    const res = await fetch(`${API_BASE}/media`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async uploadMedia(data: { fileName: string; fileType: string; fileSizeMb: number }): Promise<ProcessingJob> {
    const res = await fetch(`${API_BASE}/media/upload`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });
    return res.json();
  }

  public static async ingestDroneVideo(data: { filename: string; zoneId?: string; deviceId?: string }): Promise<ProcessingJob> {
    return this.uploadMedia({
      fileName: data.filename,
      fileType: 'VIDEO',
      fileSizeMb: 124.5,
    });
  }

  // AI Models & Auxiliary
  public static async getAiModels(): Promise<AIModel[]> {
    const res = await fetch(`${API_BASE}/ai-models`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async getZones(): Promise<MonitoringZone[]> {
    const res = await fetch(`${API_BASE}/zones`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async getAisTargets(): Promise<VesselAisTarget[]> {
    const res = await fetch(`${API_BASE}/ais-targets`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async getAnalyticsOverview(): Promise<any> {
    const res = await fetch(`${API_BASE}/analytics/overview`, { headers: this.getHeaders() });
    return res.json();
  }

  public static async generateReport(params: { reportType: string; zoneId?: string; dateRange?: string }): Promise<any> {
    const res = await fetch(`${API_BASE}/reports/generate`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(params),
    });
    return res.json();
  }

  // Demo Scenarios
  public static async triggerDemoStep1042(): Promise<any> {
    const res = await fetch(`${API_BASE}/demo/trigger-step-1042`, {
      method: 'POST',
      headers: this.getHeaders(),
    });
    return res.json();
  }

  public static async triggerStep1042(): Promise<any> {
    return this.triggerDemoStep1042();
  }

  public static async createDemoMissionCM204(): Promise<any> {
    const res = await fetch(`${API_BASE}/demo/create-mission-cm204`, {
      method: 'POST',
      headers: this.getHeaders(),
    });
    return res.json();
  }

  public static async resetDemo(): Promise<any> {
    const res = await fetch(`${API_BASE}/demo/reset`, {
      method: 'POST',
      headers: this.getHeaders(),
    });
    return res.json();
  }
}
