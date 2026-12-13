import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Terminal } from 'lucide-react';

interface CollapsibleHistoryProps {
  logs: string[];
  title?: string;
  defaultOpen?: boolean;
}

export const CollapsibleHistory: React.FC<CollapsibleHistoryProps> = ({
  logs,
  title = 'Action History',
  defaultOpen = false,
}) => {
  const [isOpen, setIsOpen] = useState<boolean>(defaultOpen);
  const latestLog = logs[0] || 'No actions recorded yet.';

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8FBFF] transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B78C8]"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Terminal className="w-4 h-4 text-[#3B78C8] shrink-0" aria-hidden="true" />
          <span className="text-xs font-bold text-[#1A2340] shrink-0">{title}</span>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#D9ECFF] text-[#3B78C8] shrink-0">
            {logs.length}
          </span>
          {!isOpen && (
            <span className="text-[11px] font-mono text-slate-500 truncate hidden sm:inline">
              — {latestLog}
            </span>
          )}
        </div>

        <span className="text-slate-500 shrink-0 flex items-center gap-1 text-[11px] font-semibold">
          <span>{isOpen ? 'Hide' : 'Show'}</span>
          {isOpen ? (
            <ChevronUp className="w-4 h-4 text-[#3B78C8]" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" aria-hidden="true" />
          )}
        </span>
      </button>

      {isOpen && (
        <div className="border-t border-slate-100 bg-slate-50 p-3 max-h-32 overflow-y-auto space-y-1 text-xs font-mono">
          {logs.map((log, index) => (
            <div key={index} className="text-slate-600 break-words">
              &gt; {log}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
