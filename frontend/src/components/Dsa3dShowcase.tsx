import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Pause,
  Play,
  ArrowRight,
  Network,
  Workflow,
  Layers,
  Cpu,
  Lightbulb,
} from 'lucide-react';
import type * as THREE_NS from 'three';

type ModelId = 'bst' | 'graph' | 'recursion' | 'stack';

interface Node3DDef {
  id: number;
  label: number | string;
  x: number;
  y: number;
  z: number;
  svgX: number;
  svgY: number;
}

interface Edge3DDef {
  from: number;
  to: number;
}

interface ModelConfig {
  id: ModelId;
  shortLabel: string;
  title: string;
  complexity: string;
  link: string;
  linkText: string;
  quoteLead: string;
  quoteBody: string;
  sequence: number[];
  nodes: Node3DDef[];
  edges: Edge3DDef[];
}

const MODELS: Record<ModelId, ModelConfig> = {
  bst: {
    id: 'bst',
    shortLabel: 'BST',
    title: '3D Binary Search Tree',
    complexity: 'Avg Search: O(log n)',
    link: '/visualizer?tab=tree',
    linkText: 'Open Tree Visualizer',
    quoteLead: 'Think in trees & patterns',
    quoteBody: 'Turn O(n) scans into balanced O(log n) leaps.',
    sequence: [20, 30, 40, 50, 60, 70, 80],
    nodes: [
      { id: 50, label: 50, x: 0, y: 1.25, z: 0, svgX: 180, svgY: 36 },
      { id: 30, label: 30, x: -1.35, y: 0.15, z: 0.35, svgX: 98, svgY: 100 },
      { id: 70, label: 70, x: 1.35, y: 0.15, z: -0.35, svgX: 262, svgY: 100 },
      { id: 20, label: 20, x: -2.05, y: -0.95, z: -0.25, svgX: 54, svgY: 166 },
      { id: 40, label: 40, x: -0.65, y: -0.95, z: 0.85, svgX: 142, svgY: 166 },
      { id: 60, label: 60, x: 0.65, y: -0.95, z: -0.85, svgX: 218, svgY: 166 },
      { id: 80, label: 80, x: 2.05, y: -0.95, z: 0.25, svgX: 306, svgY: 166 },
    ],
    edges: [
      { from: 50, to: 30 },
      { from: 50, to: 70 },
      { from: 30, to: 20 },
      { from: 30, to: 40 },
      { from: 70, to: 60 },
      { from: 70, to: 80 },
    ],
  },
  graph: {
    id: 'graph',
    shortLabel: 'Graph',
    title: '3D Graph Network (BFS)',
    complexity: 'Traversal: O(V + E)',
    link: '/visualizer?tab=graph',
    linkText: 'Open Graph Visualizer',
    quoteLead: 'See how states connect',
    quoteBody: 'Shortest paths appear once you map the graph.',
    sequence: [0, 1, 2, 5, 3, 4],
    nodes: [
      { id: 0, label: 0, x: 0, y: 1.3, z: 0, svgX: 180, svgY: 36 },
      { id: 1, label: 1, x: -1.35, y: 0.35, z: 0.7, svgX: 90, svgY: 95 },
      { id: 2, label: 2, x: 1.35, y: 0.35, z: -0.7, svgX: 270, svgY: 95 },
      { id: 5, label: 5, x: 0, y: -0.1, z: 1.35, svgX: 180, svgY: 112 },
      { id: 3, label: 3, x: -1.15, y: -1.05, z: -0.55, svgX: 115, svgY: 168 },
      { id: 4, label: 4, x: 1.15, y: -1.05, z: 0.55, svgX: 245, svgY: 168 },
    ],
    edges: [
      { from: 0, to: 1 },
      { from: 0, to: 2 },
      { from: 0, to: 5 },
      { from: 1, to: 3 },
      { from: 1, to: 5 },
      { from: 2, to: 4 },
      { from: 2, to: 5 },
      { from: 3, to: 4 },
    ],
  },
  recursion: {
    id: 'recursion',
    shortLabel: 'Recursion',
    title: '3D Recursion Call Tree',
    complexity: 'Call Depth: O(n)',
    link: '/visualizer?tab=recursion',
    linkText: 'Open Recursion Visualizer',
    quoteLead: 'Break big problems small',
    quoteBody: 'Solve the base case, then let the call stack unwind.',
    sequence: [1, 2, 4, 5, 3],
    nodes: [
      { id: 1, label: 'f(3)', x: 0, y: 1.25, z: 0, svgX: 180, svgY: 36 },
      { id: 2, label: 'f(2)', x: -1.15, y: 0.1, z: 0.35, svgX: 112, svgY: 100 },
      { id: 3, label: 'f(1)', x: 1.15, y: 0.1, z: -0.35, svgX: 256, svgY: 100 },
      { id: 4, label: 'f(1)', x: -1.85, y: -1.05, z: -0.2, svgX: 66, svgY: 166 },
      { id: 5, label: 'f(0)', x: -0.45, y: -1.05, z: 0.85, svgX: 158, svgY: 166 },
    ],
    edges: [
      { from: 1, to: 2 },
      { from: 1, to: 3 },
      { from: 2, to: 4 },
      { from: 2, to: 5 },
    ],
  },
  stack: {
    id: 'stack',
    shortLabel: 'Stack',
    title: '3D LIFO Stack Frames',
    complexity: 'Push / Pop: O(1)',
    link: '/visualizer?tab=stack',
    linkText: 'Open Stack Visualizer',
    quoteLead: 'Last-In, First-Out order',
    quoteBody: 'Recursion and undo history run on a stack.',
    sequence: [10, 20, 30, 40],
    nodes: [
      { id: 10, label: 10, x: 0, y: -1.05, z: 0, svgX: 180, svgY: 166 },
      { id: 20, label: 20, x: 0, y: -0.32, z: 0, svgX: 180, svgY: 124 },
      { id: 30, label: 30, x: 0, y: 0.41, z: 0, svgX: 180, svgY: 82 },
      { id: 40, label: 40, x: 0, y: 1.14, z: 0, svgX: 180, svgY: 40 },
    ],
    edges: [
      { from: 10, to: 20 },
      { from: 20, to: 30 },
      { from: 30, to: 40 },
    ],
  },
};

