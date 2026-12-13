import React, { useState, useRef } from 'react';
import { EducationalPanel } from '../components/EducationalPanel';
import { CollapsibleHistory } from '../components/CollapsibleHistory';
import { Workflow, Play, RefreshCw, Info, ArrowRightLeft, MoveRight } from 'lucide-react';

interface GraphNode {
  id: number;
  label: string;
  x: number;
  y: number;
}

interface GraphEdge {
  from: number;
  to: number;
}

export const GraphVisualizer: React.FC = () => {
  const [isDirected, setIsDirected] = useState<boolean>(true);
  const [nodes, setNodes] = useState<GraphNode[]>([
    { id: 0, label: '0', x: 130, y: 120 },
    { id: 1, label: '1', x: 310, y: 65 },
    { id: 2, label: '2', x: 240, y: 225 },
    { id: 3, label: '3', x: 475, y: 145 },
    { id: 4, label: '4', x: 95, y: 255 },
  ]);
  const [edges, setEdges] = useState<GraphEdge[]>([
    { from: 0, to: 1 },
    { from: 0, to: 2 },
    { from: 1, to: 3 },
    { from: 2, to: 3 },
    { from: 2, to: 4 },
  ]);

  const [selectedNodeId, setSelectedNodeId] = useState<number | null>(null);
  const [startNodeId, setStartNodeId] = useState<number>(0);
  const [activeNodeId, setActiveNodeId] = useState<number | null>(null);
  const [visitedNodes, setVisitedNodes] = useState<number[]>([]);
  const [visitedEdges, setVisitedEdges] = useState<GraphEdge[]>([]);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');
  const [logs, setLogs] = useState<string[]>(['Graph workspace initialized (Directed DAG mode)']);

  const canvasRef = useRef<SVGSVGElement | null>(null);

  const handleToggleDirected = (directed: boolean) => {
    if (isAnimating || directed === isDirected) return;
    setFeedback('');
    setSelectedNodeId(null);
    resetAnimationStates();

    if (!directed) {
      // Deduplicate opposite edges when switching to Undirected mode
      const seen = new Set<string>();
      const deduped: GraphEdge[] = [];
      for (const e of edges) {
        const key = `${Math.min(e.from, e.to)}-${Math.max(e.from, e.to)}`;
        if (!seen.has(key)) {
          seen.add(key);
          deduped.push(e);
        }
      }
      setEdges(deduped);
    }

    setIsDirected(directed);
    setLogs((prev) => [
      `Switched to ${directed ? 'Directed (DAG)' : 'Undirected'} graph mode`,
      ...prev,
    ]);
  };

  // Click on SVG canvas to add a new Node
  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isAnimating) return;
    if (nodes.length >= 10) {
      setFeedback('Maximum node capacity is 10 for layout clarity.');
      return;
    }

    const targetEl = e.target as SVGElement;
    if (targetEl !== canvasRef.current) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const x = Math.min(570, Math.max(30, ((e.clientX - rect.left) / rect.width) * 600));
    const y = Math.min(290, Math.max(30, ((e.clientY - rect.top) / rect.height) * 320));

    const nextId = nodes.length > 0 ? Math.max(...nodes.map((n) => n.id)) + 1 : 0;
    const newNode: GraphNode = {
      id: nextId,
      label: nextId.toString(),
      x,
      y,
    };

    setFeedback('');
    setNodes((prev) => [...prev, newNode]);
    setLogs((prev) => [
      `Added Node ${newNode.label} at (${Math.round(x)}, ${Math.round(y)})`,
      ...prev,
    ]);
  };

  // Click on Node to create an Edge
  const handleNodeClick = (nodeId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (isAnimating) return;
    setFeedback('');

    if (selectedNodeId === null) {
      setSelectedNodeId(nodeId);
      setLogs((prev) => [
        `Selected Node ${nodeId}. Click another node to draw ${isDirected ? 'directed edge' : 'edge'}.`,
        ...prev,
      ]);
    } else {
      if (selectedNodeId === nodeId) {
        setSelectedNodeId(null);
        return;
      }

      const edgeExists = isDirected
        ? edges.some((edge) => edge.from === selectedNodeId && edge.to === nodeId)
        : edges.some(
            (edge) =>
              (edge.from === selectedNodeId && edge.to === nodeId) ||
              (edge.from === nodeId && edge.to === selectedNodeId)
          );

      if (edgeExists) {
        setSelectedNodeId(null);
        setFeedback(
          isDirected
            ? `Directed edge ${selectedNodeId} -> ${nodeId} already exists.`
            : 'Edge already exists between these nodes.'
        );
        return;
      }

      const newEdge: GraphEdge = { from: selectedNodeId, to: nodeId };
      setEdges((prev) => [...prev, newEdge]);
      setLogs((prev) => [
        `Added ${isDirected ? `${selectedNodeId} -> ${nodeId}` : `${selectedNodeId} - ${nodeId}`} edge`,
        ...prev,
      ]);
      setSelectedNodeId(null);
    }
  };

  const clearWorkspace = () => {
    if (isAnimating) return;
    setNodes([]);
    setEdges([]);
    setSelectedNodeId(null);
    setVisitedNodes([]);
    setVisitedEdges([]);
    setFeedback('');
    setLogs(['Workspace cleared']);
  };

  const resetAnimationStates = () => {
    setActiveNodeId(null);
    setVisitedNodes([]);
    setVisitedEdges([]);
  };

  const buildAdjacency = () => {
    const adj: Record<number, number[]> = {};
    nodes.forEach((n) => (adj[n.id] = []));
    edges.forEach((e) => {
      if (adj[e.from] && adj[e.to]) {
        adj[e.from].push(e.to);
        if (!isDirected) {
          adj[e.to].push(e.from);
        }
      }
    });
    return adj;
  };

  // --- TRAVERSAL ANIMATION ALGORITHMS ---

  const runBFS = async () => {
    if (nodes.length === 0) return;
    setFeedback('');
    setIsAnimating(true);
    resetAnimationStates();
    setLogs((prev) => [`Starting BFS from Node ${startNodeId}...`, ...prev]);

    const adj = buildAdjacency();
    const queue: number[] = [startNodeId];
    const visited = new Set<number>([startNodeId]);
    const path: number[] = [];
    const traversedEdges: GraphEdge[] = [];

    while (queue.length > 0) {
      const u = queue.shift()!;
      setActiveNodeId(u);
      path.push(u);
      setVisitedNodes([...path]);

      await new Promise((resolve) => setTimeout(resolve, 750));

      for (const v of adj[u] || []) {
        if (!visited.has(v)) {
          visited.add(v);
          queue.push(v);
          traversedEdges.push({ from: u, to: v });
          setVisitedEdges([...traversedEdges]);
        }
      }
    }

    setLogs((prev) => [`Finished BFS: [${path.join(' -> ')}]`, ...prev]);
    setIsAnimating(false);
    setTimeout(() => setActiveNodeId(null), 1500);
  };

  const runDFS = async () => {
    if (nodes.length === 0) return;
    setFeedback('');
    setIsAnimating(true);
    resetAnimationStates();
    setLogs((prev) => [`Starting DFS from Node ${startNodeId}...`, ...prev]);

    const adj = buildAdjacency();
    const stack: number[] = [startNodeId];
    const visited = new Set<number>();
    const path: number[] = [];
    const traversedEdges: GraphEdge[] = [];
    const parentMap: Record<number, number> = {};

    while (stack.length > 0) {
      const u = stack.pop()!;

      if (!visited.has(u)) {
        visited.add(u);
        setActiveNodeId(u);
        path.push(u);
        setVisitedNodes([...path]);

        if (parentMap[u] !== undefined) {
          traversedEdges.push({ from: parentMap[u], to: u });
          setVisitedEdges([...traversedEdges]);
        }

        await new Promise((resolve) => setTimeout(resolve, 750));

        const neighbors = adj[u] || [];
        for (let i = neighbors.length - 1; i >= 0; i--) {
          const v = neighbors[i];
          if (!visited.has(v)) {
            stack.push(v);
            parentMap[v] = u;
          }
        }
      }
    }

    setLogs((prev) => [`Finished DFS: [${path.join(' -> ')}]`, ...prev]);
    setIsAnimating(false);
    setTimeout(() => setActiveNodeId(null), 1500);
  };

  const runDijkstra = async () => {
    if (nodes.length === 0) return;
    setFeedback('');
    setIsAnimating(true);
    resetAnimationStates();
    setLogs((prev) => [`Starting Dijkstra from Node ${startNodeId}...`, ...prev]);

    const dist: Record<number, number> = {};
    const visited = new Set<number>();
    const path: number[] = [];
    const traversedEdges: GraphEdge[] = [];

    nodes.forEach((n) => (dist[n.id] = Infinity));
    dist[startNodeId] = 0;

    const adj = buildAdjacency();

    for (let count = 0; count < nodes.length; count++) {
      let minDist = Infinity;
      let u = -1;

      for (const n of nodes) {
        if (!visited.has(n.id) && dist[n.id] < minDist) {
          minDist = dist[n.id];
          u = n.id;
        }
      }

      if (u === -1) break;

      visited.add(u);
      setActiveNodeId(u);
      path.push(u);
      setVisitedNodes([...path]);
      await new Promise((resolve) => setTimeout(resolve, 750));

      for (const v of adj[u] || []) {
        if (!visited.has(v)) {
          const edgeObj = edges.find(
            (e) => (e.from === u && e.to === v) || (!isDirected && e.from === v && e.to === u)
          );
          const weight = edgeObj ? getWeight(edgeObj) : 1;
          if (dist[u] + weight < dist[v]) {
            dist[v] = dist[u] + weight;
            traversedEdges.push({ from: u, to: v });
            setVisitedEdges([...traversedEdges]);
          }
        }
      }
    }

    const distStr = nodes
      .map((n) => `${n.id}:${dist[n.id] === Infinity ? '∞' : dist[n.id]}`)
      .join(', ');
    setLogs((prev) => [`Dijkstra distances -> ${distStr}`, ...prev]);
    setIsAnimating(false);
    setTimeout(() => setActiveNodeId(null), 1500);
  };

  const runCycleDetection = async () => {
    if (nodes.length === 0) return;
    setFeedback('');
    setIsAnimating(true);
    resetAnimationStates();
    setLogs((prev) => [
      `Checking ${isDirected ? 'directed' : 'undirected'} graph for cycles...`,
      ...prev,
    ]);

    const adj = buildAdjacency();
    let hasCycle = false;

    if (isDirected) {
      // 3-color DFS for directed cycle detection
      const state: Record<number, number> = {}; // 0=unvisited, 1=visiting, 2=visited
      nodes.forEach((n) => (state[n.id] = 0));

      const dfsDirected = async (u: number): Promise<boolean> => {
        state[u] = 1;
        setActiveNodeId(u);
        setVisitedNodes((prev) => (prev.includes(u) ? prev : [...prev, u]));
        await new Promise((resolve) => setTimeout(resolve, 650));

        for (const v of adj[u] || []) {
          if (state[v] === 1) {
            setLogs((prev) => [`Cycle detected on edge ${u} -> ${v}!`, ...prev]);
            return true;
          }
          if (state[v] === 0 && (await dfsDirected(v))) {
            return true;
          }
        }
        state[u] = 2;
        return false;
      };

      for (const n of nodes) {
        if (state[n.id] === 0) {
          if (await dfsDirected(n.id)) {
            hasCycle = true;
            break;
          }
        }
      }
    } else {
      const visited = new Set<number>();
      const dfsUndirected = async (u: number, parent: number): Promise<boolean> => {
        visited.add(u);
        setActiveNodeId(u);
        setVisitedNodes((prev) => [...prev, u]);
        await new Promise((resolve) => setTimeout(resolve, 650));

        for (const v of adj[u] || []) {
          if (!visited.has(v)) {
            if (await dfsUndirected(v, u)) return true;
          } else if (v !== parent) {
            setLogs((prev) => [`Cycle detected between Node ${u} and Node ${v}!`, ...prev]);
            return true;
          }
        }
        return false;
      };

      for (const n of nodes) {
        if (!visited.has(n.id)) {
          if (await dfsUndirected(n.id, -1)) {
            hasCycle = true;
            break;
          }
        }
      }
    }

    if (!hasCycle) {
      setLogs((prev) => ['Graph is acyclic (no cycles found).', ...prev]);
    }

    setIsAnimating(false);
    setTimeout(() => setActiveNodeId(null), 1500);
  };

  const getWeight = (e: GraphEdge): number => {
    const fromN = nodes.find((n) => n.id === e.from);
    const toN = nodes.find((n) => n.id === e.to);
    if (!fromN || !toN) return 1;
    return Math.max(1, Math.round(Math.hypot(toN.x - fromN.x, toN.y - fromN.y) / 25));
  };

  const runTopologicalSort = async () => {
    if (nodes.length === 0 || !isDirected) return;
    setFeedback('');
    setIsAnimating(true);
    resetAnimationStates();
    setLogs((prev) => ['Starting Topological Sort (DAG ordering)...', ...prev]);

    const inDegree: Record<number, number> = {};
    const adj: Record<number, number[]> = {};
    nodes.forEach((n) => {
      inDegree[n.id] = 0;
      adj[n.id] = [];
    });

    edges.forEach((e) => {
      if (adj[e.from] && adj[e.to] !== undefined) {
        adj[e.from].push(e.to);
        inDegree[e.to] = (inDegree[e.to] || 0) + 1;
      }
    });

    const queue: number[] = nodes.filter((n) => inDegree[n.id] === 0).map((n) => n.id);
    const topoOrder: number[] = [];
    const traversedEdges: GraphEdge[] = [];

    while (queue.length > 0) {
      const u = queue.shift()!;
      setActiveNodeId(u);
      topoOrder.push(u);
      setVisitedNodes([...topoOrder]);

      setLogs((prev) => [`Processed Node ${u} (in-degree 0)`, ...prev]);
      await new Promise((r) => setTimeout(r, 700));

      for (const v of adj[u] || []) {
        inDegree[v]--;
        traversedEdges.push({ from: u, to: v });
        setVisitedEdges([...traversedEdges]);
        if (inDegree[v] === 0) {
          queue.push(v);
        }
      }
    }

    if (topoOrder.length === nodes.length) {
      setLogs((prev) => [`Topological Sort: [${topoOrder.join(' -> ')}]`, ...prev]);
    } else {
      setFeedback('Graph contains a cycle — full topological order does not exist.');
      setLogs((prev) => [`Cycle detected! Partial order: [${topoOrder.join(' -> ')}]`, ...prev]);
    }

    setIsAnimating(false);
    setTimeout(() => setActiveNodeId(null), 1500);
  };

  const runKruskal = async () => {
    if (nodes.length === 0 || isDirected) return;
    setFeedback('');
    setIsAnimating(true);
    resetAnimationStates();
    setLogs((prev) => ["Starting Kruskal's MST algorithm...", ...prev]);

    const parent: Record<number, number> = {};
    nodes.forEach((n) => (parent[n.id] = n.id));

    const find = (i: number): number => {
      if (parent[i] === i) return i;
      return (parent[i] = find(parent[i]));
    };

    const union = (i: number, j: number): boolean => {
      const rootI = find(i);
      const rootJ = find(j);
      if (rootI !== rootJ) {
        parent[rootI] = rootJ;
        return true;
      }
      return false;
    };

    const sortedEdges = [...edges].sort((a, b) => getWeight(a) - getWeight(b));
    const mstEdges: GraphEdge[] = [];
    const mstNodes = new Set<number>();
    let totalWeight = 0;

    for (const edge of sortedEdges) {
      const w = getWeight(edge);
      setLogs((prev) => [`Checking edge (${edge.from} - ${edge.to}), w=${w}`, ...prev]);
      setActiveNodeId(edge.from);
      await new Promise((r) => setTimeout(r, 600));

      if (union(edge.from, edge.to)) {
        mstEdges.push(edge);
        mstNodes.add(edge.from);
        mstNodes.add(edge.to);
        totalWeight += w;
        setVisitedEdges([...mstEdges]);
        setVisitedNodes(Array.from(mstNodes));
        setLogs((prev) => [`Added (${edge.from} - ${edge.to}), MST weight=${totalWeight}`, ...prev]);
      } else {
        setLogs((prev) => [`Skipped (${edge.from} - ${edge.to}) (forms cycle)`, ...prev]);
      }
      await new Promise((r) => setTimeout(r, 600));
    }

    setLogs((prev) => [`Kruskal MST complete! Total Weight: ${totalWeight}`, ...prev]);
    setIsAnimating(false);
    setTimeout(() => setActiveNodeId(null), 1500);
  };

  const runPrim = async () => {
    if (nodes.length === 0 || isDirected) return;
    setFeedback('');
    setIsAnimating(true);
    resetAnimationStates();
    setLogs((prev) => [`Starting Prim's MST from Node ${startNodeId}...`, ...prev]);

    const visited = new Set<number>([startNodeId]);
    const mstEdges: GraphEdge[] = [];
    let totalWeight = 0;

    setVisitedNodes([startNodeId]);
    setActiveNodeId(startNodeId);
    await new Promise((r) => setTimeout(r, 650));

    while (visited.size < nodes.length) {
      let minEdge: GraphEdge | null = null;
      let minW = Infinity;

      for (const e of edges) {
        const uIn = visited.has(e.from);
        const vIn = visited.has(e.to);

        if ((uIn && !vIn) || (!uIn && vIn)) {
          const w = getWeight(e);
          if (w < minW) {
            minW = w;
            minEdge = e;
          }
        }
      }

      if (!minEdge) {
        setLogs((prev) => ['Graph is disconnected; partial spanning tree built.', ...prev]);
        break;
      }

      const nextNode = visited.has(minEdge.from) ? minEdge.to : minEdge.from;
      visited.add(nextNode);
      mstEdges.push(minEdge);
      totalWeight += minW;

      setActiveNodeId(nextNode);
      setVisitedNodes(Array.from(visited));
      setVisitedEdges([...mstEdges]);
      setLogs((prev) => [`Added node ${nextNode} via (${minEdge!.from} - ${minEdge!.to}), w=${minW}`, ...prev]);

      await new Promise((r) => setTimeout(r, 700));
    }

    setLogs((prev) => [`Prim MST complete! Total Weight: ${totalWeight}`, ...prev]);
    setIsAnimating(false);
    setTimeout(() => setActiveNodeId(null), 1500);
  };

  return (
    <div className="space-y-3 max-w-7xl mx-auto">
      {/* Compact One-Line Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <Workflow className="w-5 h-5 text-[#3B78C8]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#1A2340]">Graph Visualizer</h2>
        </div>

        {/* Undirected vs Directed Mode Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500 hidden sm:inline">Edge Mode:</span>
          <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
            <button
              type="button"
              disabled={isAnimating}
              onClick={() => handleToggleDirected(false)}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg transition cursor-pointer disabled:opacity-50 ${
                !isDirected
                  ? 'bg-[#3B78C8] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#1A2340]'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Undirected</span>
            </button>
            <button
              type="button"
              disabled={isAnimating}
              onClick={() => handleToggleDirected(true)}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg transition cursor-pointer disabled:opacity-50 ${
                isDirected
                  ? 'bg-[#3B78C8] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#1A2340]'
              }`}
            >
              <MoveRight className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Directed (DAG)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Shared Workspace: 300px Left Controls | Centre Canvas + Collapsible History */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
        {/* Left Controls (300px on desktop, below canvas on mobile) */}
        <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-3.5 order-2 lg:order-1">
          <div className="bg-[#F8FBFF] border border-[#9BC8FF]/60 rounded-xl p-2.5 text-[11px] text-[#1A2340]/80 space-y-0.5">
            <div className="font-bold flex items-center gap-1.5 text-[#3B78C8]">
              <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>How to build graph</span>
            </div>
            <p>1. Click empty canvas space to add a node.</p>
            <p>2. Click Source node, then Target node to add an edge.</p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="graph-start-node"
              className="block text-[11px] uppercase font-bold text-slate-600"
            >
              Start Node
            </label>
            <select
              id="graph-start-node"
              value={startNodeId}
              onChange={(e) => setStartNodeId(Number(e.target.value))}
              disabled={isAnimating || nodes.length === 0}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 outline-none focus:border-[#3B78C8]"
            >
              {nodes.map((n) => (
                <option key={n.id} value={n.id}>
                  Node {n.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <span className="block text-[11px] uppercase font-bold text-slate-600">
              Algorithms
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={runBFS}
                disabled={isAnimating || nodes.length === 0}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-50 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" /> BFS
              </button>
              <button
                type="button"
                onClick={runDFS}
                disabled={isAnimating || nodes.length === 0}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-50 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" /> DFS
              </button>
              <button
                type="button"
                onClick={runDijkstra}
                disabled={isAnimating || nodes.length === 0}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-50 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition col-span-2 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" /> Dijkstra Shortest Path
              </button>
              <button
                type="button"
                onClick={runTopologicalSort}
                disabled={isAnimating || nodes.length === 0 || !isDirected}
                title={
                  !isDirected ? 'Switch to Directed (DAG) mode to run Topological Sort' : undefined
                }
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-45 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition col-span-2 cursor-pointer disabled:cursor-not-allowed"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" /> Topological Sort
              </button>
              <button
                type="button"
                onClick={runKruskal}
                disabled={isAnimating || nodes.length === 0 || isDirected}
                title={isDirected ? 'Switch to Undirected mode for Kruskal MST' : undefined}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-45 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition cursor-pointer disabled:cursor-not-allowed"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" /> Kruskal
              </button>
              <button
                type="button"
                onClick={runPrim}
                disabled={isAnimating || nodes.length === 0 || isDirected}
                title={isDirected ? 'Switch to Undirected mode for Prim MST' : undefined}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-45 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition cursor-pointer disabled:cursor-not-allowed"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" /> Prim
              </button>
              <button
                type="button"
                onClick={runCycleDetection}
                disabled={isAnimating || nodes.length === 0}
                className="bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-xs py-2 rounded-xl font-semibold flex items-center justify-center gap-1 transition col-span-2 cursor-pointer"
              >
                Detect Cycle
              </button>
            </div>

            <p className="text-[11px] text-slate-500 leading-snug">
              {isDirected
                ? 'Directed mode active: arrows show edge direction; Kruskal & Prim require Undirected mode.'
                : 'Undirected mode active: Topological Sort requires Directed (DAG) mode.'}
            </p>
          </div>

          <button
            type="button"
            onClick={clearWorkspace}
            disabled={isAnimating}
            className="w-full flex items-center justify-center gap-1.5 bg-white border border-rose-500 hover:bg-rose-50 disabled:opacity-50 text-rose-600 py-2 rounded-xl font-bold text-xs transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Clear Workspace
          </button>

          {feedback && (
            <p role="alert" className="text-[11px] font-semibold text-rose-600">
              {feedback}
            </p>
          )}
        </div>

        {/* Centre Canvas + Collapsible History (First on Mobile) */}
        <div className="space-y-3 order-1 lg:order-2 min-w-0">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col justify-between min-h-[385px] overflow-hidden">
            {/* Colour Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-slate-100 text-xs font-medium">
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-white border-2 border-[#3B78C8]"></span>
                  <span className="text-slate-600">Unvisited</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-[#3B78C8]"></span>
                  <span className="text-slate-600">Visited</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 rounded-full bg-orange-500"></span>
                  <span className="text-slate-600">Active Node</span>
                </div>
                {selectedNodeId !== null && (
                  <div className="flex items-center gap-1.5 animate-pulse">
                    <span className="w-3.5 h-3.5 rounded-full bg-[#D9ECFF] border-2 border-[#1A2340]"></span>
                    <span className="text-[#1A2340] font-bold">Connecting from {selectedNodeId}...</span>
                  </div>
                )}
              </div>

              <span className="text-[11px] font-bold text-[#3B78C8] bg-[#D9ECFF]/60 px-2.5 py-0.5 rounded-full">
                {isDirected ? 'Directed Edges (Arrows)' : 'Undirected Edges'}
              </span>
            </div>

            {/* Centred Interactive SVG Canvas */}
            <div className="flex-1 flex items-center justify-center bg-slate-50/50 p-2">
              <svg
                ref={canvasRef}
                viewBox="0 0 600 320"
                onClick={handleCanvasClick}
                className="w-full max-w-[680px] h-auto min-h-[280px] cursor-crosshair"
              >
                <defs>
                  <marker
                    id="arrow-default"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
                  </marker>
                  <marker
                    id="arrow-active"
                    viewBox="0 0 10 10"
                    refX="9"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#F97316" />
                  </marker>
                </defs>

                {/* Draw Edges */}
                {edges.map((edge, idx) => {
                  const fromNode = nodes.find((n) => n.id === edge.from);
                  const toNode = nodes.find((n) => n.id === edge.to);
                  if (!fromNode || !toNode) return null;

                  const isTraversed = visitedEdges.some(
                    (ve) =>
                      (ve.from === edge.from && ve.to === edge.to) ||
                      (!isDirected && ve.from === edge.to && ve.to === edge.from)
                  );

                  const dx = toNode.x - fromNode.x;
                  const dy = toNode.y - fromNode.y;
                  const len = Math.hypot(dx, dy) || 1;
                  const ux = dx / len;
                  const uy = dy / len;

                  const hasReverse =
                    isDirected &&
                    edges.some((other) => other.from === edge.to && other.to === edge.from);

                  // Stop at 22px node perimeter (plus 3px tip clearance for arrow)
                  const startPad = 22;
                  const endPad = isDirected ? 25 : 22;
                  const x1 = fromNode.x + ux * startPad;
                  const y1 = fromNode.y + uy * startPad;
                  const x2 = toNode.x - ux * endPad;
                  const y2 = toNode.y - uy * endPad;

                  const midX = (fromNode.x + toNode.x) / 2;
                  const midY = (fromNode.y + toNode.y) / 2;

                  // Perpendicular offset if bidirectional pair exists in directed mode
                  const nx = -uy;
                  const ny = ux;
                  const curveOffset = hasReverse ? 24 : 0;
                  const ctrlX = midX + nx * curveOffset;
                  const ctrlY = midY + ny * curveOffset;
                  const labelX = hasReverse ? midX + nx * 14 : midX;
                  const labelY = hasReverse ? midY + ny * 14 : midY;

                  const strokeColor = isTraversed ? '#F97316' : '#64748b';
                  const markerId = isDirected
                    ? isTraversed
                      ? 'url(#arrow-active)'
                      : 'url(#arrow-default)'
                    : undefined;

                  return (
                    <g key={`edge-${edge.from}-${edge.to}-${idx}`}>
                      {hasReverse ? (
                        <path
                          d={`M ${x1} ${y1} Q ${ctrlX} ${ctrlY} ${x2} ${y2}`}
                          fill="none"
                          stroke={strokeColor}
                          strokeWidth={isTraversed ? 3 : 2}
                          markerEnd={markerId}
                          className="transition-colors duration-300"
                        />
                      ) : (
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={strokeColor}
                          strokeWidth={isTraversed ? 3 : 2}
                          markerEnd={markerId}
                          className="transition-colors duration-300"
                        />
                      )}
                      <rect
                        x={labelX - 10}
                        y={labelY - 8}
                        width="20"
                        height="16"
                        rx="4"
                        fill={isTraversed ? '#F97316' : '#3B78C8'}
                        className="opacity-95"
                      />
                      <text
                        x={labelX}
                        y={labelY + 4}
                        textAnchor="middle"
                        className="text-[10px] font-bold font-mono fill-white select-none"
                      >
                        {getWeight(edge)}
                      </text>
                    </g>
                  );
                })}

                {/* Draw Nodes (44px circle, 2px #3B78C8 border, white fill) */}
                {nodes.map((node) => {
                  const isSelected = selectedNodeId === node.id;
                  const isActive = activeNodeId === node.id;
                  const isVisited = visitedNodes.includes(node.id);

                  let fillColor = '#FFFFFF';
                  let strokeColor = '#3B78C8';
                  let strokeWidth = 2;
                  let textColor = '#1A2340';

                  if (isActive) {
                    fillColor = '#F97316';
                    strokeColor = '#EA580C';
                    textColor = '#FFFFFF';
                  } else if (isVisited) {
                    fillColor = '#3B78C8';
                    strokeColor = '#2C63AC';
                    textColor = '#FFFFFF';
                  } else if (isSelected) {
                    fillColor = '#D9ECFF';
                    strokeColor = '#1A2340';
                    strokeWidth = 3;
                    textColor = '#1A2340';
                  }

                  return (
                    <g
                      key={`node-${node.id}`}
                      role="button"
                      tabIndex={0}
                      aria-label={`Graph node ${node.label}`}
                      onClick={(e) => handleNodeClick(node.id, e)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleNodeClick(node.id, e as unknown as React.MouseEvent);
                        }
                      }}
                      className="cursor-pointer focus:outline-none"
                    >
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="22"
                        fill={fillColor}
                        stroke={strokeColor}
                        strokeWidth={strokeWidth}
                        className="transition-colors duration-300"
                      />
                      <text
                        x={node.x}
                        y={node.y + 4.5}
                        textAnchor="middle"
                        fill={textColor}
                        className="text-xs font-bold font-mono select-none"
                      >
                        {node.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Collapsible History Below Canvas */}
          <CollapsibleHistory logs={logs} title="Action History" />
        </div>
      </div>

      {/* Educational info */}
      <EducationalPanel algorithmId="graph" />
    </div>
  );
};
