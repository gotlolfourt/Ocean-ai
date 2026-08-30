import { DebrisCategory, RiskFactor } from './types';

export interface RiskEvaluationInput {
  className: DebrisCategory;
  estimatedSizeMeters: number;
  confidence: number;
  densityAroundCluster?: number; // 0-10
  velocityKmh?: number;
  distanceFromCoastMeters?: number;
  proximityToShippingLaneKm?: number;
  environmentType?: 'CORAL_REEF' | 'COASTAL_BEACH' | 'MANGROVE' | 'SHIPPING_CHANNEL' | 'HARBOR';
}

export interface RiskResult {
  score: number;
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  factors: RiskFactor[];
}

export class RiskEngine {
  public static calculateRisk(input: RiskEvaluationInput): RiskResult {
    const factors: RiskFactor[] = [];
    let rawScore = 0;

    // 1. Debris Type Base Weight
    const typeWeights: Record<DebrisCategory, { base: number; reason: string }> = {
      'Fishing Net': { base: 28, reason: 'Ghost fishing gear creates severe entangling hazard to marine life' },
      'Rope': { base: 20, reason: 'Synthetic line causes entanglement and propeller fouling' },
      'Plastic': { base: 18, reason: 'Persistent non-biodegradable polymeric pollutant' },
      'Plastic Bottle': { base: 14, reason: 'Rigid plastic container fragmentation hazard' },
      'Plastic Bag': { base: 22, reason: 'High ingestion hazard for marine turtles and mammals' },
      'Bottle': { base: 14, reason: 'Rigid plastic container fragmentation hazard' },
      'Metal': { base: 16, reason: 'Sharp heavy debris causing navigational and reef impact' },
      'Glass': { base: 12, reason: 'Laceration and substrate hazard' },
      'Wood': { base: 8, reason: 'Floating timber hazard to small vessels' },
      'Mixed Waste': { base: 24, reason: 'Aggregated heterogeneous debris mass' },
      'Unknown': { base: 10, reason: 'Unclassified floating target' },
    };

    const typeFactor = typeWeights[input.className] || { base: 10, reason: 'Standard debris item' };
    rawScore += typeFactor.base;
    factors.push({
      name: `Hazard Profile (${input.className})`,
      score: typeFactor.base,
      reason: typeFactor.reason,
    });

    // 2. Size Scaling
    const size = input.estimatedSizeMeters || 0.5;
    let sizeScore = 0;
    let sizeReason = '';
    if (size >= 2.0) {
      sizeScore = 24;
      sizeReason = `Large debris field (> ${size.toFixed(1)}m) posing vessel collision risk`;
    } else if (size >= 1.0) {
      sizeScore = 16;
      sizeReason = `Medium size (${size.toFixed(1)}m) high surface exposure`;
    } else if (size >= 0.4) {
      sizeScore = 8;
      sizeReason = `Standard size debris (${size.toFixed(1)}m)`;
    } else {
      sizeScore = 4;
      sizeReason = `Small item (< 0.4m)`;
    }
    rawScore += sizeScore;
    factors.push({
      name: 'Debris Physical Size',
      score: sizeScore,
      reason: sizeReason,
    });

    // 3. Cluster Density
    const density = input.densityAroundCluster ?? 3;
    let densityScore = 0;
    let densityReason = '';
    if (density >= 6) {
      densityScore = 20;
      densityReason = `High debris density (${density} objects/100m²) — active accumulation hotspot`;
    } else if (density >= 3) {
      densityScore = 12;
      densityReason = `Moderate concentration (${density} objects in vicinity)`;
    } else {
      densityScore = 4;
      densityReason = 'Isolated single debris item';
    }
    rawScore += densityScore;
    factors.push({
      name: 'Cluster Density',
      score: densityScore,
      reason: densityReason,
    });

    // 4. Shipping Route Proximity
    const shippingProx = input.proximityToShippingLaneKm ?? 1.5;
    let shippingScore = 0;
    let shippingReason = '';
    if (shippingProx <= 0.8) {
      shippingScore = 18;
      shippingReason = `Critical proximity to primary commercial shipping lane (${(shippingProx * 1000).toFixed(0)}m)`;
    } else if (shippingProx <= 2.5) {
      shippingScore = 10;
      shippingReason = `Inside maritime transit buffer zone (${shippingProx.toFixed(1)} km)`;
    } else {
      shippingScore = 2;
      shippingReason = 'Outside primary maritime corridors';
    }
    rawScore += shippingScore;
    factors.push({
      name: 'Shipping Lane Hazard',
      score: shippingScore,
      reason: shippingReason,
    });

    // 5. Drift Movement / Velocity
    const speed = input.velocityKmh ?? 1.8;
    let speedScore = 0;
    let speedReason = '';
    if (speed >= 3.0) {
      speedScore = 14;
      speedReason = `Rapid current drift (${speed.toFixed(1)} km/h) expanding contamination zone`;
    } else if (speed >= 1.0) {
      speedScore = 9;
      speedReason = `Active coastal drift (${speed.toFixed(1)} km/h)`;
    } else {
      speedScore = 3;
      speedReason = 'Stationary / slow tidal sloshing';
    }
    rawScore += speedScore;
    factors.push({
      name: 'Hydrodynamic Drift',
      score: speedScore,
      reason: speedReason,
    });

    // 6. Environmental Sensitivity
    const envType = input.environmentType || 'COASTAL_BEACH';
    let envScore = 0;
    let envReason = '';
    switch (envType) {
      case 'CORAL_REEF':
        envScore = 18;
        envReason = 'High biological vulnerability — Coral reef ecosystem at severe risk of smothering';
        break;
      case 'MANGROVE':
        envScore = 15;
        envReason = 'Intertidal mangrove nursery zone — microplastic trapping risk';
        break;
      case 'COASTAL_BEACH':
        envScore = 11;
        envReason = 'Public coastline & inshore fishing grounds';
        break;
      case 'SHIPPING_CHANNEL':
        envScore = 13;
        envReason = 'High traffic navigational channel';
        break;
      default:
        envScore = 6;
        envReason = 'Standard coastal shelf buffer';
        break;
    }
    rawScore += envScore;
    factors.push({
      name: 'Ecological Sensitivity',
      score: envScore,
      reason: envReason,
    });

    // Normalize score to 0 - 100 range
    const normalizedScore = Math.min(100, Math.max(5, Math.round(rawScore)));

    let level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    if (normalizedScore >= 80) level = 'CRITICAL';
    else if (normalizedScore >= 60) level = 'HIGH';
    else if (normalizedScore >= 30) level = 'MEDIUM';
    else level = 'LOW';

    return {
      score: normalizedScore,
      level,
      factors,
    };
  }
}
