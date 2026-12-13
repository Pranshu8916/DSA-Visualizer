import React, { useState } from 'react';
import { EducationalPanel } from '../components/EducationalPanel';
import { CollapsibleHistory } from '../components/CollapsibleHistory';
import { ArrowRightLeft, Plus, Trash2, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const QueueVisualizer: React.FC = () => {
  const [queue, setQueue] = useState<string[]>(['10', '20', '30', '40']);
  const [inputValue, setInputValue] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');
  const [logs, setLogs] = useState<string[]>(['Queue initialized with: [10, 20, 30, 40]']);

  const handleEnqueue = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    if (queue.length >= 8) {
      setFeedback('Queue Full! Maximum capacity is 8 items.');
      return;
    }
    setFeedback('');
    setQueue((prev) => [...prev, trimmed]);
    setLogs((prev) => [`Enqueued '${trimmed}' at the rear`, ...prev]);
    setInputValue('');
  };

  const handleDequeue = () => {
    if (queue.length === 0) {
      setFeedback('Queue Underflow! The queue is empty.');
      setLogs((prev) => ['Queue Underflow! Cannot dequeue from empty queue', ...prev]);
      return;
    }
    setFeedback('');
    const dequeuedVal = queue[0];
    setQueue((prev) => prev.slice(1));
    setLogs((prev) => [`Dequeued '${dequeuedVal}' from the front`, ...prev]);
  };

  const handleReset = () => {
    setFeedback('');
    setQueue([]);
    setLogs(['Queue cleared']);
  };

  return (
    <div className="space-y-3 max-w-7xl mx-auto">
      {/* Compact One-Line Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <ArrowRightLeft className="w-5 h-5 text-[#3B78C8]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#1A2340]">Queue Visualizer (FIFO)</h2>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          Size: <span className="font-mono font-bold text-[#3B78C8]">{queue.length} / 8</span>
        </span>
      </div>

      {/* Main Shared Layout: 300px Left Controls | Centre Canvas + Collapsible History */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
        {/* Left Controls (300px on desktop, below canvas on mobile) */}
        <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-4 order-2 lg:order-1">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleEnqueue();
            }}
            className="space-y-2"
          >
            <label
              htmlFor="queue-enqueue-input"
              className="block text-[11px] uppercase font-bold text-slate-600"
            >
              Value to Enqueue
            </label>
            <div className="flex gap-2">
              <input
                id="queue-enqueue-input"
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
                Enqueue
              </button>
            </div>
          </form>

          <button
            type="button"
            onClick={handleDequeue}
            className="w-full bg-white border border-rose-500 hover:bg-rose-50 text-rose-600 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Dequeue Front
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="w-full bg-white border border-slate-300 hover:bg-slate-50 py-2 rounded-xl text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Clear Queue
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
            <div className="flex flex-wrap items-center gap-4 pb-2.5 border-b border-slate-100 text-xs font-medium">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[#3B78C8]"></span>
                <span className="text-slate-600">Queue Node</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-600"></span>
                <span className="text-slate-600">Front (Dequeue)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-500"></span>
                <span className="text-slate-600">Rear (Enqueue)</span>
              </div>
            </div>

            {/* Centred Queue Conveyor Track */}
            <div className="flex-1 flex items-center justify-center py-4">
              <div className="w-full overflow-x-auto pb-2">
                <div className="min-w-full w-max flex items-center justify-center px-6 py-4 gap-3 bg-slate-50/60 border border-slate-200 rounded-2xl min-h-[190px] relative">
                  <AnimatePresence initial={false}>
                    {queue.map((item, idx) => {
                      const isFront = idx === 0;
                      const isRear = idx === queue.length - 1;

                      return (
                        <motion.div
                          key={`${idx}-${item}`}
                          layout
                          initial={{ x: 120, opacity: 0 }}
                          animate={{ x: 0, opacity: 1 }}
                          exit={{ x: -120, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                          className="flex flex-col items-center shrink-0 gap-1.5"
                        >
                          <div className="h-9 flex flex-col items-center justify-end">
                            {isFront && (
                              <>
                                <span className="text-[10px] bg-emerald-600 text-white font-extrabold px-2 py-0.5 rounded shadow whitespace-nowrap">
                                  FRONT
                                </span>
                                <span className="text-emerald-600 font-bold leading-none text-xs">↓</span>
                              </>
                            )}
                          </div>

                          <div className="w-16 h-16 rounded-xl border-2 border-[#2C63AC] bg-[#3B78C8] text-white flex flex-col items-center justify-center font-bold font-mono text-sm shadow-md">
                            <span>{item}</span>
                            <span className="text-[9px] text-white/80 font-semibold mt-0.5">
                              [{idx}]
                            </span>
                          </div>

                          <div className="h-9 flex flex-col items-center justify-start">
                            {isRear && (
                              <>
                                <span className="text-amber-600 font-bold leading-none text-xs">↑</span>
                                <span className="text-[10px] bg-amber-500 text-white font-extrabold px-2 py-0.5 rounded shadow whitespace-nowrap">
                                  REAR
                                </span>
                              </>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>

                  {queue.length === 0 && (
                    <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider py-8">
                      Empty Queue (No elements)
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          <CollapsibleHistory logs={logs} title="Action History" />
        </div>
      </div>

      {/* Educational info */}
      <EducationalPanel algorithmId="queue" />
    </div>
  );
};