const MODEL_TABS: Array<{ id: ModelId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'bst', label: 'BST', icon: Network },
  { id: 'graph', label: 'Graph', icon: Workflow },
  { id: 'recursion', label: 'Recursion', icon: Cpu },
  { id: 'stack', label: 'Stack', icon: Layers },
];

const COLOR_NOT_VISITED = '#2F66B0';
const COLOR_CURRENT = '#C2410C';
const COLOR_VISITED = '#047857';
const COLOR_EDGE = '#7C9CCB';

function detectWebGLSupport(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl')
    );
  } catch {
    return false;
  }
}

function createNumberLabelTexture(
  THREE: typeof THREE_NS,
  label: number | string
): THREE_NS.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const text = String(label);

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.font =
      text.length >= 3
        ? '800 40px "Plus Jakarta Sans", Inter, system-ui, sans-serif'
        : '800 54px "Plus Jakarta Sans", Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = text.length >= 3 ? 6 : 8;
    ctx.strokeStyle = 'rgba(27, 36, 68, 0.45)';
    ctx.strokeText(text, size / 2, size / 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(text, size / 2, size / 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export const Dsa3dShowcase: React.FC = () => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [activeModel, setActiveModel] = useState<ModelId>('bst');
  const [traversalStep, setTraversalStep] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [isVisible, setIsVisible] = useState<boolean>(true);
  const [webglAvailable, setWebglAvailable] = useState<boolean>(() => detectWebGLSupport());
  const [threeReady, setThreeReady] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const modelConfig = MODELS[activeModel];

  const isPausedRef = useRef(isPaused);
  const isVisibleRef = useRef(isVisible);
  const reducedMotionRef = useRef(prefersReducedMotion);
  const nodeMaterialsRef = useRef<Record<number, THREE_NS.MeshStandardMaterial>>({});

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    isVisibleRef.current = isVisible;
  }, [isVisible]);

  useEffect(() => {
    reducedMotionRef.current = prefersReducedMotion;
  }, [prefersReducedMotion]);

  const handleSelectModel = (nextModel: ModelId) => {
    if (nextModel === activeModel) return;
    setActiveModel(nextModel);
    setTraversalStep(0);
  };

  // Sync node colours for active model step
  useEffect(() => {
    const mats = nodeMaterialsRef.current;
    const seq = modelConfig.sequence;
    const currentKey =
      traversalStep >= 0 && traversalStep < seq.length ? seq[traversalStep] : null;
    const visitedKeys = new Set(traversalStep >= 0 ? seq.slice(0, traversalStep) : []);

    modelConfig.nodes.forEach((n) => {
      const mat = mats[n.id];
      if (!mat) return;
      if (n.id === currentKey) {
        mat.color.set(COLOR_CURRENT);
        mat.emissive.set('#7C2D12');
        mat.emissiveIntensity = 0.1;
      } else if (visitedKeys.has(n.id)) {
        mat.color.set(COLOR_VISITED);
        mat.emissive.set('#064E3B');
        mat.emissiveIntensity = 0.08;
      } else {
        mat.color.set(COLOR_NOT_VISITED);
        mat.emissive.set('#1E3A8A');
        mat.emissiveIntensity = 0.06;
      }
    });
  }, [traversalStep, activeModel, threeReady, modelConfig]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = cardRef.current;
    let observer: IntersectionObserver | null = null;
    let inViewport = true;

    const syncVisibility = () => {
      setIsVisible(inViewport && !document.hidden);
    };

    if (el && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          inViewport = entries[0]?.isIntersecting ?? true;
          syncVisibility();
        },
        { threshold: 0.05 }
      );
      observer.observe(el);
    }

    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      if (observer) observer.disconnect();
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (isPaused || !isVisible) return;

    const seqLen = modelConfig.sequence.length;
    const isAtResetBeat = traversalStep === -1 || traversalStep >= seqLen;
    const delayMs = traversalStep === seqLen ? 1200 : isAtResetBeat ? 450 : 900;

    const timer = setTimeout(() => {
      setTraversalStep((prev) => (prev >= seqLen ? -1 : prev + 1));
    }, delayMs);

    return () => clearTimeout(timer);
  }, [traversalStep, isPaused, isVisible, modelConfig.sequence.length]);

  // Lazy-load Three.js when WebGL is supported; rebuild geometry on model switch
  useEffect(() => {
    if (!webglAvailable || !mountRef.current) return;

    let cancelled = false;
    let rafId = 0;
    let resumeTimer: ReturnType<typeof setTimeout> | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let renderer: THREE_NS.WebGLRenderer | null = null;
    const disposables: Array<{ dispose: () => void }> = [];
    const cleanupCallbacks: Array<() => void> = [];

    const initThree = async () => {
      try {
        const THREE = await import('three');
        if (cancelled || !mountRef.current) return;

        const container = mountRef.current;
        const width = container.clientWidth || 360;
        const height = container.clientHeight || 240;

        const scene = new THREE.Scene();

        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
        camera.position.set(0, 0.25, 6.8);
        camera.lookAt(0, 0.05, 0);

        renderer = new THREE.WebGLRenderer({
          antialias: true,
          alpha: true,
          powerPreference: 'default',
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(width, height);
        renderer.setClearColor(0x000000, 0);
        container.innerHTML = '';
        container.appendChild(renderer.domElement);
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.touchAction = 'pan-y';

        // Crisp daylight studio lighting for light #EEF4FD canvas
        const ambientLight = new THREE.AmbientLight(0xffffff, 1.35);
        scene.add(ambientLight);

        const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
        keyLight.position.set(4, 6, 5);
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight(0xc9dbf5, 0.65);
        rimLight.position.set(-4, 2, -4);
        scene.add(rimLight);

        const modelGroup = new THREE.Group();
        scene.add(modelGroup);

        const edgeMat = new THREE.MeshStandardMaterial({
          color: COLOR_EDGE,
          roughness: 0.45,
          metalness: 0.1,
        });
        disposables.push(edgeMat);

        const nodePosMap: Record<number, THREE_NS.Vector3> = {};
        const nodeSprites: Array<{
          localPos: THREE_NS.Vector3;
          sprite: THREE_NS.Sprite;
          offset: number;
        }> = [];

        nodeMaterialsRef.current = {};

        const sphereGeo = new THREE.SphereGeometry(0.36, 32, 32);
        const stackDiscGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.42, 32);
        disposables.push(sphereGeo, stackDiscGeo);

        for (const node of modelConfig.nodes) {
          const pos = new THREE.Vector3(node.x, node.y, node.z);
          nodePosMap[node.id] = pos;

          const mat = new THREE.MeshStandardMaterial({
            color: COLOR_NOT_VISITED,
            roughness: 0.32,
            metalness: 0.08,
          });
          disposables.push(mat);
          nodeMaterialsRef.current[node.id] = mat;

          let mesh: THREE_NS.Mesh;
          let spriteOffset = 0.4;

          if (activeModel === 'stack') {
            mesh = new THREE.Mesh(stackDiscGeo, mat);
            spriteOffset = 0.68;
          } else {
            mesh = new THREE.Mesh(sphereGeo, mat);
          }

          mesh.position.copy(pos);
          modelGroup.add(mesh);

          const labelTex = createNumberLabelTexture(THREE, node.label);
          disposables.push(labelTex);

          const spriteMat = new THREE.SpriteMaterial({
            map: labelTex,
            transparent: true,
            depthTest: true,
          });
          disposables.push(spriteMat);

          const spriteScale = String(node.label).length >= 3 ? 0.52 : 0.46;
          const sprite = new THREE.Sprite(spriteMat);
          sprite.scale.set(spriteScale, spriteScale, 1);
          sprite.position.copy(pos);
          scene.add(sprite);

          nodeSprites.push({ localPos: pos.clone(), sprite, offset: spriteOffset });
        }

        if (activeModel !== 'stack') {
          const upVec = new THREE.Vector3(0, 1, 0);
          for (const edge of modelConfig.edges) {
            const pPos = nodePosMap[edge.from];
            const cPos = nodePosMap[edge.to];
            if (!pPos || !cPos) continue;

            const diff = new THREE.Vector3().subVectors(cPos, pPos);
            const len = diff.length();
            if (len < 0.01) continue;

            const rodGeo = new THREE.CylinderGeometry(0.028, 0.028, len, 12);
            disposables.push(rodGeo);

            const rod = new THREE.Mesh(rodGeo, edgeMat);
            rod.position.copy(pPos).addScaledVector(diff, 0.5);
            rod.quaternion.setFromUnitVectors(upVec, diff.clone().normalize());
            modelGroup.add(rod);
          }
        }

        if (activeModel === 'stack') {
          const baseGeo = new THREE.CylinderGeometry(0.85, 0.9, 0.08, 32);
          disposables.push(baseGeo);
          const baseMesh = new THREE.Mesh(baseGeo, edgeMat);
          baseMesh.position.set(0, -1.38, 0);
          modelGroup.add(baseMesh);
        }

        setThreeReady((prev) => !prev);

        let isDragging = false;
        let dragPauseActive = false;
        let lastX = 0;
        let lastY = 0;
        let activePointerId: number | null = null;
        const domEl = renderer.domElement;

        const onPointerDown = (e: PointerEvent) => {
          if (e.button !== 0 && e.pointerType === 'mouse') return;
          isDragging = true;
          dragPauseActive = true;
          activePointerId = e.pointerId;
          lastX = e.clientX;
          lastY = e.clientY;
          if (resumeTimer) {
            clearTimeout(resumeTimer);
            resumeTimer = null;
          }
          if (e.pointerType === 'mouse') {
            domEl.setPointerCapture(e.pointerId);
          }
        };

        const onPointerMove = (e: PointerEvent) => {
          if (!isDragging || e.pointerId !== activePointerId) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;

          modelGroup.rotation.y += dx * 0.011;
          if (e.pointerType === 'mouse') {
            const nextX = modelGroup.rotation.x + dy * 0.004;
            modelGroup.rotation.x = Math.max(-0.35, Math.min(0.35, nextX));
          }
        };

        const finishDrag = (e: PointerEvent) => {
          if (!isDragging || e.pointerId !== activePointerId) return;
          isDragging = false;
          activePointerId = null;
          if (e.pointerType === 'mouse' && domEl.hasPointerCapture(e.pointerId)) {
            domEl.releasePointerCapture(e.pointerId);
          }
          if (resumeTimer) clearTimeout(resumeTimer);
          resumeTimer = setTimeout(() => {
            dragPauseActive = false;
          }, 2000);
        };

        domEl.addEventListener('pointerdown', onPointerDown);
        domEl.addEventListener('pointermove', onPointerMove);
        domEl.addEventListener('pointerup', finishDrag);
        domEl.addEventListener('pointercancel', finishDrag);

        const handleResize = () => {
          if (!container || !renderer) return;
          const w = container.clientWidth || 360;
          const h = container.clientHeight || 240;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        };

        if (typeof ResizeObserver !== 'undefined') {
          resizeObserver = new ResizeObserver(handleResize);
          resizeObserver.observe(container);
        } else {
          window.addEventListener('resize', handleResize);
        }

        const FULL_TURN_RAD_PER_SEC = (Math.PI * 2) / 20;
        let prevTime = performance.now();
        const worldPosVec = new THREE.Vector3();
        const toCameraVec = new THREE.Vector3();

        const animate = (now: number) => {
          rafId = requestAnimationFrame(animate);
          const dt = Math.min(0.05, (now - prevTime) / 1000);
          prevTime = now;

          if (!isVisibleRef.current || !renderer) return;

          if (!isPausedRef.current && !dragPauseActive && !reducedMotionRef.current) {
            modelGroup.rotation.y += FULL_TURN_RAD_PER_SEC * dt;
          }

          modelGroup.updateMatrixWorld(true);
          for (const item of nodeSprites) {
            worldPosVec.copy(item.localPos).applyMatrix4(modelGroup.matrixWorld);
            toCameraVec.subVectors(camera.position, worldPosVec).normalize();
            item.sprite.position.copy(worldPosVec).addScaledVector(toCameraVec, item.offset);
          }

          renderer.render(scene, camera);
        };

        rafId = requestAnimationFrame(animate);

        cleanupCallbacks.push(() => {
          domEl.removeEventListener('pointerdown', onPointerDown);
          domEl.removeEventListener('pointermove', onPointerMove);
          domEl.removeEventListener('pointerup', finishDrag);
          domEl.removeEventListener('pointercancel', finishDrag);
          if (!resizeObserver) {
            window.removeEventListener('resize', handleResize);
          }
        });
      } catch {
        if (!cancelled) {
          setWebglAvailable(false);
        }
      }
    };

    initThree();

    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (resumeTimer) clearTimeout(resumeTimer);
      if (resizeObserver) resizeObserver.disconnect();
      cleanupCallbacks.forEach((fn) => fn());
      disposables.forEach((d) => d.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
      nodeMaterialsRef.current = {};
    };
  }, [webglAvailable, activeModel, modelConfig]);

  const seq = modelConfig.sequence;
  const currentKey =
    traversalStep >= 0 && traversalStep < seq.length ? seq[traversalStep] : null;
  const visitedSet = new Set(traversalStep >= 0 ? seq.slice(0, traversalStep) : []);
  const activeTabMeta = MODEL_TABS.find((t) => t.id === activeModel);
  const HeaderIcon = activeTabMeta?.icon ?? Network;

  return (
    <div
      ref={cardRef}
      className="w-full max-w-xl bg-[#FFFFFF] text-[#1B2444] rounded-3xl border-2 border-[#C9DBF5] shadow-xl overflow-hidden"
      aria-label="Interactive 3D Data Structure showcase"
    >
      {/* Light Card Header */}
      <div className="bg-[#FFFFFF] px-4 py-3 border-b border-[#C9DBF5] flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-[13px] font-bold tracking-wide uppercase text-[#1B2444]">
          <HeaderIcon className="w-4 h-4 text-[#2F66B0] shrink-0" aria-hidden="true" />
          <span>{modelConfig.title}</span>
        </span>

        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          aria-label={isPaused ? 'Resume 3D animation' : 'Pause 3D animation'}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FFFFFF] border border-[#C9DBF5] text-[#1B2444] hover:border-[#2F66B0] hover:text-[#2F66B0] text-[13px] font-semibold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F66B0]"
        >
          {isPaused ? (
            <>
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Resume</span>
            </>
          ) : (
            <>
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pause</span>
            </>
          )}
        </button>
      </div>

      {/* Side-by-Side Stage: 3D Canvas (#EEF4FD) + Quote Panel (#EEF4FD) */}
      <div className="bg-[#EEF4FD] grid grid-cols-1 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-stretch">
        {/* 3D WebGL Canvas OR Flat SVG Fallback */}
        <div className="relative h-56 sm:h-64 select-none">
          {webglAvailable ? (
            <>
              <div
                ref={mountRef}
                className="w-full h-full cursor-grab active:cursor-grabbing"
                aria-label={`Interactive 3D ${modelConfig.shortLabel} canvas`}
              />
              <div className="pointer-events-none absolute bottom-2 inset-x-0 text-center">
                <span className="text-[13px] font-semibold tracking-wider uppercase text-[#1B2444]/65">
                  Drag to turn
                </span>
              </div>
            </>
          ) : (
            <div className="w-full h-full flex items-center justify-center p-2">
              <svg
                viewBox="0 0 360 205"
                className="w-full max-w-[320px] h-auto"
                role="img"
                aria-label={`Flat ${modelConfig.shortLabel} diagram fallback`}
              >
                {modelConfig.edges.map((edge, idx) => {
                  const p = modelConfig.nodes.find((n) => n.id === edge.from);
                  const c = modelConfig.nodes.find((n) => n.id === edge.to);
                  if (!p || !c) return null;
                  return (
                    <line
                      key={`flat-edge-${idx}`}
                      x1={p.svgX}
                      y1={p.svgY}
                      x2={c.svgX}
                      y2={c.svgY}
                      stroke={COLOR_EDGE}
                      strokeWidth="2.5"
                    />
                  );
                })}

                {modelConfig.nodes.map((node) => {
                  const isCurrent = node.id === currentKey;
                  const isVisited = visitedSet.has(node.id);
                  const fill = isCurrent
                    ? COLOR_CURRENT
                    : isVisited
                      ? COLOR_VISITED
                      : COLOR_NOT_VISITED;
                  return (
                    <g key={`flat-node-${node.id}`}>
                      <circle
                        cx={node.svgX}
                        cy={node.svgY}
                        r="19"
                        fill={fill}
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x={node.svgX}
                        y={node.svgY + 4.5}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        className="text-[13px] font-bold font-mono select-none"
                      >
                        {node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          )}
        </div>

        {/* Vertically Centered Motivational Quote Panel Beside the 3D Model */}
        <div className="border-t sm:border-t-0 sm:border-l border-[#C9DBF5] bg-[#EEF4FD] p-4 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[13px] font-extrabold uppercase tracking-wide text-[#2F66B0]">
              <Lightbulb className="w-4 h-4 text-[#2F66B0] shrink-0" aria-hidden="true" />
              <span>DSA Mindset</span>
            </span>
            <span className="text-[13px] font-mono font-bold text-[#1B2444] bg-[#FFFFFF] px-2 py-0.5 rounded border border-[#C9DBF5]">
              {modelConfig.shortLabel}
            </span>
          </div>

          <div className="flex-1 flex items-center">
            <blockquote
              aria-live="polite"
              className="border-l-[3px] border-[#2F66B0] pl-3 space-y-1.5"
            >
              <p className="text-[18px] lg:text-[20px] font-extrabold text-[#1B2444] leading-snug tracking-tight">
                {modelConfig.quoteLead}
              </p>
              <p className="text-[13px] sm:text-sm font-medium text-[#1B2444]/80 leading-snug">
                {modelConfig.quoteBody}
              </p>
            </blockquote>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#C9DBF5] text-[13px] font-mono">
            <span className="font-bold text-[#2F66B0]">{modelConfig.complexity}</span>
            <span className="text-[#1B2444]/75 font-semibold">
              {Math.max(0, Math.min(seq.length, traversalStep + 1))}/{seq.length}
            </span>
          </div>
        </div>
      </div>

      {/* 4-Model Tile Switcher Bar */}
      <div className="px-4 pt-3 pb-2 bg-[#FFFFFF] border-t border-[#C9DBF5]">
        <div
          role="tablist"
          aria-label="Choose 3D data structure model"
          className="grid grid-cols-4 gap-2"
        >
          {MODEL_TABS.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeModel === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelectModel(tab.id)}
                className={`py-2 px-1.5 rounded-xl border flex flex-col items-center justify-center gap-1 text-[13px] font-bold transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F66B0] ${
                  isSelected
                    ? 'border-[#2F66B0] bg-[#2F66B0] text-white shadow-sm'
                    : 'border-[#C9DBF5] bg-[#FFFFFF] text-[#1B2444] hover:border-[#2F66B0] hover:text-[#2F66B0]'
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${isSelected ? 'text-white' : 'text-[#2F66B0]'}`}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Legend + Main Link Button */}
      <div className="px-4 pb-3.5 pt-2 bg-[#FFFFFF] space-y-2.5">
        <div className="flex flex-wrap items-center justify-center gap-4 text-[13px] text-[#1B2444] font-medium">
          <span className="flex items-center gap-1.5">
            <span
              style={{ backgroundColor: COLOR_CURRENT }}
              className="w-2.5 h-2.5 rounded-full inline-block"
            ></span>
            Current
          </span>
          <span className="flex items-center gap-1.5">
            <span
              style={{ backgroundColor: COLOR_VISITED }}
              className="w-2.5 h-2.5 rounded-full inline-block"
            ></span>
            Visited
          </span>
          <span className="flex items-center gap-1.5">
            <span
              style={{ backgroundColor: COLOR_NOT_VISITED }}
              className="w-2.5 h-2.5 rounded-full inline-block"
            ></span>
            Not visited
          </span>
        </div>

        <Link
          to={modelConfig.link}
          className="w-full py-2.5 px-4 rounded-xl bg-[#2F66B0] hover:bg-[#245291] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F66B0] focus-visible:ring-offset-1"
        >
          <span>{modelConfig.linkText}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};
