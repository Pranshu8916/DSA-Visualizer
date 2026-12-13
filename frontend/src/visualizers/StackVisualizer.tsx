import React, { useState } from 'react';
import { EducationalPanel } from '../components/EducationalPanel';
import { CollapsibleHistory } from '../components/CollapsibleHistory';
import { Layers, Plus, Trash2, Eye, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const StackVisualizer: React.FC = () => {
  const [stack, setStack] = useState<string[]>(['10', '20', '30']);
  const [inputValue, setInputValue] = useState<string>('');
  const [peekedIdx, setPeekedIdx] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string>('');
  const [logs, setLogs] = useState<string[]>(['Stack initialized with: [10, 20, 30]']);

  const handlePush = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    if (stack.length >= 8) {
      setFeedback('Stack Overflow! Maximum capacity is 8 items.');
      return;
    }
    setFeedback('');
    setPeekedIdx(null);
    setStack((prev) => [...prev, trimmed]);
    setLogs((prev) => [`Pushed '${trimmed}' onto the stack`, ...prev]);
    setInputValue('');
  };

  const handlePop = () => {
    if (stack.length === 0) {
      setFeedback('Stack Underflow! The stack is empty.');
      setLogs((prev) => ['Stack Underflow! Cannot pop from empty stack', ...prev]);
      return;
    }
    setFeedback('');
    setPeekedIdx(null);
    const poppedVal = stack[stack.length - 1];
    setStack((prev) => prev.slice(0, -1));
    setLogs((prev) => [`Popped '${poppedVal}' off the stack`, ...prev]);
  };

  const handlePeek = () => {
    if (stack.length === 0) {
      setFeedback('Stack is empty! Nothing to peek.');
      setLogs((prev) => ['Peek failed: Stack is empty', ...prev]);
      return;
    }
    setFeedback('');
    const topIdx = stack.length - 1;
    setPeekedIdx(topIdx);
    setLogs((prev) => [`Peeked at top element: '${stack[topIdx]}'`, ...prev]);

    setTimeout(() => {
      setPeekedIdx(null);
    }, 1500);
  };

  const handleReset = () => {
    setFeedback('');
    setStack([]);
    setPeekedIdx(null);
    setLogs(['Stack cleared']);
  };

  return (
    <div className="space-y-3 max-w-7xl mx-auto">
      {/* Compact One-Line Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#3B78C8]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#1A2340]">Stack Visualizer (LIFO)</h2>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          Size: <span className="font-mono font-bold text-[#3B78C8]">{stack.length} / 8</span>
        </span>
      </div>

      {/* Main Shared Layout: 300px Left Controls | Centre Canvas + Collapsible History */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
        {/* Left Controls (300px on desktop, below canvas on mobile) */}
        <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-4 order-2 lg:order-1">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handlePush();
            }}
            className="space-y-2"
          >
            <label
              htmlFor="stack-push-input"
              className="block text-[11px] uppercase font-bold text-slate-600"
            >
              Value to Push
            </label>
            <div className="flex gap-2">
              <input
                id="stack-push-input"
                type="text"
                maxLength={10}
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (feedback) setFeedback('');
                }}
                placeholder="Enter value"
                className="flex-1 min-w-0 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 outline-none focus:border-[#3B78C8]"
              />
              <button
                type="submit"
                className="bg-[#3B78C8] hover:bg-[#2C63AC] text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Push
              </button>
            </div>
          </form>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handlePop}
              className="bg-white border border-rose-500 hover:bg-rose-50 text-rose-600 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              Pop
            </button>
            <button
              type="button"
              onClick={handlePeek}
              className="bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#3B78C8]" aria-hidden="true" />
              Peek Top
            </button>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="w-full bg-white border border-slate-300 hover:bg-slate-50 py-2 rounded-xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Clear Stack
          </button>

          {feedback && (
            <p role="alert" className="text-[11px] font-semibold text-rose-600">
              {feedback}
            </p>
          )}
        </div>

        {/* Centre Canvas + Collapsible History (First on Mobile) */}
        <div className="space-y-3 order-1 lg:order-2 min-w-0">
          <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex flex-col justify-between min-h-[385px]">
            {/* Colour Legend */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 text-xs font-medium">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-[#3B78C8]"></span>
                  <span className="text-slate-600">Stack Element</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-amber-500"></span>
                  <span className="text-slate-600">Peeked Top</span>
                </div>
              </div>

              {stack.length > 0 && (
                <div className="flex items-center gap-1.5 bg-[#D9ECFF]/70 text-[#3B78C8] text-xs font-bold px-3 py-1 rounded-full border border-[#9BC8FF]/60">
                  <span>Top Index:</span>
                  <span className="font-mono text-[#1A2340]">[{stack.length - 1}]</span>
                </div>
              )}
            </div>

            {/* Centred Stack Container (idx 0 at base, TOP at top) */}
            <div className="flex-1 flex items-center justify-center py-4">
              <div className="border-x-4 border-b-4 border-slate-300 w-52 h-72 rounded-b-2xl flex flex-col-reverse justify-start p-2.5 gap-1.5 relative overflow-y-auto bg-slate-50/40">
                <AnimatePresence initial={false}>
                  {stack.map((item, idx) => {
                    const isPeeked = peekedIdx === idx;
                    const isTop = idx === stack.length - 1;

                    let itemClass = 'bg-[#3B78C8] text-white shadow-md border-[#2C63AC]';
                    if (isPeeked) {
                      itemClass = 'bg-amber-500 text-white shadow-lg border-amber-600 scale-[1.03]';
                    }

                    return (
                      <motion.div
                        key={`${idx}-${item}`}
                        layout
                        initial={{ y: -40, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -40, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                        className={`h-7 shrink-0 rounded-xl border flex items-center justify-between px-4 font-bold font-mono text-xs sm:text-sm relative ${itemClass}`}
                      >
                        <span>{item}</span>
                        <span className="text-[10px] text-white/85 font-bold">
                          {isTop ? 'TOP' : `[${idx}]`}
                        </span>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                {stack.length === 0 && (
                  <div className="m-auto text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Empty Stack
                  </div>
                )}
              </div>
            </div>
          </div>

          <CollapsibleHistory logs={logs} title="Action History" />
        </div>
      </div>

      {/* Educational info */}
      <EducationalPanel algorithmId="stack" />
    </div>
  );
};
