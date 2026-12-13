import React, { useState, useRef } from 'react';
import { EducationalPanel } from '../components/EducationalPanel';
import { CollapsibleHistory } from '../components/CollapsibleHistory';
import { Play, RefreshCw, Cpu, ArrowDown, Network, Layers } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface StackFrame {
  id: string;
  funcName: string;
  paramText: string;
  status: 'calling' | 'evaluating' | 'returned';
  returnValue?: number | string;
  depth: number;
}

interface RecTreeNode {
  id: string;
  label: string;
  depth: number;
  status: 'calling' | 'evaluating' | 'returned';
  returnValue?: number | string;
  parentId: string | null;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
}

type AlgorithmType = 'fibonacci' | 'factorial' | 'hanoi' | 'power' | 'custom';

const CODE_TEMPLATES: Record<AlgorithmType, string> = {
  fibonacci: `// Fibonacci Recursion: fib(n) = fib(n-1) + fib(n-2)
async function solve(n, depth = 0, parentId = null, parentX = 340, parentY = 45) {
  return await traceCall("fib", [n], depth, parentId, parentX, parentY, async (id, x, y) => {
    if (n <= 1) return n;
    const left = await solve(n - 1, depth + 1, id, x, y);
    const right = await solve(n - 2, depth + 1, id, x, y);
    return left + right;
  });
}
await solve(n);`,

  factorial: `// Factorial Recursion: fact(n) = n * fact(n-1)
async function solve(n, depth = 0, parentId = null, parentX = 340, parentY = 45) {
  return await traceCall("fact", [n], depth, parentId, parentX, parentY, async (id, x, y) => {
    if (n <= 1) return 1;
    const sub = await solve(n - 1, depth + 1, id, x, y);
    return n * sub;
  });
}
await solve(n);`,

  hanoi: `// Tower of Hanoi: hanoi(n, from, to, aux)
async function solve(n, from = 'A', to = 'C', aux = 'B', depth = 0, parentId = null, parentX = 340, parentY = 45) {
  return await traceCall("hanoi", [n, from, to], depth, parentId, parentX, parentY, async (id, x, y) => {
    if (n === 1) return 1;
    const m1 = await solve(n - 1, from, aux, to, depth + 1, id, x, y);
    const m2 = await solve(n - 1, aux, to, from, depth + 1, id, x, y);
    return m1 + 1 + m2;
  });
}
await solve(n);`,

  power: `// Power Function: power(x, n) = x * power(x, n-1)
async function solve(x, n, depth = 0, parentId = null, parentX = 340, parentY = 45) {
  return await traceCall("power", [x, n], depth, parentId, parentX, parentY, async (id, x, y) => {
    if (n === 0) return 1;
    const sub = await solve(x, n - 1, depth + 1, id, x, y);
    return x * sub;
  });
}
await solve(2, n);`,

  custom: `// Custom Recursion: Edit and run any recursive logic!
async function customRec(n, depth = 0, parentId = null, parentX = 340, parentY = 45) {
  return await traceCall("myFunc", [n], depth, parentId, parentX, parentY, async (id, x, y) => {
    if (n <= 1) return 1;
    const left = await customRec(n - 1, depth + 1, id, x, y);
    const right = await customRec(n - 2, depth + 1, id, x, y);
    return left + right;
  });
}
await customRec(n);`,
};

