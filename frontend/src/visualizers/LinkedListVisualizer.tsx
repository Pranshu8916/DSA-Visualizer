import React, { useState } from 'react';
import { EducationalPanel } from '../components/EducationalPanel';
import { CollapsibleHistory } from '../components/CollapsibleHistory';
import { GitCommit, RefreshCw, ArrowRight, Plus, Trash2, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NodeItem {
  id: string;
  value: string;
}

export const LinkedListVisualizer: React.FC = () => {
  const [list, setList] = useState<NodeItem[]>([
    { id: '1', value: '12' },
    { id: '2', value: '99' },
    { id: '3', value: '37' },
  ]);

  const [inputValue, setInputValue] = useState<string>('');
  const [indexValue, setIndexValue] = useState<string>('0');
  const [searchVal, setSearchVal] = useState<string>('');
  const [feedback, setFeedback] = useState<string>('');

  const [inspectingIdx, setInspectingIdx] = useState<number | null>(null);
  const [foundIdx, setFoundIdx] = useState<number | null>(null);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  const [logs, setLogs] = useState<string[]>(['Linked List initialized with: [12 -> 99 -> 37]']);

  const insertNode = (position: 'head' | 'tail' | 'index') => {
    if (!inputValue.trim()) {
      setFeedback('Enter a node value to insert.');
      return;
    }

    if (list.length >= 8) {
      setFeedback('Maximum capacity is 8 nodes for clear rendering.');
      return;
    }

    const newNode: NodeItem = {
      id: Math.random().toString(36).slice(2, 11),
      value: inputValue.trim(),
    };

    setFeedback('');
    setInspectingIdx(null);
    setFoundIdx(null);

    const updatedList = [...list];
    let logMsg = '';

    if (position === 'head') {
      updatedList.unshift(newNode);
      logMsg = `Inserted '${newNode.value}' at Head`;
    } else if (position === 'tail') {
      updatedList.push(newNode);
      logMsg = `Inserted '${newNode.value}' at Tail`;
    } else {
      const idx = parseInt(indexValue, 10);
      if (isNaN(idx) || idx < 0 || idx > list.length) {
        setFeedback(`Invalid insert index. Enter 0 to ${list.length}.`);
        return;
      }
      updatedList.splice(idx, 0, newNode);
      logMsg = `Inserted '${newNode.value}' at Index ${idx}`;
    }

    setList(updatedList);
    setLogs((prev) => [logMsg, ...prev]);
    setInputValue('');
  };

  const deleteNode = (position: 'head' | 'tail' | 'index') => {
    if (list.length === 0) {
      setFeedback('List is empty! Nothing to delete.');
      return;
    }

    setFeedback('');
    setInspectingIdx(null);
    setFoundIdx(null);

    const updatedList = [...list];
    let logMsg = '';

    if (position === 'head') {
      const deletedVal = list[0].value;
      updatedList.shift();
      logMsg = `Deleted head node '${deletedVal}'`;
    } else if (position === 'tail') {
      const deletedVal = list[list.length - 1].value;
      updatedList.pop();
      logMsg = `Deleted tail node '${deletedVal}'`;
    } else {
      const idx = parseInt(indexValue, 10);
      if (isNaN(idx) || idx < 0 || idx >= list.length) {
        setFeedback(`Invalid delete index. Enter 0 to ${list.length - 1}.`);
        return;
      }
      const deletedVal = list[idx].value;
      updatedList.splice(idx, 1);
      logMsg = `Deleted node at index ${idx} ('${deletedVal}')`;
    }

    setList(updatedList);
    setLogs((prev) => [logMsg, ...prev]);
  };

  const searchNode = async () => {
    if (!searchVal.trim()) return;
    if (list.length === 0) {
      setFeedback('List is empty!');
      return;
    }

    setFeedback('');
    setIsSearching(true);
    setInspectingIdx(null);
    setFoundIdx(null);
    setLogs((prev) => [`Searching for '${searchVal.trim()}'...`, ...prev]);

    const targetVal = searchVal.trim();
    let found = false;

    for (let i = 0; i < list.length; i++) {
      setInspectingIdx(i);
      await new Promise((resolve) => setTimeout(resolve, 600));

      if (list[i].value === targetVal) {
        setFoundIdx(i);
        found = true;
        setLogs((prev) => [`Found '${targetVal}' at Index ${i}!`, ...prev]);
        break;
      }
    }

    if (!found) {
      setFeedback(`Value '${targetVal}' not found in the list.`);
      setLogs((prev) => [`Value '${targetVal}' not found in the list`, ...prev]);
    }

    setIsSearching(false);

    setTimeout(() => {
      setInspectingIdx(null);
      setFoundIdx(null);
    }, 2000);
  };

  const reverseList = () => {
    if (list.length <= 1) return;

    setFeedback('');
    setInspectingIdx(null);
    setFoundIdx(null);

    const reversed = [...list].reverse();
    setList(reversed);
    setLogs((prev) => ['Reversed the Linked List in-place', ...prev]);
  };

  return (
    <div className="space-y-3 max-w-7xl mx-auto">
      {/* Compact One-Line Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <GitCommit className="w-5 h-5 text-[#3B78C8]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#1A2340]">Linked List Visualizer</h2>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          Nodes: <span className="font-mono font-bold text-[#3B78C8]">{list.length} / 8</span>
        </span>
      </div>

      {/* Main Shared Layout: 300px Left Controls | Centre Canvas + Collapsible History */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
        {/* Left Controls (300px on desktop, below canvas on mobile) */}
        <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-3.5 order-2 lg:order-1">
          {/* Labeled Value & Index Inputs */}
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <label
                htmlFor="ll-value-input"
                className="block text-[11px] uppercase font-bold text-slate-600"
              >
                Node Value
              </label>
              <input
                id="ll-value-input"
                type="text"
                placeholder="e.g. 42"
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (feedback) setFeedback('');
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-2.5 py-2 outline-none focus:border-[#3B78C8]"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="ll-index-input"
                className="block text-[11px] uppercase font-bold text-slate-600"
              >
                Index (0–{list.length})
              </label>
              <input
                id="ll-index-input"
                type="number"
                min={0}
                max={list.length}
                placeholder="0"
                value={indexValue}
                onChange={(e) => {
                  setIndexValue(e.target.value);
                  if (feedback) setFeedback('');
                }}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-2.5 py-2 outline-none focus:border-[#3B78C8]"
              />
            </div>
          </div>

          {/* Insert Actions (Blue main action) */}
          <div className="space-y-1.5">
            <span className="block text-[11px] uppercase font-bold text-slate-600">Insert</span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => insertNode('head')}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] text-white text-[11px] py-2 rounded-xl font-bold flex items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <Plus className="w-3 h-3" aria-hidden="true" /> Head
              </button>
              <button
                type="button"
                onClick={() => insertNode('tail')}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] text-white text-[11px] py-2 rounded-xl font-bold flex items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <Plus className="w-3 h-3" aria-hidden="true" /> Tail
              </button>
              <button
                type="button"
                onClick={() => insertNode('index')}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] text-white text-[11px] py-2 rounded-xl font-bold flex items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <Plus className="w-3 h-3" aria-hidden="true" /> Index
              </button>
            </div>
          </div>

          {/* Delete Actions (Red outline) */}
          <div className="space-y-1.5">
            <span className="block text-[11px] uppercase font-bold text-slate-600">Delete</span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => deleteNode('head')}
                className="bg-white border border-rose-500 hover:bg-rose-50 text-rose-600 text-[11px] py-1.5 rounded-xl font-bold flex items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" /> Head
              </button>
              <button
                type="button"
                onClick={() => deleteNode('tail')}
                className="bg-white border border-rose-500 hover:bg-rose-50 text-rose-600 text-[11px] py-1.5 rounded-xl font-bold flex items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" /> Tail
              </button>
              <button
                type="button"
                onClick={() => deleteNode('index')}
                className="bg-white border border-rose-500 hover:bg-rose-50 text-rose-600 text-[11px] py-1.5 rounded-xl font-bold flex items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <Trash2 className="w-3 h-3" aria-hidden="true" /> Index
              </button>
            </div>
          </div>

          {/* Search Input (Labeled) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              searchNode();
            }}
            className="space-y-1.5"
          >
            <label
              htmlFor="ll-search-input"
              className="block text-[11px] uppercase font-bold text-slate-600"
            >
              Search Node Value
            </label>
            <div className="flex gap-2">
              <input
                id="ll-search-input"
                type="text"
                placeholder="Target value"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                className="flex-1 min-w-0 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 outline-none focus:border-[#3B78C8]"
              />
              <button
                type="submit"
                disabled={isSearching}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-50 text-white px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1 shrink-0 transition cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                Find
              </button>
            </div>
          </form>

          {/* Secondary Action (Grey outline) */}
          <button
            type="button"
            onClick={reverseList}
            className="w-full flex items-center justify-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 py-2 rounded-xl text-slate-700 font-semibold text-xs transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Reverse List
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
                <span className="w-3 h-3 rounded bg-white border-2 border-[#3B78C8]"></span>
                <span className="text-slate-600">Node</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-500"></span>
                <span className="text-slate-600">Inspecting</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-500"></span>
                <span className="text-slate-600">Match Found</span>
              </div>
            </div>

            {/* Centred Linked List Canvas */}
            <div className="flex-1 flex items-center justify-center overflow-x-auto py-4">
              <div className="flex items-center justify-center gap-1.5 min-w-max px-4">
                <AnimatePresence initial={false}>
                  {list.map((node, idx) => {
                    const isInspecting = inspectingIdx === idx;
                    const isFound = foundIdx === idx;
                    const isHead = idx === 0;
                    const isTail = idx === list.length - 1;

                    let nodeColor = 'bg-white border-[#3B78C8] text-[#1A2340]';
                    if (isFound) {
                      nodeColor = 'bg-emerald-500 border-emerald-600 text-white scale-105 shadow-lg';
                    } else if (isInspecting) {
                      nodeColor = 'bg-amber-500 border-amber-600 text-white scale-105 shadow-lg';
                    }

                    return (
                      <React.Fragment key={node.id}>
                        <motion.div
                          layout
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.6, opacity: 0 }}
                          transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                          className="relative flex flex-col items-center"
                        >
                          <div className="h-5 flex items-center justify-center">
                            {isHead && (
                              <span className="text-[9px] font-black uppercase text-[#3B78C8] tracking-wider">
                                HEAD
                              </span>
                            )}
                            {!isHead && isTail && (
                              <span className="text-[9px] font-black uppercase text-slate-500 tracking-wider">
                                TAIL
                              </span>
                            )}
                          </div>

                          <div
                            className={`w-16 h-16 rounded-xl border-2 flex flex-col items-center justify-center font-bold font-mono transition-all duration-300 ${nodeColor}`}
                          >
                            <span className="text-sm">{node.value}</span>
                            <div
                              className={`w-full border-t text-[8px] font-bold flex justify-center py-0.5 uppercase tracking-wide ${
                                isFound || isInspecting
                                  ? 'border-white/30 text-white/80'
                                  : 'border-[#9BC8FF]/60 text-slate-400'
                              }`}
                            >
                              next
                            </div>
                          </div>

                          <span className="text-[10px] text-slate-400 font-bold font-mono mt-1">
                            [{idx}]
                          </span>
                        </motion.div>

                        {!isTail && (
                          <div className="flex items-center text-[#3B78C8] px-1">
                            <ArrowRight className="w-5 h-5" aria-hidden="true" />
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}
                </AnimatePresence>

                {list.length > 0 ? (
                  <div className="flex items-center text-slate-400 px-1 gap-1">
                    <ArrowRight className="w-5 h-5 text-[#3B78C8]" aria-hidden="true" />
                    <div className="w-12 h-12 rounded-full border-2 border-slate-300 flex items-center justify-center text-[10px] font-extrabold text-slate-500 bg-slate-50">
                      NULL
                    </div>
                  </div>
                ) : (
                  <div className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    List is Empty (No Head)
                  </div>
                )}
              </div>
            </div>
          </div>

          <CollapsibleHistory logs={logs} title="Action History" />
        </div>
      </div>

      {/* Educational details */}
      <EducationalPanel algorithmId="linked-list" />
    </div>
  );
};
