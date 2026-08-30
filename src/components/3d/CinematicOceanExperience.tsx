import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import {
  Compass,
  Layers,
  Eye,
  Maximize2,
  Minimize2,
  Sparkles,
  Move,
  Activity,
  Play,
  Pause,
  Sliders,
  ShieldAlert,
  Zap,
} from 'lucide-react';

interface CinematicOceanExperienceProps {
  scrollProgress?: number;
  currentSection?: number;
  isInteractive?: boolean;
  className?: string;
}

export const CinematicOceanExperience: React.FC<CinematicOceanExperienceProps> = ({
  scrollProgress = 0,
  currentSection = 0,
  isInteractive = true,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // User manual interaction state
  const [isManualOrbit, setIsManualOrbit] = useState<boolean>(false);
  const [showLiDAR, setShowLiDAR] = useState<boolean>(true);
  const [showCurrentVectors, setShowCurrentVectors] = useState<boolean>(true);
  const [showBoundingBoxes, setShowBoundingBoxes] = useState<boolean>(true);
  const [renderQuality, setRenderQuality] = useState<'HIGH' | 'MEDIUM'>('HIGH');

  // Mouse tilt tracking
  const mouseRef = useRef<{ x: number; y: number; targetX: number; targetY: number }>({
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
  });

  const isDraggingRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number; rotY: number; rotX: number }>({
    x: 0,
    y: 0,
    rotY: 0,
    rotX: 0,
  });
  const manualRotRef = useRef<{ x: number; y: number }>({ x: 0.35, y: 0.6 });

  // Store references to Three.js animated objects
  const sceneRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    renderer: THREE.WebGLRenderer;
    oceanMesh: THREE.Mesh;
    oceanGeometry: THREE.PlaneGeometry;
    sentinelGroup: THREE.Group;
    interceptorGroup: THREE.Group;
    debrisGroup: THREE.Group;
    particlesSystem: THREE.Points;
    lidarBeam: THREE.Mesh;
    radarRings: THREE.LineSegments[];
    ambientLight: THREE.AmbientLight;
    sunLight: THREE.DirectionalLight;
    oceanCausticLight: THREE.PointLight;
    clock: THREE.Clock;
  } | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. Initialize Three.js Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040d1a);
    scene.fog = new THREE.FogExp2(0x051527, 0.018);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 12, 38);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // 2. Lighting Design: Oceanic Sun, Caustic Highlights, Underwater Glow
    const ambientLight = new THREE.AmbientLight(0x1a365d, 1.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xbae6fd, 2.8);
    sunLight.position.set(40, 60, 30);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    scene.add(sunLight);

    const oceanCausticLight = new THREE.PointLight(0x0284c7, 3.5, 50);
    oceanCausticLight.position.set(0, -3, 0);
    scene.add(oceanCausticLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    rimLight.position.set(-30, 20, -30);
    scene.add(rimLight);

    // 3. Dynamic Ocean Surface Geometry & Shader Mesh
    const oceanGridResolution = 90;
    const oceanGeometry = new THREE.PlaneGeometry(160, 160, oceanGridResolution, oceanGridResolution);
    oceanGeometry.rotateX(-Math.PI / 2);

    const oceanMaterial = new THREE.MeshStandardMaterial({
      color: 0x03284c,
      roughness: 0.15,
      metalness: 0.85,
      flatShading: false,
      wireframe: false,
    });

    const oceanMesh = new THREE.Mesh(oceanGeometry, oceanMaterial);
    oceanMesh.receiveShadow = true;
    scene.add(oceanMesh);

    // 4. Autonomous Sentinel Patrol Buoy / Sensor Node
    const sentinelGroup = new THREE.Group();
    sentinelGroup.position.set(0, 0, 0);

    // Base cylindrical buoyancy collar
    const collarGeo = new THREE.CylinderGeometry(3.2, 3.8, 1.2, 32);
    const collarMat = new THREE.MeshStandardMaterial({
      color: 0x0a2540,
      metalness: 0.7,
      roughness: 0.3,
    });
    const collarMesh = new THREE.Mesh(collarGeo, collarMat);
    collarMesh.position.y = 0.2;
    collarMesh.castShadow = true;
    sentinelGroup.add(collarMesh);

    // High-visibility yellow safety band
    const stripeGeo = new THREE.CylinderGeometry(3.55, 3.55, 0.3, 32);
    const stripeMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.2,
      roughness: 0.4,
    });
    const stripeMesh = new THREE.Mesh(stripeGeo, stripeMat);
    stripeMesh.position.y = 0.2;
    sentinelGroup.add(stripeMesh);

    // Solar power ring
    const solarGeo = new THREE.RingGeometry(1.6, 3.1, 32);
    const solarMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      metalness: 0.9,
      roughness: 0.1,
      side: THREE.DoubleSide,
    });
    const solarMesh = new THREE.Mesh(solarGeo, solarMat);
    solarMesh.rotateX(-Math.PI / 2);
    solarMesh.position.y = 0.82;
    sentinelGroup.add(solarMesh);

    // Central mast structure
    const mastGeo = new THREE.CylinderGeometry(0.3, 0.45, 4.5, 16);
    const mastMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.8,
      roughness: 0.2,
    });
    const mastMesh = new THREE.Mesh(mastGeo, mastMat);
    mastMesh.position.y = 3.0;
    sentinelGroup.add(mastMesh);

    // LiDAR & Optical PTZ Camera Dome Sensor Pod
    const domeGeo = new THREE.SphereGeometry(0.85, 24, 24);
    const domeMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transmission: 0.6,
      opacity: 0.9,
      transparent: true,
      roughness: 0.1,
      metalness: 0.1,
      ior: 1.4,
    });
    const domeMesh = new THREE.Mesh(domeGeo, domeMat);
    domeMesh.position.y = 5.4;
    sentinelGroup.add(domeMesh);

    // Internal optical camera core
    const camCoreGeo = new THREE.BoxGeometry(0.5, 0.4, 0.6);
    const camCoreMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
    const camCoreMesh = new THREE.Mesh(camCoreGeo, camCoreMat);
    camCoreMesh.position.y = 5.4;
    sentinelGroup.add(camCoreMesh);

    // Active LiDAR conical sweep beam
    const lidarBeamGeo = new THREE.ConeGeometry(8.5, 18, 32, 1, true);
    lidarBeamGeo.rotateX(Math.PI);
    const lidarBeamMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const lidarBeam = new THREE.Mesh(lidarBeamGeo, lidarBeamMat);
    lidarBeam.position.y = 5.4 - 9;
    sentinelGroup.add(lidarBeam);

    // Hydrodynamic subsurface ballast & acoustic transducer
    const ballastGeo = new THREE.CylinderGeometry(0.4, 0.8, 4.2, 16);
    const ballastMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.8 });
    const ballastMesh = new THREE.Mesh(ballastGeo, ballastMat);
    ballastMesh.position.y = -2.2;
    sentinelGroup.add(ballastMesh);

    // 3 Hydrodynamic stabilizing fins
    for (let i = 0; i < 3; i++) {
      const finGeo = new THREE.BoxGeometry(0.08, 1.8, 1.4);
      const finMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.6 });
      const finMesh = new THREE.Mesh(finGeo, finMat);
      const angle = (i * Math.PI * 2) / 3;
      finMesh.position.set(Math.cos(angle) * 0.9, -2.4, Math.sin(angle) * 0.9);
      finMesh.rotation.y = -angle;
      sentinelGroup.add(finMesh);
    }

    scene.add(sentinelGroup);

    // 5. Autonomous Cleanup Interceptor Vessel (Deployed in section 4)
    const interceptorGroup = new THREE.Group();
    interceptorGroup.position.set(22, 0.4, -14);
    interceptorGroup.rotation.y = -Math.PI / 3;

    // Catamaran twin hulls
    const hullMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.8 });
    const hullLeft = new THREE.Mesh(new THREE.ConeGeometry(0.9, 8.5, 16), hullMat);
    hullLeft.rotateZ(Math.PI / 2);
    hullLeft.position.set(0, 0, 2.2);
    interceptorGroup.add(hullLeft);

    const hullRight = new THREE.Mesh(new THREE.ConeGeometry(0.9, 8.5, 16), hullMat);
    hullRight.rotateZ(Math.PI / 2);
    hullRight.position.set(0, 0, -2.2);
    interceptorGroup.add(hullRight);

    // Central waste recovery deck & conveyor intake
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.4, metalness: 0.5 });
    const deckMesh = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.6, 3.8), deckMat);
    deckMesh.position.set(-0.5, 0.4, 0);
    interceptorGroup.add(deckMesh);

    // Forward collection boom arms
    const boomMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 });
    const boomLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.8), boomMat);
    boomLeft.rotateZ(Math.PI / 2.6);
    boomLeft.rotateY(-0.35);
    boomLeft.position.set(3.2, 0.2, 2.6);
    interceptorGroup.add(boomLeft);

    const boomRight = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4.8), boomMat);
    boomRight.rotateZ(Math.PI / 2.6);
    boomRight.rotateY(0.35);
    boomRight.position.set(3.2, 0.2, -2.6);
    interceptorGroup.add(boomRight);

    // Recovery vessel nav light
    const vesselLight = new THREE.PointLight(0x38bdf8, 2.0, 15);
    vesselLight.position.set(0, 2, 0);
    interceptorGroup.add(vesselLight);

    scene.add(interceptorGroup);

    // 6. Submerged & Surface Debris Field (Ghost Net, Containers, Plastics)
    const debrisGroup = new THREE.Group();

    // Target #1042: Submerged Ghost Net Structure
    const netGroup = new THREE.Group();
    netGroup.position.set(8, -1.8, 8);

    // Tangled filament cluster geometry
    const netCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.5, 1.2, -2.0),
      new THREE.Vector3(-1.0, -0.8, -1.5),
      new THREE.Vector3(1.8, -1.4, 0.5),
      new THREE.Vector3(3.2, 0.8, 1.8),
      new THREE.Vector3(0.5, 1.4, 3.0),
      new THREE.Vector3(-2.2, 0.2, 1.5),
      new THREE.Vector3(-3.5, 1.2, -2.0),
    ]);
    const netTubeGeo = new THREE.TubeGeometry(netCurve, 64, 0.25, 8, true);
    const netMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      roughness: 0.6,
      metalness: 0.2,
      wireframe: true,
    });
    const netTubeMesh = new THREE.Mesh(netTubeGeo, netMat);
    netGroup.add(netTubeMesh);

    // Surface floats on the net
    for (let i = 0; i < 7; i++) {
      const floatGeo = new THREE.SphereGeometry(0.35, 12, 12);
      const floatMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 });
      const floatMesh = new THREE.Mesh(floatGeo, floatMat);
      const pt = netCurve.getPoint(i / 7);
      floatMesh.position.set(pt.x, Math.max(0.1, pt.y), pt.z);
      netGroup.add(floatMesh);
    }

    debrisGroup.add(netGroup);

    // Floating bottle cluster (Track-1028)
    const bottleGroup = new THREE.Group();
    bottleGroup.position.set(-11, 0.1, -8);
    for (let i = 0; i < 5; i++) {
      const bGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.65, 10);
      const bMat = new THREE.MeshPhysicalMaterial({
        color: 0x38bdf8,
        transmission: 0.8,
        transparent: true,
        roughness: 0.1,
      });
      const bMesh = new THREE.Mesh(bGeo, bMat);
      bMesh.position.set((Math.random() - 0.5) * 1.5, 0, (Math.random() - 0.5) * 1.5);
      bMesh.rotation.set(Math.random() * 0.5, Math.random() * Math.PI, 1.4);
      bottleGroup.add(bMesh);
    }
    debrisGroup.add(bottleGroup);

    scene.add(debrisGroup);

    // 7. Hydrodynamic Current Particle Vector Field (1,200 particles)
    const particleCount = 1200;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const x = (Math.random() - 0.5) * 120;
      const y = -0.2 - Math.random() * 12; // Submerged depth
      const z = (Math.random() - 0.5) * 120;

      particlePositions[i * 3] = x;
      particlePositions[i * 3 + 1] = y;
      particlePositions[i * 3 + 2] = z;

      // Depth gradient coloring: Cyan near surface, Deep navy below
      const depthRatio = Math.abs(y) / 12;
      particleColors[i * 3] = 0.05 + 0.15 * (1 - depthRatio);
      particleColors[i * 3 + 1] = 0.55 + 0.35 * (1 - depthRatio);
      particleColors[i * 3 + 2] = 0.95;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.45,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particlesSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particlesSystem);

    // 8. Spatial Radar Rings around Sentinel
    const radarRings: THREE.LineSegments[] = [];
    [8, 16, 24].forEach((radius) => {
      const circleGeo = new THREE.BufferGeometry();
      const points: THREE.Vector3[] = [];
      const segments = 64;
      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2;
        points.push(new THREE.Vector3(Math.cos(theta) * radius, 0.05, Math.sin(theta) * radius));
      }
      circleGeo.setFromPoints(points);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.25,
      });
      const ringLine = new THREE.LineSegments(circleGeo, lineMat);
      sentinelGroup.add(ringLine);
      radarRings.push(ringLine);
    });

    const clock = new THREE.Clock();

    sceneRef.current = {
      scene,
      camera,
      renderer,
      oceanMesh,
      oceanGeometry,
      sentinelGroup,
      interceptorGroup,
      debrisGroup,
      particlesSystem,
      lidarBeam,
      radarRings,
      ambientLight,
      sunLight,
      oceanCausticLight,
      clock,
    };

    // Resize Handler
    const handleResize = () => {
      if (!container || !sceneRef.current) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      sceneRef.current.camera.aspect = newWidth / newHeight;
      sceneRef.current.camera.updateProjectionMatrix();
      sceneRef.current.renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    // Mouse Move & Drag Listeners
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const normY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouseRef.current.targetX = normX * 0.4;
      mouseRef.current.targetY = normY * 0.4;

      if (isDraggingRef.current) {
        const deltaX = e.clientX - dragStartRef.current.x;
        const deltaY = e.clientY - dragStartRef.current.y;
        manualRotRef.current.y = dragStartRef.current.rotY + deltaX * 0.006;
        manualRotRef.current.x = Math.max(
          -0.8,
          Math.min(1.2, dragStartRef.current.rotX - deltaY * 0.006)
        );
      }
    };

    const handleMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      dragStartRef.current = {
        x: e.clientX,
        y: e.clientY,
        rotY: manualRotRef.current.y,
        rotX: manualRotRef.current.x,
      };
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    // 9. Main Three.js Animation Loop
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      if (!sceneRef.current) return;

      const {
        renderer,
        scene,
        camera,
        oceanGeometry,
        sentinelGroup,
        interceptorGroup,
        debrisGroup,
        particlesSystem,
        lidarBeam,
        radarRings,
        clock,
      } = sceneRef.current;

      const elapsedTime = clock.getElapsedTime();

      // Smooth mouse lerp
      mouseRef.current.x += (mouseRef.current.targetX - mouseRef.current.x) * 0.05;
      mouseRef.current.y += (mouseRef.current.targetY - mouseRef.current.y) * 0.05;

      // Wave Vertex Animation
      const posAttr = oceanGeometry.attributes.position as THREE.BufferAttribute;
      const count = posAttr.count;
      for (let i = 0; i < count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        // Gerstner compound ocean wave formula
        const y =
          Math.sin(x * 0.12 + elapsedTime * 1.4) * 0.6 +
          Math.cos(z * 0.15 + elapsedTime * 1.1) * 0.5 +
          Math.sin((x + z) * 0.08 + elapsedTime * 0.8) * 0.3;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
      oceanGeometry.computeVertexNormals();

      // Buoy Hydrodynamic Swell Physics (Pitch & Roll)
      const buoyX = sentinelGroup.position.x;
      const buoyZ = sentinelGroup.position.z;
      const waveHeightAtBuoy =
        Math.sin(buoyX * 0.12 + elapsedTime * 1.4) * 0.6 +
        Math.cos(buoyZ * 0.15 + elapsedTime * 1.1) * 0.5;

      sentinelGroup.position.y = waveHeightAtBuoy + 0.1;
      sentinelGroup.rotation.x = Math.sin(elapsedTime * 1.2) * 0.06;
      sentinelGroup.rotation.z = Math.cos(elapsedTime * 1.0) * 0.06;
      sentinelGroup.rotation.y = elapsedTime * 0.1;

      // Rotating LiDAR Sensor Beam
      if (lidarBeam) {
        lidarBeam.visible = showLiDAR;
        lidarBeam.rotation.y = elapsedTime * 2.8;
      }

      // Radar Pulse Rings Animation
      radarRings.forEach((ring, idx) => {
        const scale = 1 + ((elapsedTime * 0.5 + idx * 0.33) % 1) * 0.6;
        ring.scale.set(scale, 1, scale);
      });

      // Interceptor Vessel Cruising Animation
      if (interceptorGroup) {
        interceptorGroup.position.x = 18 + Math.sin(elapsedTime * 0.3) * 6;
        interceptorGroup.position.z = -12 + Math.cos(elapsedTime * 0.3) * 4;
        interceptorGroup.rotation.y = -Math.PI / 3 + Math.sin(elapsedTime * 0.3) * 0.2;
        interceptorGroup.position.y = 0.3 + Math.sin(elapsedTime * 2.2) * 0.15;
      }

      // Floating Debris Net Swell
      if (debrisGroup) {
        debrisGroup.position.y = Math.sin(elapsedTime * 1.1) * 0.25;
        debrisGroup.rotation.y = elapsedTime * 0.04;
      }

      // Submerged Hydrodynamic Particles Flow
      if (particlesSystem && showCurrentVectors) {
        const pPos = particlesSystem.geometry.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          let x = pPos.getX(i);
          let z = pPos.getZ(i);

          // Drift northeast vector (045°)
          x += 0.08;
          z += 0.08;

          if (x > 60) x = -60;
          if (z > 60) z = -60;

          pPos.setX(i, x);
          pPos.setZ(i, z);
        }
        pPos.needsUpdate = true;
      }

      // 10. Scroll-Driven Camera Choreography & Storytelling
      // Interpolate camera path based on scrollProgress (0 to 1) or manual orbit
      if (isManualOrbit) {
        // Manual 3D Orbit Mode
        const dist = 32;
        camera.position.x = Math.sin(manualRotRef.current.y) * dist * Math.cos(manualRotRef.current.x);
        camera.position.y = Math.sin(manualRotRef.current.x) * dist + 4;
        camera.position.z = Math.cos(manualRotRef.current.y) * dist * Math.cos(manualRotRef.current.x);
        camera.lookAt(0, 1, 0);
      } else {
        // Dynamic Scroll Narrative Paths
        const p = Math.max(0, Math.min(1, scrollProgress));

        let targetCamPos = new THREE.Vector3(0, 12, 38);
        let targetLookAt = new THREE.Vector3(0, 2, 0);

        if (p < 0.22) {
          // Section 1: Hero Aerial Inspection
          const t = p / 0.22;
          targetCamPos.set(
            Math.sin(t * 0.6) * 15 + mouseRef.current.x * 6,
            12 - t * 4 + mouseRef.current.y * 3,
            38 - t * 14
          );
          targetLookAt.set(0, 2.5, 0);
        } else if (p < 0.48) {
          // Section 2: Subsurface Debris Threat (Dives below waterline)
          const t = (p - 0.22) / 0.26;
          targetCamPos.set(
            8 + Math.sin(t * Math.PI) * 5 + mouseRef.current.x * 4,
            -1.8 - t * 2.5 + mouseRef.current.y * 2,
            16 - t * 6
          );
          targetLookAt.set(8, -2.0, 8);
        } else if (p < 0.72) {
          // Section 3: Sentinel Autonomous Sensor Breakdown (Close Orbit)
          const t = (p - 0.48) / 0.24;
          const orbitAngle = t * Math.PI * 1.5;
          targetCamPos.set(
            Math.cos(orbitAngle) * 9 + mouseRef.current.x * 3,
            4.8 + Math.sin(t * Math.PI) * 2 + mouseRef.current.y * 2,
            Math.sin(orbitAngle) * 9
          );
          targetLookAt.set(0, 4.2, 0);
        } else if (p < 0.88) {
          // Section 4: Autonomous Recovery Fleet Interceptor
          const t = (p - 0.72) / 0.16;
          targetCamPos.set(
            22 + Math.sin(t * 0.8) * 8 + mouseRef.current.x * 4,
            5.5 + mouseRef.current.y * 2,
            -4 - t * 10
          );
          targetLookAt.set(18, 1, -12);
        } else {
          // Section 5: Planetary Global Telemetry Overview (Wide Orbit)
          const t = (p - 0.88) / 0.12;
          targetCamPos.set(
            Math.sin(t * 0.5) * 25 + mouseRef.current.x * 8,
            24 + t * 10,
            45 + t * 15
          );
          targetLookAt.set(0, 0, 0);
        }

        // Smooth camera lerping
        camera.position.lerp(targetCamPos, 0.06);
        const currentLookAt = new THREE.Vector3(0, 0, 0);
        camera.getWorldDirection(currentLookAt);
        camera.lookAt(targetLookAt);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      renderer.dispose();
    };
  }, [isManualOrbit, showLiDAR, showCurrentVectors]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full select-none overflow-hidden ${className}`}
    >
      <canvas
        ref={canvasRef}
        className={`w-full h-full block ${
          isManualOrbit ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'
        }`}
      />

      {/* Floating 3D Experience HUD Controls */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#0A1C30]/85 backdrop-blur-md border border-sky-400/20 text-xs font-mono shadow-lg text-white">
          <button
            onClick={() => setIsManualOrbit(!isManualOrbit)}
            className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all ${
              isManualOrbit
                ? 'bg-[#0284C7] text-white font-bold shadow-xs'
                : 'text-sky-200/80 hover:text-white hover:bg-white/10'
            }`}
          >
            <Move className="w-3.5 h-3.5" />
            <span>{isManualOrbit ? 'Interactive 3D: Free Orbit' : '3D Orbit: Locked to Scroll'}</span>
          </button>

          <div className="h-4 w-px bg-white/20" />

          <button
            onClick={() => setShowLiDAR(!showLiDAR)}
            className={`px-2.5 py-1.5 rounded-lg transition-colors ${
              showLiDAR ? 'bg-sky-500/30 text-sky-200' : 'text-white/40 hover:text-white'
            }`}
            title="Toggle Optical LiDAR Scan"
          >
            LiDAR {showLiDAR ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Dynamic 3D Spatial HUD Indicator */}
      <div className="absolute bottom-4 left-4 z-20 pointer-events-none font-mono text-[11px] text-sky-200/80">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0A1C30]/80 backdrop-blur-md border border-sky-400/20">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>WEBGL 3DGS ENGINE • 60 FPS • SWELL: 0.8m @ 6.2s</span>
        </div>
      </div>
    </div>
  );
};
