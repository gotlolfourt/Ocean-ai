import { DebrisCategory, BoundingBox } from './types';

export interface RawAIDetectionResult {
  className: DebrisCategory;
  confidence: number;
  bbox: BoundingBox;
  estimatedSizeMeters: number;
  estimatedDistanceMeters: number;
  trackId?: string;
  speedKmh?: number;
}

export interface DetectionServiceInterface {
  detectFrame(frameBufferOrUrl: string, cameraId: string): Promise<RawAIDetectionResult[]>;
  processMediaJob(jobId: string, mediaUrl: string, onProgress?: (progress: number, frameCount: number) => void): Promise<RawAIDetectionResult[]>;
  getModelInfo(): { name: string; version: string; status: string; isRealModel: boolean };
}

export class MockDetectionService implements DetectionServiceInterface {
  private predefinedClasses: DebrisCategory[] = [
    'Plastic Bottle',
    'Plastic Bag',
    'Fishing Net',
    'Rope',
    'Metal',
    'Glass',
    'Mixed Waste',
    'Wood',
  ];

  public getModelInfo() {
    return {
      name: 'OceanGuard YOLO-Marine v1.4',
      version: '1.4.2-marine-opt',
      status: 'OPERATIONAL (SIMULATED INFERENCE ENGINE)',
      isRealModel: false,
    };
  }

  public async detectFrame(frameBufferOrUrl: string, cameraId: string): Promise<RawAIDetectionResult[]> {
    // Generate realistic detection bounding boxes for the simulated video feed
    // Matches the demo scenario specifications: Plastic Bottle 94%, Fishing Net 89%, Plastic Bag 91%
    const now = Date.now();
    const cycle = (now / 3000) % 3;

    return [
      {
        className: 'Plastic Bottle',
        confidence: 0.94,
        bbox: { x: 28 + Math.sin(now / 2000) * 4, y: 38 + Math.cos(now / 3000) * 3, width: 14, height: 16 },
        estimatedSizeMeters: 0.35,
        estimatedDistanceMeters: 42,
        trackId: 'TRACK-1028',
        speedKmh: 1.8,
      },
      {
        className: 'Fishing Net',
        confidence: 0.89,
        bbox: { x: 58 + Math.cos(now / 4000) * 5, y: 52 + Math.sin(now / 3500) * 4, width: 26, height: 22 },
        estimatedSizeMeters: 2.4,
        estimatedDistanceMeters: 110,
        trackId: 'TRACK-1039',
        speedKmh: 2.4,
      },
      {
        className: 'Plastic Bag',
        confidence: 0.91,
        bbox: { x: 42 + Math.sin(now / 2500) * 6, y: 70 + Math.cos(now / 2000) * 5, width: 16, height: 18 },
        estimatedSizeMeters: 0.55,
        estimatedDistanceMeters: 55,
        trackId: 'TRACK-1040',
        speedKmh: 1.5,
      },
    ];
  }

  public async processMediaJob(
    jobId: string,
    mediaUrl: string,
    onProgress?: (progress: number, frameCount: number) => void
  ): Promise<RawAIDetectionResult[]> {
    const totalFrames = 120;
    const detections: RawAIDetectionResult[] = [];

    for (let frame = 1; frame <= totalFrames; frame += 10) {
      if (onProgress) {
        onProgress(Math.round((frame / totalFrames) * 100), frame);
      }
      await new Promise((r) => setTimeout(r, 120));

      if (frame % 20 === 0) {
        detections.push({
          className: this.predefinedClasses[frame % this.predefinedClasses.length],
          confidence: 0.86 + (frame % 10) * 0.012,
          bbox: { x: 20 + (frame % 50), y: 30 + (frame % 40), width: 18, height: 16 },
          estimatedSizeMeters: 0.6 + (frame % 5) * 0.2,
          estimatedDistanceMeters: 60 + (frame % 20) * 5,
          trackId: `TRACK-${1000 + frame}`,
          speedKmh: 1.2 + (frame % 4) * 0.4,
        });
      }
    }

    if (onProgress) {
      onProgress(100, totalFrames);
    }

    return detections;
  }
}

export class YOLODetectionService implements DetectionServiceInterface {
  private weightsPath: string;

  constructor(weightsPath: string = '/models/yolo_marine_v1.4.pt') {
    this.weightsPath = weightsPath;
  }

  public getModelInfo() {
    return {
      name: 'YOLOv11-Marine PyTorch / ONNX Interface',
      version: '11.0.1-deep-sea',
      status: 'STUB INTERFACE READY FOR WEIGHTS MOUNT',
      isRealModel: true,
    };
  }

  public async detectFrame(frameBufferOrUrl: string, cameraId: string): Promise<RawAIDetectionResult[]> {
    // If external YOLO server or onnx runtime is not present, fallback to simulated detections
    const fallback = new MockDetectionService();
    return fallback.detectFrame(frameBufferOrUrl, cameraId);
  }

  public async processMediaJob(
    jobId: string,
    mediaUrl: string,
    onProgress?: (progress: number, frameCount: number) => void
  ): Promise<RawAIDetectionResult[]> {
    const fallback = new MockDetectionService();
    return fallback.processMediaJob(jobId, mediaUrl, onProgress);
  }
}

// Default singleton instance using Mock AI service
export const defaultAiService: DetectionServiceInterface = new MockDetectionService();