export const RecursionVisualizer: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<AlgorithmType>('fibonacci');
  const [inputVal, setInputVal] = useState<number>(4);
  const [speed, setSpeed] = useState<number>(700);
  const [customCode, setCustomCode] = useState<string>(CODE_TEMPLATES.fibonacci);

  const [viewMode, setViewMode] = useState<'both' | 'tree' | 'stack'>('both');
  const [callStack, setCallStack] = useState<StackFrame[]>([]);
  const [treeNodes, setTreeNodes] = useState<RecTreeNode[]>([]);
  const [activeFrameId, setActiveFrameId] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [logs, setLogs] = useState<string[]>([
    'Recursion Visualizer ready. Choose a preset or edit code, then press Start.',
  ]);

  const cancelRef = useRef<boolean>(false);
  const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const handleAlgorithmChange = (newAlgo: AlgorithmType) => {
    setAlgorithm(newAlgo);
    setCustomCode(CODE_TEMPLATES[newAlgo]);
  };

  const runRecursionEngine = async (userCode: string, nVal: number) => {
    setIsAnimating(true);
    cancelRef.current = false;
    setCallStack([]);
    setTreeNodes([]);
    setLogs((prev) => [`Started recursion trace for n = ${nVal}...`, ...prev]);

    let frameIdCounter = 0;
    const childCounts: Record<string, number> = {};

    const traceCall = async (
      fnName: string,
      args: unknown[],
      depth: number,
      parentId: string | null,
      parentX: number,
      parentY: number,
      evalFn: (currentFrameId: string, currentX: number, currentY: number) => Promise<unknown>
    ): Promise<unknown> => {
      if (cancelRef.current) return 0;

      const frameId = `${fnName}-${frameIdCounter++}`;

      let childIdx = 0;
      if (parentId) {
        childCounts[parentId] = childCounts[parentId] || 0;
        childIdx = childCounts[parentId]++;
      }

      const spread = Math.max(26, 150 / Math.pow(1.7, depth - 1 || 1));
      const nodeX = depth === 0 ? 340 : childIdx === 0 ? parentX - spread : parentX + spread;
      const nodeY = 48 + depth * 56;
      const paramStr = args
        .map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a)))
        .join(', ');
      const label = `${fnName}(${paramStr})`;

      const newFrame: StackFrame = {
        id: frameId,
        funcName: fnName,
        paramText: paramStr,
        status: 'calling',
        depth,
      };

      const newTreeNode: RecTreeNode = {
        id: frameId,
        label: label.length > 14 ? `${label.slice(0, 12)}..` : label,
        depth,
        status: 'calling',
        parentId,
        x: nodeX,
        y: nodeY,
        parentX: parentId ? parentX : undefined,
        parentY: parentId ? parentY : undefined,
      };

      setCallStack((prev) => [newFrame, ...prev]);
      setTreeNodes((prev) => [...prev, newTreeNode]);
      setActiveFrameId(frameId);
      setLogs((prev) => [`-> Call: ${label} [depth ${depth}]`, ...prev]);

      await delay(speed);

      setCallStack((prev) =>
        prev.map((f) => (f.id === frameId ? { ...f, status: 'evaluating' } : f))
      );
      setTreeNodes((prev) =>
        prev.map((n) => (n.id === frameId ? { ...n, status: 'evaluating' } : n))
      );

      const result = await evalFn(frameId, nodeX, nodeY);
      if (cancelRef.current) return 0;

      const safeResult =
        typeof result === 'string' || typeof result === 'number' ? result : JSON.stringify(result);

      setCallStack((prev) =>
        prev.map((f) =>
          f.id === frameId ? { ...f, status: 'returned', returnValue: safeResult } : f
        )
      );
      setTreeNodes((prev) =>
        prev.map((n) =>
          n.id === frameId ? { ...n, status: 'returned', returnValue: safeResult } : n
        )
      );
      setLogs((prev) => [`<- Return: ${label} = ${safeResult}`, ...prev]);
      await delay(speed);

      setCallStack((prev) => prev.filter((f) => f.id !== frameId));
      return result;
    };

    try {
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      const runner = new AsyncFunction('traceCall', 'n', userCode);
      const finalResult = await runner(traceCall, nVal);
      if (!cancelRef.current) {
        setLogs((prev) => [
          `Complete! Final Result: ${JSON.stringify(finalResult ?? 'Done')}`,
          ...prev,
        ]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setLogs((prev) => [`Execution Error: ${msg}`, ...prev]);
    } finally {
      setIsAnimating(false);
      setActiveFrameId(null);
    }
  };

  const handleStart = () => {
    const cappedN = Math.min(6, Math.max(1, inputVal));
    runRecursionEngine(customCode, cappedN);
  };

  const handleReset = () => {
    cancelRef.current = true;
    setIsAnimating(false);
    setCallStack([]);
    setTreeNodes([]);
    setActiveFrameId(null);
    setLogs(['Visualizer reset. Select parameters or edit code to begin.']);
  };

  return (
    <div className="space-y-3 max-w-7xl mx-auto">
      {/* Compact One-Line Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-[#3B78C8]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#1A2340]">
            Recursion Tree &amp; Call Stack Visualizer
          </h2>
        </div>

        {/* View Switcher */}
        <div className="inline-flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold self-start sm:self-auto gap-1">
          <button
            type="button"
            onClick={() => setViewMode('both')}
            className={`px-3 py-1 rounded-lg transition cursor-pointer ${
              viewMode === 'both' ? 'bg-[#3B78C8] text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            Split View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('tree')}
            className={`px-3 py-1 rounded-lg transition cursor-pointer ${
              viewMode === 'tree' ? 'bg-[#3B78C8] text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            Tree Only
          </button>
          <button
            type="button"
            onClick={() => setViewMode('stack')}
            className={`px-3 py-1 rounded-lg transition cursor-pointer ${
              viewMode === 'stack' ? 'bg-[#3B78C8] text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            Stack Only
          </button>
        </div>
      </div>

      {/* Shared Layout: 300px Left Controls (with larger Code Editor) | Centre Tree+Stack Canvas + Collapsible History */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
        {/* Left Controls (300px on desktop, below canvas on mobile) */}
        <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-3 order-2 lg:order-1">
          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2 space-y-1">
              <label
                htmlFor="rec-preset"
                className="block text-[11px] uppercase font-bold text-slate-600"
              >
                Algorithm
              </label>
              <select
                id="rec-preset"
                value={algorithm}
                onChange={(e) => handleAlgorithmChange(e.target.value as AlgorithmType)}
                disabled={isAnimating}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-2.5 py-2 outline-none focus:border-[#3B78C8] font-medium"
              >
                <option value="fibonacci">Fibonacci</option>
                <option value="factorial">Factorial</option>
                <option value="hanoi">Tower of Hanoi</option>
                <option value="power">Power (x^n)</option>
                <option value="custom">Custom Code</option>
              </select>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="rec-input-n"
                className="block text-[11px] uppercase font-bold text-slate-600"
              >
                n (1–6)
              </label>
              <input
                id="rec-input-n"
                type="number"
                min={1}
                max={6}
                value={inputVal}
                onChange={(e) => setInputVal(Number(e.target.value))}
                disabled={isAnimating}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-2.5 py-2 outline-none font-mono focus:border-[#3B78C8]"
              />
            </div>
          </div>

          {/* Larger Code Editor */}
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor="rec-code-editor"
                className="text-[11px] uppercase font-bold text-slate-600"
              >
                Code Editor
              </label>
              <span className="text-[10px] text-[#3B78C8] font-semibold">Editable JS</span>
            </div>
            <textarea
              id="rec-code-editor"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
              disabled={isAnimating}
              rows={11}
              spellCheck={false}
              className="w-full bg-[#1A2340] text-slate-100 font-mono text-[11px] p-3 rounded-xl border border-slate-700 outline-none leading-relaxed resize-y min-h-[210px] focus:border-[#3B78C8]"
              placeholder="Write your recursive function code..."
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-bold text-slate-600">
              <label htmlFor="rec-speed">Step Delay</label>
              <span className="font-mono">{speed} ms</span>
            </div>
            <input
              id="rec-speed"
              type="range"
              min={200}
              max={1500}
              step={100}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#3B78C8]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={handleStart}
              disabled={isAnimating}
              className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-50 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" /> Start
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs py-2 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" /> Reset
            </button>
          </div>
        </div>

        {/* Centre Canvas (Tree + Call Stack Beside Each Other) + Collapsible History */}
        <div className="space-y-3 order-1 lg:order-2 min-w-0">
          <div
            className={`grid gap-3 ${
              viewMode === 'both'
                ? 'grid-cols-1 md:grid-cols-[minmax(0,1.45fr)_minmax(220px,1fr)]'
                : 'grid-cols-1'
            }`}
          >
            {/* RECURSION TREE CANVAS */}
            {(viewMode === 'tree' || viewMode === 'both') && (
              <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex flex-col justify-between min-h-[385px]">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <h3 className="font-bold text-[#1A2340] flex items-center gap-1.5 text-xs sm:text-sm">
                    <Network className="w-4 h-4 text-[#3B78C8]" aria-hidden="true" />
                    <span>Recursion Tree</span>
                  </h3>
                  <div className="flex flex-wrap gap-2.5 text-[11px] font-medium">
                    <span className="flex items-center gap-1 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block"></span>
                      Active
                    </span>
                    <span className="flex items-center gap-1 text-slate-600">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#3B78C8] inline-block"></span>
                      Returned
                    </span>
                  </div>
                </div>

                {/* Centred SVG Tree */}
                <div className="flex-1 flex justify-center items-center py-2">
                  <svg
                    viewBox="0 0 680 290"
                    className="w-full max-w-[680px] h-auto"
                    role="img"
                    aria-label="Recursion tree diagram"
                  >
                    {treeNodes.map((node) => {
                      if (node.parentX === undefined || node.parentY === undefined) return null;
                      const isReturned = node.status === 'returned';
                      return (
                        <line
                          key={`edge-${node.id}`}
                          x1={node.parentX}
                          y1={node.parentY}
                          x2={node.x}
                          y2={node.y}
                          stroke={isReturned ? '#3B78C8' : '#94a3b8'}
                          strokeWidth={isReturned ? 2.5 : 1.5}
                          className="transition-colors duration-300"
                        />
                      );
                    })}

                    {treeNodes.map((node) => {
                      const isActive = activeFrameId === node.id;
                      const isReturned = node.status === 'returned';

                      let fillColor = '#FFFFFF';
                      let strokeColor = '#3B78C8';
                      let textColor = '#1A2340';

                      if (isActive) {
                        fillColor = '#F97316';
                        strokeColor = '#EA580C';
                        textColor = '#FFFFFF';
                      } else if (isReturned) {
                        fillColor = '#3B78C8';
                        strokeColor = '#2C63AC';
                        textColor = '#FFFFFF';
                      }

                      return (
                        <g key={`tree-node-${node.id}`}>
                          <motion.circle
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            cx={node.x}
                            cy={node.y}
                            r="20"
                            fill={fillColor}
                            stroke={strokeColor}
                            strokeWidth="2"
                            className="transition-colors duration-300"
                          />
                          <text
                            x={node.x}
                            y={node.y + 3.5}
                            textAnchor="middle"
                            fill={textColor}
                            className="text-[9.5px] font-bold font-mono select-none"
                          >
                            {node.label}
                          </text>

                          {node.returnValue !== undefined && (
                            <g>
                              <rect
                                x={node.x - 19}
                                y={node.y - 36}
                                width="38"
                                height="14"
                                rx="4"
                                fill="#10b981"
                              />
                              <text
                                x={node.x}
                                y={node.y - 26}
                                textAnchor="middle"
                                className="text-[9px] font-bold font-mono fill-white"
                              >
                                ={String(node.returnValue)}
                              </text>
                            </g>
                          )}
                        </g>
                      );
                    })}

                    {treeNodes.length === 0 && (
                      <text
                        x="340"
                        y="145"
                        textAnchor="middle"
                        className="text-slate-400 text-xs font-semibold uppercase tracking-wider"
                      >
                        Press Start to generate recursion tree
                      </text>
                    )}
                  </svg>
                </div>
              </div>
            )}

            {/* CALL STACK BESIDE THE TREE */}
            {(viewMode === 'stack' || viewMode === 'both') && (
              <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex flex-col justify-between min-h-[385px]">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
                  <h3 className="font-bold text-[#1A2340] flex items-center gap-1.5 text-xs sm:text-sm">
                    <Layers className="w-4 h-4 text-[#3B78C8]" aria-hidden="true" />
                    <span>Call Stack</span>
                  </h3>
                  <span className="text-[11px] font-mono font-bold text-[#3B78C8] bg-[#D9ECFF]/70 px-2 py-0.5 rounded-full">
                    {callStack.length} active
                  </span>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center gap-2 py-3 overflow-y-auto max-h-[320px]">
                  {callStack.length === 0 ? (
                    <div className="text-center text-slate-400 text-xs">
                      <ArrowDown className="w-4 h-4 mx-auto mb-1 opacity-60" aria-hidden="true" />
                      Call stack empty
                    </div>
                  ) : (
                    <AnimatePresence>
                      {callStack.map((frame, index) => {
                        const isTop = frame.id === activeFrameId || index === 0;
                        let bgColor = 'bg-slate-50 border-slate-200 text-slate-700';
                        if (frame.status === 'returned') {
                          bgColor = 'bg-emerald-50 border-emerald-300 text-emerald-700';
                        } else if (isTop) {
                          bgColor = 'bg-orange-50 border-orange-300 text-orange-800';
                        }

                        return (
                          <motion.div
                            key={frame.id}
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.92 }}
                            className={`w-full border p-2 rounded-xl flex items-center justify-between gap-1 font-mono text-[11px] ${bgColor}`}
                          >
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="font-bold truncate">
                                {frame.funcName}({frame.paramText})
                              </span>
                              {isTop && (
                                <span className="text-[9px] px-1.5 py-0.5 bg-orange-500 text-white rounded font-sans uppercase shrink-0">
                                  Top
                                </span>
                              )}
                            </div>
                            {frame.returnValue !== undefined && (
                              <span className="bg-emerald-500 text-white px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0">
                                ={String(frame.returnValue)}
                              </span>
                            )}
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Collapsible Trace Below Canvas */}
          <CollapsibleHistory logs={logs} title="Execution Trace" />
        </div>
      </div>

      {/* Educational info */}
      <EducationalPanel algorithmId="recursion" />
    </div>
  );
};
