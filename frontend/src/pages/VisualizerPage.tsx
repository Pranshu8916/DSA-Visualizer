import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SortingVisualizer } from '../visualizers/SortingVisualizer';
import { SearchingVisualizer } from '../visualizers/SearchingVisualizer';
import { StackVisualizer } from '../visualizers/StackVisualizer';
import { QueueVisualizer } from '../visualizers/QueueVisualizer';
import { LinkedListVisualizer } from '../visualizers/LinkedListVisualizer';
import { TreeVisualizer } from '../visualizers/TreeVisualizer';
import { GraphVisualizer } from '../visualizers/GraphVisualizer';
import { RecursionVisualizer } from '../visualizers/RecursionVisualizer';
import { BarChart2, Search, Layers, Network, Workflow, Code, Cpu } from 'lucide-react';

export const VisualizerPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'sorting';
  const [activeTab, setActiveTab] = useState<string>(initialTab);

  useEffect(() => {
    const tabFromUrl = searchParams.get('tab');
    if (tabFromUrl) {
      setActiveTab(tabFromUrl);
    }
  }, [searchParams]);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
  };

  const tabs = [
    { id: 'sorting', label: 'Sorting', icon: BarChart2 },
    { id: 'searching', label: 'Searching', icon: Search },
    { id: 'stack', label: 'Stack', icon: Layers },
    { id: 'queue', label: 'Queue', icon: Layers },
    { id: 'linkedlist', label: 'Linked List', icon: Network },
    { id: 'tree', label: 'Trees & BST', icon: Network },
    { id: 'graph', label: 'Graphs', icon: Workflow },
    { id: 'recursion', label: 'Recursion', icon: Cpu },
  ];

  return (
    <div className="pt-3 pb-10 min-h-[calc(100vh-4rem)] bg-[#F8FBFF] text-[#1A2340]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-3">
        {/* Compact Top Header & Visualizer Category Switcher */}
        <div className="bg-white border border-[#9BC8FF] rounded-2xl px-4 py-2.5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 shrink-0">
            <Code className="w-5 h-5 text-[#3B78C8]" aria-hidden="true" />
            <h1 className="text-lg sm:text-xl font-extrabold text-[#1A2340]">
              Algorithm <span className="text-[#3B78C8]">Visualizer</span>
            </h1>
          </div>

          {/* Navigation Pill Tabs */}
          <div
            role="tablist"
            aria-label="Visualizer categories"
            className="flex flex-wrap items-center gap-1.5 bg-[#D9ECFF]/50 p-1 rounded-xl border border-[#9BC8FF]/60"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleTabChange(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8] ${
                    isActive
                      ? 'bg-[#3B78C8] text-white shadow-sm shadow-[#3B78C8]/25'
                      : 'text-[#1A2340] hover:text-[#3B78C8] hover:bg-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Visualizer Workspace Canvas */}
        <div className="transition-all duration-300">
          {activeTab === 'sorting' && <SortingVisualizer />}
          {activeTab === 'searching' && <SearchingVisualizer />}
          {activeTab === 'stack' && <StackVisualizer />}
          {activeTab === 'queue' && <QueueVisualizer />}
          {activeTab === 'linkedlist' && <LinkedListVisualizer />}
          {activeTab === 'tree' && <TreeVisualizer />}
          {activeTab === 'graph' && <GraphVisualizer />}
          {activeTab === 'recursion' && <RecursionVisualizer />}
        </div>
      </div>
    </div>
  );
};
