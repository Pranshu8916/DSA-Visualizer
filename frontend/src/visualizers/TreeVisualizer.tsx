import React, { useState } from 'react';
import { EducationalPanel } from '../components/EducationalPanel';
import { CollapsibleHistory } from '../components/CollapsibleHistory';
import { Network, Plus, Trash2, Search, Play } from 'lucide-react';
import { motion } from 'framer-motion';

interface TreeNode {
  key: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

interface RenderNode {
  key: number;
  x: number;
  y: number;
  parentId: number | null;
  parentX: number | null;
  parentY: number | null;
}

export const TreeVisualizer: React.FC = () => {
  // Tree state
  const [root, setRoot] = useState<TreeNode | null>({
    key: 50,
    left: {
      key: 30,
      left: { key: 20, left: null, right: null },
      right: { key: 40, left: null, right: null }
    },
    right: {
      key: 70,
      left: { key: 60, left: null, right: null },
      right: { key: 80, left: null, right: null }
    }
  });

  const [inputVal, setInputVal] = useState<string>('');
  
  // Animation highlights
  const [activeNodeKey, setActiveNodeKey] = useState<number | null>(null);
  const [traversedKeys, setTraversedKeys] = useState<number[]>([]);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<string>('');

  const [logs, setLogs] = useState<string[]>(['BST initialized with root key 50']);

  // Insert value into BST
  const insertKey = (key: number, node: TreeNode | null): TreeNode => {
    if (node === null) {
      return { key, left: null, right: null };
    }
    if (key < node.key) {
      node.left = insertKey(key, node.left);
    } else if (key > node.key) {
      node.right = insertKey(key, node.right);
    }
    return node;
  };

  const handleInsert = () => {
    const key = parseInt(inputVal, 10);
    if (isNaN(key) || key < 0 || key > 99) {
      setFeedback('Please enter a key between 0 and 99.');
      return;
    }

    if (findNode(root, key)) {
      setFeedback(`Key ${key} already exists in the BST.`);
      return;
    }

    setFeedback('');
    const newRoot = root ? JSON.parse(JSON.stringify(root)) : null;
    const updatedRoot = insertKey(key, newRoot);
    setRoot(updatedRoot);
    setLogs((prev) => [`Inserted key ${key} into BST`, ...prev]);
    setInputVal('');
  };

  // Helper to find node
  const findNode = (node: TreeNode | null, key: number): boolean => {
    if (!node) return false;
    if (node.key === key) return true;
    return key < node.key ? findNode(node.left, key) : findNode(node.right, key);
  };

  // Delete node from BST
  const findMin = (node: TreeNode): TreeNode => {
    let current = node;
    while (current.left !== null) {
      current = current.left;
    }
    return current;
  };

  const deleteKey = (key: number, node: TreeNode | null): TreeNode | null => {
    if (node === null) return null;

    if (key < node.key) {
      node.left = deleteKey(key, node.left);
    } else if (key > node.key) {
      node.right = deleteKey(key, node.right);
    } else {
      // Node with only one child or no child
      if (node.left === null) {
        return node.right;
      } else if (node.right === null) {
        return node.left;
      }

      // Node with two children: Get the inorder successor (smallest in the right subtree)
      const minNode = findMin(node.right);
      node.key = minNode.key;
      // Delete the inorder successor
      node.right = deleteKey(minNode.key, node.right);
    }
    return node;
  };

  const handleDelete = () => {
    const key = parseInt(inputVal, 10);
    if (isNaN(key)) {
      setFeedback('Enter a key to delete.');
      return;
    }

    if (!root || !findNode(root, key)) {
      setFeedback(`Key ${key} not found in tree.`);
      return;
    }

    setFeedback('');
    const newRoot = JSON.parse(JSON.stringify(root));
    const updatedRoot = deleteKey(key, newRoot);
    setRoot(updatedRoot);
    setLogs((prev) => [`Deleted key ${key} from BST`, ...prev]);
    setInputVal('');
  };

  // Search traversal path simulation
  const handleSearch = async () => {
    const key = parseInt(inputVal, 10);
    if (isNaN(key)) {
      setFeedback('Enter a key between 0 and 99 to search.');
      return;
    }

    setFeedback('');
    setIsAnimating(true);
    setTraversedKeys([]);
    setLogs((prev) => [`Searching for key ${key}...`, ...prev]);

    let current = root;
    const path: number[] = [];

    while (current !== null) {
      setActiveNodeKey(current.key);
      path.push(current.key);
      setTraversedKeys([...path]);
      
      await new Promise((resolve) => setTimeout(resolve, 600));

      if (current.key === key) {
        setLogs((prev) => [`Key ${key} found!`, ...prev]);
        break;
      }

      current = key < current.key ? current.left : current.right;
    }

    if (!current) {
      setLogs((prev) => [`Key ${key} not found in tree`, ...prev]);
    }

    setIsAnimating(false);
    setTimeout(() => setActiveNodeKey(null), 1500);
  };

  // Traversals: Inorder, Preorder, Postorder
  const getTraversalList = (type: 'inorder' | 'preorder' | 'postorder'): number[] => {
    const result: number[] = [];
    const traverse = (node: TreeNode | null) => {
      if (!node) return;
      if (type === 'preorder') result.push(node.key);
      traverse(node.left);
      if (type === 'inorder') result.push(node.key);
      traverse(node.right);
      if (type === 'postorder') result.push(node.key);
    };
    traverse(root);
    return result;
  };

  const runTraversal = async (type: 'inorder' | 'preorder' | 'postorder') => {
    if (!root) return;
    setIsAnimating(true);
    setTraversedKeys([]);
    
    const sequence = getTraversalList(type);
    setLogs((prev) => [`Running ${type.toUpperCase()} traversal...`, ...prev]);

    const activeList: number[] = [];
    for (const key of sequence) {
      setActiveNodeKey(key);
      activeList.push(key);
      setTraversedKeys([...activeList]);
      await new Promise((resolve) => setTimeout(resolve, 600));
    }

    setLogs((prev) => [`Finished traversal. Visited: [${sequence.join(', ')}]`, ...prev]);
    setIsAnimating(false);
    setTimeout(() => setActiveNodeKey(null), 1500);
  };

  // Morris Traversal (Inorder & Preorder using threaded binary tree)
  const runMorrisTraversal = async (mode: 'inorder' | 'preorder') => {
    if (!root) return;
    setIsAnimating(true);
    setTraversedKeys([]);
    setLogs((prev) => [`Starting Morris ${mode.toUpperCase()} Traversal (O(1) Space)...`, ...prev]);

    // We make a deep copy to simulate pointer manipulations safely
    const copyRoot = JSON.parse(JSON.stringify(root));
    let curr: TreeNode | null = copyRoot;
    const sequence: number[] = [];
    const activeList: number[] = [];

    while (curr !== null) {
      setActiveNodeKey(curr.key);
      await new Promise((resolve) => setTimeout(resolve, 650));

      if (curr.left === null) {
        // Visit curr node
        sequence.push(curr.key);
        activeList.push(curr.key);
        setTraversedKeys([...activeList]);
        setLogs((prev) => [`Visited node ${curr!.key} (No left subtree)`, ...prev]);
        await new Promise((resolve) => setTimeout(resolve, 600));
        curr = curr.right;
      } else {
        // Find predecessor
        let pred: TreeNode = curr.left;
        while (pred.right !== null && pred.right.key !== curr.key) {
          pred = pred.right;
        }

        if (pred.right === null) {
          // Create temporary thread link
          pred.right = { key: curr.key, left: null, right: null };
          setLogs((prev) => [`Thread created: node ${pred.key} -> node ${curr!.key}`, ...prev]);
          if (mode === 'preorder') {
            sequence.push(curr.key);
            activeList.push(curr.key);
            setTraversedKeys([...activeList]);
            setLogs((prev) => [`Visited node ${curr!.key} (Preorder early visit)`, ...prev]);
          }
          await new Promise((resolve) => setTimeout(resolve, 600));
          curr = curr.left;
        } else {
          // Thread already exists, restore link
          pred.right = null;
          setLogs((prev) => [`Thread removed: node ${pred.key} -x-> node ${curr!.key}`, ...prev]);
          if (mode === 'inorder') {
            sequence.push(curr.key);
            activeList.push(curr.key);
            setTraversedKeys([...activeList]);
            setLogs((prev) => [`Visited node ${curr!.key} (Inorder after left subtree)`, ...prev]);
          }
          await new Promise((resolve) => setTimeout(resolve, 600));
          curr = curr.right;
        }
      }
    }

    setLogs((prev) => [`Morris ${mode.toUpperCase()} complete! Sequence: [${sequence.join(', ')}]`, ...prev]);
    setIsAnimating(false);
    setTimeout(() => setActiveNodeKey(null), 1500);
  };

  // Level-Order Traversal (BFS)
  const runLevelOrder = async () => {
    if (!root) return;
    setIsAnimating(true);
    setTraversedKeys([]);
    setLogs((prev) => [`Running Level-Order (BFS) traversal...`, ...prev]);

    const queue: TreeNode[] = [root];
    const sequence: number[] = [];
    const activeList: number[] = [];

    while (queue.length > 0) {
      const current = queue.shift()!;
      sequence.push(current.key);
      setActiveNodeKey(current.key);
      activeList.push(current.key);
      setTraversedKeys([...activeList]);
      await new Promise((resolve) => setTimeout(resolve, 600));

      if (current.left) queue.push(current.left);
      if (current.right) queue.push(current.right);
    }

    setLogs((prev) => [`Finished Level-Order. Visited: [${sequence.join(', ')}]`, ...prev]);
    setIsAnimating(false);
    setTimeout(() => setActiveNodeKey(null), 1500);
  };

  // Find Min Key
  const runFindMin = async () => {
    if (!root) return;
    setIsAnimating(true);
    setTraversedKeys([]);
    setLogs((prev) => [`Finding minimum node key...`, ...prev]);

    let current: TreeNode | null = root;
    const path: number[] = [];

    while (current !== null) {
      setActiveNodeKey(current.key);
      path.push(current.key);
      setTraversedKeys([...path]);
      await new Promise((resolve) => setTimeout(resolve, 600));
      if (!current.left) break;
      current = current.left;
    }

    setLogs((prev) => [`Minimum node key is: ${current?.key}`, ...prev]);
    setIsAnimating(false);
    setTimeout(() => setActiveNodeKey(null), 1500);
  };

  // Find Max Key
  const runFindMax = async () => {
    if (!root) return;
    setIsAnimating(true);
    setTraversedKeys([]);
    setLogs((prev) => [`Finding maximum node key...`, ...prev]);

    let current: TreeNode | null = root;
    const path: number[] = [];

    while (current !== null) {
      setActiveNodeKey(current.key);
      path.push(current.key);
      setTraversedKeys([...path]);
      await new Promise((resolve) => setTimeout(resolve, 600));
      if (!current.right) break;
      current = current.right;
    }

    setLogs((prev) => [`Maximum node key is: ${current?.key}`, ...prev]);
    setIsAnimating(false);
    setTimeout(() => setActiveNodeKey(null), 1500);
  };

  // Convert recursive tree nodes to display nodes with coordinate positions
  const getRenderNodes = (): { nodes: RenderNode[]; edges: RenderNode[] } => {
    const list: RenderNode[] = [];
    
    const calculatePositions = (
      node: TreeNode | null,
      depth: number,
      leftBound: number,
      rightBound: number,
      parent: RenderNode | null
    ) => {
      if (!node) return;
      
      const x = (leftBound + rightBound) / 2;
      const y = 55 + depth * 64;

      const currentRenderNode: RenderNode = {
        key: node.key,
        x,
        y,
        parentId: parent ? parent.key : null,
        parentX: parent ? parent.x : null,
        parentY: parent ? parent.y : null
      };

      list.push(currentRenderNode);

      // Recursive call for left and right subtrees
      calculatePositions(node.left, depth + 1, leftBound, x, currentRenderNode);
      calculatePositions(node.right, depth + 1, x, rightBound, currentRenderNode);
    };

    calculatePositions(root, 0, 50, 650, null);
    
    return {
      nodes: list,
      edges: list.filter((n) => n.parentId !== null),
    };
  };

  const { nodes, edges } = getRenderNodes();

  return (
    <div className="space-y-3 max-w-7xl mx-auto">
      {/* Compact One-Line Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2">
          <Network className="w-5 h-5 text-[#3B78C8]" aria-hidden="true" />
          <h2 className="text-lg font-bold text-[#1A2340]">Binary Search Tree (BST)</h2>
        </div>
        <span className="text-xs font-semibold text-slate-500">
          Nodes: <span className="font-mono font-bold text-[#3B78C8]">{nodes.length}</span>
        </span>
      </div>

      {/* Main Shared Layout: 300px Left Controls | Centre Canvas + Collapsible History */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-4 items-start">
        {/* Left Controls (300px on desktop, below canvas on mobile) */}
        <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm space-y-3.5 order-2 lg:order-1">
          <div className="space-y-2">
            <label
              htmlFor="bst-key-input"
              className="block text-[11px] uppercase font-bold text-slate-600"
            >
              Node Key (0–99)
            </label>
            <input
              id="bst-key-input"
              type="number"
              min={0}
              max={99}
              placeholder="e.g. 45"
              value={inputVal}
              onChange={(e) => {
                setInputVal(e.target.value);
                if (feedback) setFeedback('');
              }}
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl px-3 py-2 outline-none focus:border-[#3B78C8]"
            />
            <div className="grid grid-cols-3 gap-1.5 pt-0.5">
              <button
                type="button"
                onClick={handleInsert}
                disabled={isAnimating}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-50 text-white text-[11px] py-2 rounded-xl font-bold flex items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" /> Insert
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isAnimating}
                className="bg-white border border-rose-500 hover:bg-rose-50 disabled:opacity-50 text-rose-600 text-[11px] py-2 rounded-xl font-bold flex items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" /> Delete
              </button>
              <button
                type="button"
                onClick={handleSearch}
                disabled={isAnimating}
                className="bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-[11px] py-2 rounded-xl font-semibold flex items-center justify-center gap-0.5 transition cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-[#3B78C8]" aria-hidden="true" /> Search
              </button>
            </div>
          </div>

          <hr className="border-slate-100" />

          <div className="space-y-2">
            <span className="block text-[11px] uppercase font-bold text-slate-600">
              Traversals & Utilities
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => runTraversal('inorder')}
                disabled={isAnimating || !root}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-50 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <Play className="w-3 h-3" aria-hidden="true" /> Inorder
              </button>
              <button
                type="button"
                onClick={() => runTraversal('preorder')}
                disabled={isAnimating || !root}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-50 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <Play className="w-3 h-3" aria-hidden="true" /> Preorder
              </button>
              <button
                type="button"
                onClick={() => runTraversal('postorder')}
                disabled={isAnimating || !root}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-50 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <Play className="w-3 h-3" aria-hidden="true" /> Postorder
              </button>
              <button
                type="button"
                onClick={runLevelOrder}
                disabled={isAnimating || !root}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-50 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <Play className="w-3 h-3" aria-hidden="true" /> Level Order
              </button>
              <button
                type="button"
                onClick={() => runMorrisTraversal('inorder')}
                disabled={isAnimating || !root}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-50 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <Play className="w-3 h-3" aria-hidden="true" /> Morris In
              </button>
              <button
                type="button"
                onClick={() => runMorrisTraversal('preorder')}
                disabled={isAnimating || !root}
                className="bg-[#3B78C8] hover:bg-[#2C63AC] disabled:opacity-50 text-white text-xs py-2 rounded-xl font-bold flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <Play className="w-3 h-3" aria-hidden="true" /> Morris Pre
              </button>
              <button
                type="button"
                onClick={runFindMin}
                disabled={isAnimating || !root}
                className="bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-xs py-2 rounded-xl font-semibold transition cursor-pointer"
              >
                Find Min Key
              </button>
              <button
                type="button"
                onClick={runFindMax}
                disabled={isAnimating || !root}
                className="bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-50 text-slate-700 text-xs py-2 rounded-xl font-semibold transition cursor-pointer"
              >
                Find Max Key
              </button>
            </div>
          </div>

          {feedback && (
            <p role="alert" className="text-[11px] font-semibold text-rose-600">
              {feedback}
            </p>
          )}
        </div>

        {/* Centre Canvas + Collapsible History (First on Mobile) */}
        <div className="space-y-3 order-1 lg:order-2 min-w-0">
          <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm flex flex-col justify-between min-h-[385px] select-none">
            {/* Colour Legend & Output */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 text-xs">
              <div className="flex flex-wrap items-center gap-3 font-medium">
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
                  <span className="text-slate-600">Active</span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 bg-[#F8FBFF] px-2.5 py-1 rounded-xl border border-[#9BC8FF]/50 overflow-x-auto max-w-full">
                <span className="text-slate-500 font-bold shrink-0">Output:</span>
                {traversedKeys.map((key, i) => (
                  <span
                    key={i}
                    className="px-1.5 py-0.5 bg-[#3B78C8] text-white rounded font-mono text-[11px] font-bold"
                  >
                    {key}
                  </span>
                ))}
                {traversedKeys.length === 0 && (
                  <span className="text-slate-400 italic">None</span>
                )}
              </div>
            </div>

            {/* Centred SVG Canvas */}
            <div className="flex-1 flex justify-center items-center py-2">
            <svg
              viewBox="0 0 700 340"
              className="w-full max-w-[700px] h-auto"
              role="img"
              aria-label="Binary Search Tree diagram"
            >
              {/* Draw Edge Lines */}
              {edges.map((edge, i) => (
                <line
                  key={`edge-${i}`}
                  x1={edge.parentX!}
                  y1={edge.parentY!}
                  x2={edge.x}
                  y2={edge.y}
                  stroke="#9BC8FF"
                  strokeWidth="2.5"
                />
              ))}

              {/* Draw Nodes */}
              {nodes.map((node) => {
                const isActive = activeNodeKey === node.key;
                const isTraversed = traversedKeys.includes(node.key);

                let fillColor = '#FFFFFF';
                let strokeColor = '#3B78C8';
                let textColor = '#1A2340';

                if (isActive) {
                  fillColor = '#F97316';
                  strokeColor = '#EA580C';
                  textColor = '#FFFFFF';
                } else if (isTraversed) {
                  fillColor = '#3B78C8';
                  strokeColor = '#2C63AC';
                  textColor = '#FFFFFF';
                }

                return (
                  <g key={`node-${node.key}`} className="cursor-pointer">
                    <motion.circle
                      layout
                      cx={node.x}
                      cy={node.y}
                      r="22"
                      fill={fillColor}
                      stroke={strokeColor}
                      strokeWidth="2"
                      className="transition-colors duration-300"
                    />
                    <text
                      x={node.x}
                      y={node.y + 4.5}
                      textAnchor="middle"
                      fill={textColor}
                      className="text-xs font-bold font-mono select-none"
                    >
                      {node.key}
                    </text>
                  </g>
                );
              })}

              {nodes.length === 0 && (
                <text x="350" y="170" textAnchor="middle" className="text-slate-400 text-xs font-semibold uppercase tracking-wider font-sans">
                  Empty BST (Insert a root node)
                </text>
              )}
            </svg>
          </div>
          </div>

          <CollapsibleHistory logs={logs} title="Action History" />
        </div>
      </div>

      {/* Educational info */}
      <EducationalPanel algorithmId="binary-search-tree" />
    </div>
  );
};
