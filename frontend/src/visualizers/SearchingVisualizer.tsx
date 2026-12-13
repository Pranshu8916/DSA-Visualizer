import React, { useState, useEffect, useRef } from 'react';
import { EducationalPanel } from '../components/EducationalPanel';
import { CollapsibleHistory } from '../components/CollapsibleHistory';
import { Play, Pause, RotateCcw, Plus, Search, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

type SearchAlgorithm = 'linear-search' | 'binary-search';

interface SearchStep {
  index: number;
  low?: number;
  mid?: number;
  high?: number;
  state: 'scanning' | 'match' | 'discarded' | 'inactive';
  discardedIndices?: number[];
  foundIndex: number;
}

export const SearchingVisualizer: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<SearchAlgorithm>('linear-search');
  const [array, setArray] = useState<number[]>([
    15, 23, 37, 42, 58, 65, 71, 89, 94, 102, 115, 128, 142, 150,
  ]);
  const [inputVal, setInputVal] = useState<string>('');
  const [target, setTarget] = useState<number>(71);
  const [targetInput, setTargetInput] = useState<string>('71');
  const [feedback, setFeedback] = useState<string>('');

  const [steps, setSteps] = useState<SearchStep[]>([]);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(600);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const generateRandomArray = (size = 14) => {
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);

    const newArray = Array.from({ length: size }, () => Math.floor(Math.random() * 140) + 10);
    newArray.sort((a, b) => a - b);
    setFeedback('');
    setArray(newArray);
    setSteps([]);
    setCurrentStepIdx(0);
    const randomTarget = newArray[Math.floor(Math.random() * newArray.length)];
    setTarget(randomTarget);
    setTargetInput(randomTarget.toString());
  };

  const handleCustomArray = () => {
    const parsed = inputVal
      .split(',')
      .map((num) => parseInt(num.trim(), 10))
      .filter((num) => !isNaN(num) && num > 0);

    if (parsed.length < 3 || parsed.length > 25) {
      setFeedback('Enter 3 to 25 comma-separated positive numbers.');
      return;
    }

    if (algorithm === 'binary-search') {
      parsed.sort((a, b) => a - b);
    }

    setFeedback('');
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);

    setArray(parsed);
    setSteps([]);
    setCurrentStepIdx(0);
    setInputVal('');
  };

  const handleTargetSubmit = () => {
    const num = parseInt(targetInput, 10);
    if (isNaN(num)) {
      setFeedback('Please enter a valid target number.');
      return;
    }
    setFeedback('');
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);
    setTarget(num);
    setCurrentStepIdx(0);
  };

  useEffect(() => {
    if (array.length === 0) return;

    const recordedSteps: SearchStep[] = [];
    if (algorithm === 'linear-search') {
      runLinearSearch(array, target, recordedSteps);
    } else {
      const sortedArray = [...array].sort((a, b) => a - b);
      if (JSON.stringify(sortedArray) !== JSON.stringify(array)) {
        setArray(sortedArray);
        return;
      }
      runBinarySearch(array, target, recordedSteps);
    }

    setSteps(recordedSteps);
    setCurrentStepIdx(0);
    setIsPlaying(false);
  }, [array, target, algorithm]);

  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentStepIdx((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            if (timerRef.current) clearInterval(timerRef.current);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, steps, speed]);

  const runLinearSearch = (arr: number[], searchVal: number, record: SearchStep[]) => {
    let found = -1;
    for (let i = 0; i < arr.length; i++) {
      if (arr[i] === searchVal) {
        found = i;
        record.push({
          index: i,
          state: 'match',
          foundIndex: found,
        });
        break;
      } else {
        record.push({
          index: i,
          state: 'scanning',
          foundIndex: -1,
        });
      }
    }
    if (found === -1) {
      record.push({
        index: -1,
        state: 'inactive',
        foundIndex: -2,
      });
    }
  };

  const runBinarySearch = (arr: number[], searchVal: number, record: SearchStep[]) => {
    let low = 0;
    let high = arr.length - 1;
    let found = -1;
    const discarded: number[] = [];

    while (low <= high) {
      const mid = Math.floor(low + (high - low) / 2);

      record.push({
        index: mid,
        low,
        mid,
        high,
        state: 'scanning',
        discardedIndices: [...discarded],
        foundIndex: -1,
      });

      if (arr[mid] === searchVal) {
        found = mid;
        record.push({
          index: mid,
          low,
          mid,
          high,
          state: 'match',
          discardedIndices: [...discarded],
          foundIndex: found,
        });
        break;
      } else if (arr[mid] < searchVal) {
        for (let i = low; i <= mid; i++) {
          discarded.push(i);
        }
        record.push({
          index: mid,
          low,
          mid,
          high,
          state: 'discarded',
          discardedIndices: [...discarded],
          foundIndex: -1,
        });
        low = mid + 1;
      } else {
        for (let i = mid; i <= high; i++) {
          discarded.push(i);
        }
        record.push({
          index: mid,
          low,
          mid,
          high,
          state: 'discarded',
          discardedIndices: [...discarded],
          foundIndex: -1,
        });
        high = mid - 1;
      }
    }

    if (found === -1) {
      record.push({
        index: -1,
        state: 'inactive',
        discardedIndices: [...discarded],
        foundIndex: -2,
      });
    }
  };

  const currentStep = steps[currentStepIdx] || {
    index: -1,
    state: 'inactive',
    discardedIndices: [],
    foundIndex: -1,
  };

  const stepLogs = steps.slice(0, currentStepIdx + 1).reverse().map((s, idx) => {
    const stepNo = currentStepIdx + 1 - idx;
    if (s.foundIndex >= 0) return `Step ${stepNo}: Match found for ${target} at index [${s.foundIndex}].`;
    if (s.foundIndex === -2) return `Step ${stepNo}: Search finished; ${target} not found.`;
    if (s.state === 'discarded') return `Step ${stepNo}: Discarded half around mid index [${s.mid}].`;
    return `Step ${stepNo}: Inspecting index [${s.index}] (${array[s.index]}).`;
  });

  return (
    <div className="space-y-3 max-w-7xl mx-auto">
      {/* Compact One-Line Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <Search className="w-5 h-5 text-[#3B78C8]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#1A2340]">Searching Visualizer</h2>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Search algorithms">
          {(['linear-search', 'binary-search'] as SearchAlgorithm[]).map((algo) => (
            <button
              key={algo}
              type="button"
              role="tab"
              aria-selected={algorithm === algo}
              onClick={() => {
                setAlgorithm(algo);
                if (algo === 'binary-search') {
                  const sorted = [...array].sort((a, b) => a - b);
                  setArray(sorted);
                }
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                algorithm === algo
                  ? 'bg-[#3B78C8] text-white shadow-sm font-bold'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200/70'
              }`}
            >
              {algo === 'linear-search' ? 'Linear Search' : 'Binary Search (Sorted)'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Shared Layout: 300px Left Controls | Centre Canvas + Collapsible History */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
        {/* Left Controls (300px on desktop, below canvas on mobile) */}
        <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-3.5 order-2 lg:order-1">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (!isPlaying && currentStepIdx >= steps.length - 1) setCurrentStepIdx(0);
                setIsPlaying(!isPlaying);
              }}
              className="flex-1 flex items-center justify-center gap-1.5 bg-[#3B78C8] hover:bg-[#2C63AC] text-white py-2 rounded-xl font-bold text-xs transition cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Start'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setCurrentStepIdx(0);
              }}
              aria-label="Reset playback"
              title="Reset"
              className="px-3 py-2 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl text-slate-700 font-semibold text-xs flex items-center gap-1 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold text-slate-600">
              <label htmlFor="search-speed">Step Delay</label>
              <span className="font-mono">{speed}ms</span>
            </div>
            <input
              id="search-speed"
              type="range"
              min={100}
              max={1500}
              step={50}
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#3B78C8]"
            />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleTargetSubmit();
            }}
            className="space-y-1.5"
          >
            <label
              htmlFor="search-target-input"
              className="block text-[11px] uppercase font-bold text-slate-600"
            >
              Target Number
            </label>
            <div className="flex gap-2">
              <input
                id="search-target-input"
                type="number"
                value={targetInput}
                onChange={(e) => {
                  setTargetInput(e.target.value);
                  if (feedback) setFeedback('');
                }}
                className="flex-1 min-w-0 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 outline-none focus:border-[#3B78C8]"
              />
              <button
                type="submit"
                className="bg-[#3B78C8] hover:bg-[#2C63AC] text-white px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition cursor-pointer"
              >
                Set
              </button>
            </div>
          </form>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleCustomArray();
            }}
            className="space-y-1.5"
          >
            <label
              htmlFor="search-custom-input"
              className="block text-[11px] uppercase font-bold text-slate-600"
            >
              Custom Array (3–25 numbers)
            </label>
            <div className="flex gap-2">
              <input
                id="search-custom-input"
                type="text"
                value={inputVal}
                onChange={(e) => {
                  setInputVal(e.target.value);
                  if (feedback) setFeedback('');
                }}
                placeholder="10, 25, 45, 60, 95"
                className="flex-1 min-w-0 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 outline-none focus:border-[#3B78C8]"
              />
              <button
                type="submit"
                aria-label="Apply custom array"
                className="bg-[#3B78C8] hover:bg-[#2C63AC] text-white p-2 rounded-xl shrink-0 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </form>

          <button
            type="button"
            onClick={() => generateRandomArray()}
            className="w-full flex items-center justify-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 py-2 rounded-xl text-slate-700 font-semibold text-xs transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#3B78C8]" aria-hidden="true" />
            <span>New Random Array</span>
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
            {/* Legend & Match Result Pill */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 text-xs">
              <div className="flex flex-wrap gap-3 font-medium">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-brand-100 border border-brand-300"></span>
                  <span className="text-slate-600">Normal</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-amber-500"></span>
                  <span className="text-slate-600">Inspecting / Mid</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-emerald-500"></span>
                  <span className="text-slate-600">Match Found</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded bg-slate-200 border border-slate-300"></span>
                  <span className="text-slate-600">Discarded Range</span>
                </div>
              </div>

              <div className="text-xs font-bold px-2.5 py-1 rounded-lg bg-[#F8FBFF] border border-[#9BC8FF]/50">
                {currentStep.foundIndex === -2 && (
                  <span className="text-rose-600">Target {target} not found</span>
                )}
                {currentStep.foundIndex >= 0 && (
                  <span className="text-emerald-600">
                    Found {target} at [{currentStep.foundIndex}]
                  </span>
                )}
                {currentStep.foundIndex === -1 && (
                  <span className="text-[#3B78C8]">
                    Target: {target} • Step {currentStepIdx + 1}/{steps.length || 1}
                  </span>
                )}
              </div>
            </div>

            {/* Centred Container with Tidy Left-Aligned Array Wrapping */}
            <div className="flex-1 flex items-center justify-center py-4">
              <div className="w-full max-w-2xl flex flex-wrap items-start justify-start gap-2.5 sm:gap-3">
                {array.map((val, idx) => {
                  const isDiscarded = currentStep.discardedIndices?.includes(idx);
                  const isMatch =
                    currentStep.foundIndex === idx ||
                    (currentStep.state === 'match' && currentStep.index === idx);
                  const isScanning = currentStep.index === idx;

                  let boxColor = 'bg-brand-50 border-brand-200 text-brand-700';

                  if (isDiscarded) {
                    boxColor = 'bg-slate-200/80 border-slate-300 text-slate-400 line-through';
                  } else if (isMatch) {
                    boxColor =
                      'bg-emerald-500 border-emerald-600 text-white scale-105 shadow-md';
                  } else if (isScanning) {
                    boxColor =
                      'bg-amber-500 border-amber-600 text-white scale-105 shadow-md';
                  }

                  const showLow = algorithm === 'binary-search' && currentStep.low === idx;
                  const showMid = algorithm === 'binary-search' && currentStep.mid === idx;
                  const showHigh = algorithm === 'binary-search' && currentStep.high === idx;

                  return (
                    <div
                      key={idx}
                      className="flex flex-col items-center select-none relative pb-9"
                    >
                      <motion.div
                        layout
                        className={`w-12 h-12 sm:w-13 sm:h-13 rounded-xl border-2 flex items-center justify-center font-bold font-mono text-sm transition-all duration-300 ${boxColor}`}
                      >
                        {val}
                      </motion.div>
                      <span className="text-[10px] text-slate-400 font-bold font-mono mt-1">
                        [{idx}]
                      </span>

                      <div className="absolute bottom-0 flex gap-0.5 items-center">
                        {showLow && (
                          <span className="bg-[#3B78C8] text-white text-[8px] font-extrabold px-1 py-0.5 rounded leading-none">
                            L
                          </span>
                        )}
                        {showMid && (
                          <span className="bg-amber-500 text-white text-[8px] font-extrabold px-1 py-0.5 rounded leading-none">
                            M
                          </span>
                        )}
                        {showHigh && (
                          <span className="bg-[#1A2340] text-white text-[8px] font-extrabold px-1 py-0.5 rounded leading-none">
                            H
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <CollapsibleHistory logs={stepLogs} title="Search Trace" />
        </div>
      </div>

      {/* Educational panel details */}
      <EducationalPanel algorithmId={algorithm} />
    </div>
  );
};
