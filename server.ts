import express, { Request, Response } from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db';
import { defaultAiService } from './server/aiService';
import { RiskEngine } from './server/riskEngine';
import { DetectionStatus, AlertStatus, CleanupStatus, UserRole, ProcessingJob } from './server/types';

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Initialize WebSocket Server for Real-Time Event Streaming
  const wss = new WebSocketServer({ server, path: '/ws' });
  const clients = new Set<WebSocket>();

  wss.on('connection', (ws: WebSocket) => {
    clients.add(ws);
    // Send initial status and telemetry
    ws.send(JSON.stringify({
      type: 'INIT',
      data: {
        systemHealth: db.systemHealth,
        kpis: db.getSummaryKPIs(),
      },
    }));

    ws.on('message', (message: string) => {
      try {
        const parsed = JSON.parse(message.toString());
        if (parsed.type === 'PING') {
          ws.send(JSON.stringify({ type: 'PONG', timestamp: Date.now() }));
        }
      } catch (err) {
        // ignore malformed ws messages
      }
    });

    ws.on('close', () => {
      clients.delete(ws);
    });
  });

  const broadcastEvent = (type: string, data: any) => {
    const payload = JSON.stringify({ type, data, timestamp: new Date().toISOString() });
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    });
  };

  // --- API ROUTES ---

  // Health
  app.get('/api/health', (req: Request, res: Response) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // 1. Auth Endpoints
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { email, password } = req.body;
    const user = db.users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase());
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials. Use demo accounts or enter valid email.' });
    }
    user.lastLogin = new Date().toISOString();
    res.json({
      token: `jwt_token_${user.id}_${Date.now()}`,
      user,
    });
  });

  app.post('/api/auth/demo-login', (req: Request, res: Response) => {
    const { role } = req.body as { role: UserRole };
    const user = db.users.find((u) => u.role === role) || db.users[0];
    user.lastLogin = new Date().toISOString();
    res.json({
      token: `jwt_demo_${user.id}_${Date.now()}`,
      user,
    });
  });

  app.get('/api/auth/me', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      // Return default Field Operator for easy previewing
      return res.json({ user: db.users[1] });
    }
    const userId = authHeader.includes('user-') ? authHeader.split('_')[2] : 'user-operator';
    const user = db.users.find((u) => u.id === userId) || db.users[1];
    res.json({ user });
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    res.json({ success: true });
  });

  // 2. Dashboard Endpoints
  app.get('/api/dashboard/summary', (req: Request, res: Response) => {
    const kpis = db.getSummaryKPIs();
    res.json(kpis);
  });

  app.get('/api/dashboard/recent-detections', (req: Request, res: Response) => {
    res.json(db.detections.slice(0, 10));
  });

  app.get('/api/dashboard/alerts', (req: Request, res: Response) => {
    const active = db.alerts.filter((a) => a.status !== 'RESOLVED' && a.status !== 'DISMISSED');
    res.json(active);
  });

  app.get('/api/dashboard/trends', (req: Request, res: Response) => {
    res.json({
      weeklyDetections: [
        { day: 'Mon', count: 164, critical: 3, resolved: 28 },
        { day: 'Tue', count: 182, critical: 4, resolved: 32 },
        { day: 'Wed', count: 195, critical: 2, resolved: 45 },
        { day: 'Thu', count: 178, critical: 5, resolved: 38 },
        { day: 'Fri', count: 210, critical: 4, resolved: 41 },
        { day: 'Sat', count: 198, critical: 2, resolved: 52 },
        { day: 'Sun', count: 157, critical: 1, resolved: 48 },
      ],
      debrisBreakdown: [
        { name: 'Plastic Bottles', value: 42, count: 539, color: '#38bdf8' },
        { name: 'Fishing Nets', value: 24, count: 308, color: '#ef4444' },
        { name: 'Plastic Bags', value: 18, count: 231, color: '#f43f5e' },
        { name: 'Ropes & Lines', value: 9, count: 115, color: '#f97316' },
        { name: 'Metals & Glass', value: 7, count: 91, color: '#a855f7' },
      ],
    });
  });

  app.get('/api/dashboard/system-health', (req: Request, res: Response) => {
    res.json(db.systemHealth);
  });

  // 3. Detections
  app.get('/api/detections', (req: Request, res: Response) => {
    let result = [...db.detections];
    const { className, riskLevel, status, zoneId, search } = req.query;

    if (className && className !== 'ALL') {
      result = result.filter((d) => d.className === className);
    }
    if (riskLevel && riskLevel !== 'ALL') {
      result = result.filter((d) => d.riskLevel === riskLevel);
    }
    if (status && status !== 'ALL') {
      result = result.filter((d) => d.status === status);
    }
    if (zoneId && zoneId !== 'ALL') {
      result = result.filter((d) => d.zoneId === zoneId);
    }
    if (search) {
      const q = String(search).toLowerCase();
      result = result.filter(
        (d) =>
          d.id.toLowerCase().includes(q) ||
          d.className.toLowerCase().includes(q) ||
          d.zoneName.toLowerCase().includes(q) ||
          (d.trackId && d.trackId.toLowerCase().includes(q))
      );
    }

    res.json(result);
  });

  app.get('/api/detections/:id', (req: Request, res: Response) => {
    const detection = db.detections.find((d) => d.id === req.params.id);
    if (!detection) {
      return res.status(404).json({ error: 'Detection not found' });
    }
    const track = db.tracks.find((t) => t.detectionId === detection.id || t.externalId === detection.trackId);
    res.json({ detection, track });
  });

  app.get('/api/detections/:id/track', (req: Request, res: Response) => {
    const track = db.tracks.find(
      (t) => t.detectionId === req.params.id || t.externalId === req.params.id || t.id === req.params.id
    );
    if (!track) {
      return res.status(404).json({ error: 'Track not found' });
    }
    res.json(track);
  });

  app.patch('/api/detections/:id/status', (req: Request, res: Response) => {
    const { status } = req.body as { status: DetectionStatus };
    const detection = db.detections.find((d) => d.id === req.params.id);
    if (!detection) {
      return res.status(404).json({ error: 'Detection not found' });
    }
    detection.status = status;
    broadcastEvent('DETECTION_UPDATED', detection);
    res.json(detection);
  });

  // 4. Alerts
  app.get('/api/alerts', (req: Request, res: Response) => {
    res.json(db.alerts);
  });

  app.get('/api/alerts/:id', (req: Request, res: Response) => {
    const alert = db.alerts.find((a) => a.id === req.params.id);
    if (!alert) return res.status(404).json({ error: 'Alert not found' });
    res.json(alert);
  });

  app.patch('/api/alerts/:id/status', (req: Request, res: Response) => {
    const { status, assignedTo } = req.body as { status: AlertStatus; assignedTo?: string };
    const alert = db.alerts.find((a) => a.id === req.params.id);
    if (!alert) return res.status(404).json({ error: 'Alert not found' });

    alert.status = status;
    if (status === 'ACKNOWLEDGED' && !alert.acknowledgedAt) {
      alert.acknowledgedAt = new Date().toISOString();
    }
    if (status === 'RESOLVED') {
      alert.resolvedAt = new Date().toISOString();
    }
    if (assignedTo) {
      alert.assignedTo = assignedTo;
    }

    broadcastEvent('ALERT_UPDATED', alert);
    res.json(alert);
  });

  app.post('/api/alerts/:id/assign', (req: Request, res: Response) => {
    const { assignedTo } = req.body;
    const alert = db.alerts.find((a) => a.id === req.params.id);
    if (!alert) return res.status(404).json({ error: 'Alert not found' });

    alert.assignedTo = assignedTo;
    alert.status = 'ASSIGNED';
    broadcastEvent('ALERT_UPDATED', alert);
    res.json(alert);
  });

  // 5. Hotspots
  app.get('/api/hotspots', (req: Request, res: Response) => {
    res.json(db.hotspots);
  });

  app.get('/api/hotspots/heatmap', (req: Request, res: Response) => {
    // Generate weighted lat, lng, intensity points for map heatmap layers
    const points = db.hotspots.map((h) => ({
      lat: h.latitude,
      lng: h.longitude,
      intensity: h.severity === 'CRITICAL' ? 1.0 : h.severity === 'HIGH' ? 0.75 : h.severity === 'MEDIUM' ? 0.5 : 0.2,
      count: h.detectionCount,
      name: h.name,
      radius: h.radiusMeters,
    }));
    res.json(points);
  });

  app.get('/api/hotspots/:id', (req: Request, res: Response) => {
    const hotspot = db.hotspots.find((h) => h.id === req.params.id);
    if (!hotspot) return res.status(404).json({ error: 'Hotspot not found' });
    res.json(hotspot);
  });

  // 6. Cleanup Missions
  app.get('/api/cleanup/missions', (req: Request, res: Response) => {
    res.json(db.cleanupMissions);
  });

  app.get('/api/cleanup/missions/:id', (req: Request, res: Response) => {
    const mission = db.cleanupMissions.find((m) => m.id === req.params.id);
    if (!mission) return res.status(404).json({ error: 'Mission not found' });
    res.json(mission);
  });

  app.post('/api/cleanup/missions', (req: Request, res: Response) => {
    const { title, zoneId, assignedTeam, priority, estimatedQuantityKg, notes, detectionIds } = req.body;
    const zone = db.zones.find((z) => z.id === zoneId) || db.zones[0];
    const newId = `CM-${200 + db.cleanupMissions.length + 1}`;

    const mission = {
      id: newId,
      title: title || `${zone.name} Rapid Clearance`,
      zoneId: zone.id,
      zoneName: zone.name,
      detectionIds: detectionIds || [],
      createdBy: 'Marcus Chen (Field Operator)',
      assignedTeam: assignedTeam || 'Coastal Team A',
      priority: priority || 'HIGH',
      status: 'ASSIGNED' as CleanupStatus,
      scheduledAt: new Date().toISOString(),
      estimatedQuantityKg: estimatedQuantityKg || 80,
      detectionsCount: (detectionIds && detectionIds.length) || 12,
      notes: notes || '',
      evidence: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    db.cleanupMissions.unshift(mission);
    broadcastEvent('MISSION_CREATED', mission);
    res.status(201).json(mission);
  });

  app.patch('/api/cleanup/missions/:id', (req: Request, res: Response) => {
    const { status, actualQuantityKg, notes, assignedTeam } = req.body;
    const mission = db.cleanupMissions.find((m) => m.id === req.params.id);
    if (!mission) return res.status(404).json({ error: 'Mission not found' });

    if (status) {
      mission.status = status;
      if (status === 'IN_PROGRESS' && !mission.startedAt) {
        mission.startedAt = new Date().toISOString();
      }
      if (status === 'COMPLETED') {
        mission.completedAt = new Date().toISOString();
        if (actualQuantityKg) mission.actualQuantityKg = actualQuantityKg;

        // Automatically resolve linked detections and update hotspot
        if (mission.detectionIds && mission.detectionIds.length > 0) {
          mission.detectionIds.forEach((dId) => {
            const det = db.detections.find((d) => d.id === dId);
            if (det) det.status = 'RESOLVED';
          });
        }

        if (mission.hotspotId) {
          const hs = db.hotspots.find((h) => h.id === mission.hotspotId);
          if (hs) {
            hs.severity = 'CLEANED';
            hs.lastCleanupDate = new Date().toISOString().split('T')[0];
            hs.trendPercentage = -45;
          }
        }

        // Also resolve associated critical alert if CM-204
        if (mission.id === 'CM-204') {
          const alt = db.alerts.find((a) => a.id === 'alt-demo-1042');
          if (alt) {
            alt.status = 'RESOLVED';
            alt.resolvedAt = new Date().toISOString();
          }
        }
      }
    }

    if (actualQuantityKg !== undefined) mission.actualQuantityKg = actualQuantityKg;
    if (notes !== undefined) mission.notes = notes;
    if (assignedTeam) mission.assignedTeam = assignedTeam;
    mission.updatedAt = new Date().toISOString();

    broadcastEvent('MISSION_UPDATED', mission);
    broadcastEvent('DASHBOARD_UPDATED', db.getSummaryKPIs());
    res.json(mission);
  });

  app.post('/api/cleanup/missions/:id/evidence', (req: Request, res: Response) => {
    const { type, fileUrl, caption, uploadedBy } = req.body;
    const mission = db.cleanupMissions.find((m) => m.id === req.params.id);
    if (!mission) return res.status(404).json({ error: 'Mission not found' });

    const newEvidence = {
      id: `ev-${Date.now()}`,
      missionId: mission.id,
      type: type || 'BEFORE',
      fileUrl: fileUrl || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
      caption: caption || 'Cleanup operation verification documentation',
      uploadedBy: uploadedBy || 'David Silva',
      timestamp: new Date().toISOString(),
    };

    mission.evidence.push(newEvidence);
    mission.updatedAt = new Date().toISOString();
    broadcastEvent('EVIDENCE_UPLOADED', { missionId: mission.id, evidence: newEvidence });
    res.status(201).json(newEvidence);
  });

  // 7. Devices & PTZ Controls
  app.get('/api/devices', (req: Request, res: Response) => {
    res.json(db.devices);
  });

  app.get('/api/devices/:id', (req: Request, res: Response) => {
    const device = db.devices.find((d) => d.id === req.params.id);
    if (!device) return res.status(404).json({ error: 'Device not found' });
    res.json(device);
  });

  app.patch('/api/devices/:id', (req: Request, res: Response) => {
    const device = db.devices.find((d) => d.id === req.params.id);
    if (!device) return res.status(404).json({ error: 'Device not found' });

    const { status, pan, tilt, zoom, infrared } = req.body;
    if (status) device.status = status;
    if (device.cameraConfig) {
      if (pan !== undefined) device.cameraConfig.pan = pan;
      if (tilt !== undefined) device.cameraConfig.tilt = tilt;
      if (zoom !== undefined) device.cameraConfig.zoom = zoom;
      if (infrared !== undefined) device.cameraConfig.infrared = infrared;
    }

    broadcastEvent('DEVICE_UPDATED', device);
    res.json(device);
  });

  // 8. Media Upload & Processing Pipeline
  app.get('/api/media', (req: Request, res: Response) => {
    res.json(db.processingJobs);
  });

  app.post('/api/media/upload', async (req: Request, res: Response) => {
    const { fileName, fileType, fileSizeMb } = req.body;
    const jobId = `job-${Date.now()}`;
    const newJob: ProcessingJob = {
      id: jobId,
      sourceId: 'drone-1',
      fileName: fileName || 'coastal_drone_patrol_stream.mp4',
      fileType: (fileType || 'VIDEO') as any,
      fileSizeMb: fileSizeMb || 85.4,
      modelId: 'model-yolo-v14',
      status: 'QUEUED' as any,
      progress: 0,
      framesProcessed: 0,
      detectionsCreated: 0,
      startedAt: new Date().toISOString(),
    };

    db.processingJobs.unshift(newJob);
    broadcastEvent('JOB_CREATED', newJob);

    // Simulate asynchronous pipeline execution
    (async () => {
      const stages: ('VALIDATING' | 'FRAME_EXTRACTION' | 'AI_DETECTION' | 'CLASSIFICATION' | 'TRACKING' | 'RISK_ANALYSIS' | 'COMPLETED')[] = [
        'VALIDATING',
        'FRAME_EXTRACTION',
        'AI_DETECTION',
        'CLASSIFICATION',
        'TRACKING',
        'RISK_ANALYSIS',
        'COMPLETED',
      ];

      for (let i = 0; i < stages.length; i++) {
        const stage = stages[i];
        newJob.status = stage as any;
        newJob.progress = Math.round(((i + 1) / stages.length) * 100);
        newJob.framesProcessed = Math.min(600, (i + 1) * 90);
        newJob.detectionsCreated = Math.min(18, (i + 1) * 3);
        broadcastEvent('JOB_PROGRESS', newJob);
        await new Promise((r) => setTimeout(r, 600));
      }

      newJob.completedAt = new Date().toISOString();
      broadcastEvent('JOB_COMPLETED', newJob);
    })();

    res.status(202).json(newJob);
  });

  // 9. AI Models & Metadata
  app.get('/api/ai-models', (req: Request, res: Response) => {
    res.json(db.aiModels);
  });

  app.get('/api/zones', (req: Request, res: Response) => {
    res.json(db.zones);
  });

  app.get('/api/classes', (req: Request, res: Response) => {
    res.json(db.debrisClasses);
  });

  app.get('/api/ais-targets', (req: Request, res: Response) => {
    res.json(db.aisVessels);
  });

  // 10. Analytics
  app.get('/api/analytics/overview', (req: Request, res: Response) => {
    res.json({
      timeRange: '30_DAYS',
      totalDetectedDebris: 1284,
      totalVolumeKg: 4920,
      resolvedKg: 3840,
      activeCriticalClusters: 4,
      avgResponseHours: 4.8,
      detectionAccuracyPct: 91.8,
      insights: [
        'Plastic debris has increased 23% in Zone A (Mumbai Port fairway) over the last 30 days due to monsoon outflow currents.',
        'Fishing-related derelict gear represents 31% of detected marine waste in this region, creating high vessel entanglement risk.',
        'Response time for Critical severity alerts improved by 38% since deploying automated UAV scanning routes.',
        'Lakshadweep Kavaratti Lagoon debris reduced by 32% following Mission CM-201 and community boom operations.',
      ],
      timeSeries: [
        { date: 'Aug 01', plastics: 38, nets: 14, metals: 6, other: 10 },
        { date: 'Aug 05', plastics: 45, nets: 18, metals: 8, other: 12 },
        { date: 'Aug 10', plastics: 52, nets: 22, metals: 7, other: 15 },
        { date: 'Aug 15', plastics: 61, nets: 28, metals: 11, other: 18 },
        { date: 'Aug 20', plastics: 48, nets: 20, metals: 9, other: 14 },
        { date: 'Aug 25', plastics: 56, nets: 24, metals: 10, other: 16 },
        { date: 'Aug 30', plastics: 42, nets: 19, metals: 8, other: 12 },
      ],
      riskDistribution: [
        { level: 'Critical (80-100)', count: 21, color: '#ef4444' },
        { level: 'High (60-79)', count: 48, color: '#f97316' },
        { level: 'Medium (30-59)', count: 94, color: '#eab308' },
        { level: 'Low (0-29)', count: 68, color: '#22c55e' },
      ],
      hotspotGrowth: [
        { zone: 'Zone 1 (Mumbai)', rate: 18, count: 1248 },
        { zone: 'Zone 4 (Konkan)', rate: 24, count: 146 },
        { zone: 'Zone 2 (Malabar)', rate: 12, count: 420 },
        { zone: 'Zone 3 (Mannar)', rate: 8, count: 310 },
        { zone: 'Zone 5 (Sundarbans)', rate: -4, count: 285 },
        { zone: 'Zone 6 (Lakshadweep)', rate: -32, count: 95 },
      ],
    });
  });

  // 11. Reports Generator
  app.post('/api/reports/generate', (req: Request, res: Response) => {
    const { reportType, zoneId, dateRange } = req.body;
    const reportId = `REP-${Date.now()}`;
    const generated = {
      id: reportId,
      reportType: reportType || 'INCIDENT_SUMMARY',
      zoneName: zoneId ? (db.zones.find((z) => z.id === zoneId)?.name || 'All Zones') : 'All Maritime Sectors',
      generatedAt: new Date().toISOString(),
      dateRange: dateRange || 'Last 30 Days',
      summary: {
        totalDetections: 1284,
        criticalAlertsGenerated: 21,
        completedCleanups: 8,
        debrisRemovedKg: 3840,
        averageConfidence: '91.4%',
      },
      keyFindings: [
        'Significant high-risk concentration of derelict synthetic nets detected in fairway navigation lanes.',
        'Hotspot #2 (Konkan Corridor) requires continuous UAV coverage due to estuarine tidal convergence.',
        'Cleanup velocity increased 2.4x with automated GPS-guided dispatch.',
      ],
    };
    res.json(generated);
  });

  // 12. Admin Endpoints
  app.get('/api/admin/users', (req: Request, res: Response) => {
    res.json(db.users);
  });

  app.get('/api/admin/audit-logs', (req: Request, res: Response) => {
    res.json([
      { id: 'log-1', action: 'ALERT_ACKNOWLEDGED', user: 'Marcus Chen', target: 'alt-003', timestamp: new Date(Date.now() - 600000).toISOString() },
      { id: 'log-2', action: 'MISSION_CREATED', user: 'Marcus Chen', target: 'CM-201', timestamp: new Date(Date.now() - 3600000).toISOString() },
      { id: 'log-3', action: 'EVIDENCE_UPLOADED', user: 'David Silva', target: 'ev-2', timestamp: new Date(Date.now() - 7200000).toISOString() },
      { id: 'log-4', action: 'USER_LOGIN', user: 'Capt. Helena Vance', target: 'ADMIN_CONSOLE', timestamp: new Date(Date.now() - 86400000).toISOString() },
    ]);
  });

  // 13. Deterministic Hackathon Demo Scenario APIs (Steps 1 to 15)
  // Step 4 & 5: Trigger new debris object Track #1042 + 89/100 risk score + Critical Alert
  app.post('/api/demo/trigger-step-1042', (req: Request, res: Response) => {
    const result = db.triggerDemoScenarioStep();
    broadcastEvent('DEMO_DETECTION_TRIGGERED', result);
    broadcastEvent('ALERT_TRIGGERED', result.alert);
    broadcastEvent('DASHBOARD_UPDATED', db.getSummaryKPIs());
    res.json({
      success: true,
      message: 'Demo Step 4 & 5 triggered: Debris object Track #1042 detected with 89/100 Critical Risk and alert generated.',
      data: result,
    });
  });

  // Step 8 & 9: Create Mission CM-204 (Zone 4, 82kg, 146 detections, Coastal Team A)
  app.post('/api/demo/create-mission-cm204', (req: Request, res: Response) => {
    const mission = db.createDemoMissionCM204();
    broadcastEvent('MISSION_CREATED', mission);
    broadcastEvent('DASHBOARD_UPDATED', db.getSummaryKPIs());
    res.json({
      success: true,
      message: 'Demo Step 8 & 9 triggered: Cleanup Mission CM-204 created and assigned to Coastal Team A.',
      data: mission,
    });
  });

  // Step 44: Reset Demo
  app.post('/api/demo/reset', (req: Request, res: Response) => {
    db.resetDemoData();
    broadcastEvent('DEMO_RESET', { message: 'Database reset to initial demo baseline' });
    broadcastEvent('DASHBOARD_UPDATED', db.getSummaryKPIs());
    res.json({ success: true, message: 'All demo datasets, detections, alerts, and missions have been reset.' });
  });

  // --- VITE MIDDLEWARE (Dev) / STATIC (Prod) ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[OceanGuard AI] Full-stack Server running on http://0.0.0.0:${PORT}`);
    console.log(`[OceanGuard AI] WebSocket server ready on ws://0.0.0.0:${PORT}/ws`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
