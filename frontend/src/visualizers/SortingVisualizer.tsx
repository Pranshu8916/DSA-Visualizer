import React, { useState, useEffect, useRef } from 'react';
import { EducationalPanel } from '../components/EducationalPanel';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  RefreshCw,
  BarChart,
  SkipBack,
  SkipForward,
  Code,
  MessageSquareText
} from 'lucide-react';
import { motion } from 'framer-motion';

type SortAlgorithm =
  | 'bubble-sort'
  | 'selection-sort'
  | 'insertion-sort'
  | 'merge-sort'
  | 'quick-sort'
  | 'heap-sort';

interface SortStep {
  array: number[];
  comparing: number[];
  swapping: number[];
  sorted: number[];
  comparisons: number;
  swaps: number;
  activeLine: number;
  explanation: string;
}

const ALGORITHM_LABELS: Record<SortAlgorithm, string> = {
  'bubble-sort': 'Bubble Sort',
  'selection-sort': 'Selection Sort',
  'insertion-sort': 'Insertion Sort',
  'merge-sort': 'Merge Sort',
  'quick-sort': 'Quick Sort',
  'heap-sort': 'Heap Sort',
};

const PSEUDOCODE_LINES: Record<SortAlgorithm, string[]> = {
  'bubble-sort': [
    'procedure bubbleSort(A)',
    '  for i := 0 to n - 2 do',
    '    swapped := false',
    '    for j := 0 to n - i - 2 do',
    '      if A[j] > A[j + 1] then',
    '        swap(A[j], A[j + 1]); swapped := true',
    '      end if',
    '    end for',
    '    if not swapped then break',
    '  end for',
    'end procedure',
  ],
  'selection-sort': [
    'procedure selectionSort(A)',
    '  for i := 0 to n - 2 do',
    '    minIdx := i',
    '    for j := i + 1 to n - 1 do',
    '      if A[j] < A[minIdx] then minIdx := j',
    '    end for',
    '    if minIdx != i then swap(A[i], A[minIdx])',
    '  end for',
    'end procedure',
  ],
  'insertion-sort': [
    'procedure insertionSort(A)',
    '  for i := 1 to n - 1 do',
    '    key := A[i]; j := i - 1',
    '    while j >= 0 and A[j] > key do',
    '      A[j + 1] := A[j]; j := j - 1',
    '    end while',
    '    A[j + 1] := key',
    '  end for',
    'end procedure',
  ],
  'merge-sort': [
    'procedure mergeSort(A, low, high)',
    '  if low >= high then return',
    '  mid := floor((low + high) / 2)',
    '  mergeSort(A, low, mid); mergeSort(A, mid + 1, high)',
    '  merge(A, low, mid, high):',
    '    while left <= mid and right <= high do',
    '      compare A[left] and A[right], pick smaller',
    '    copy merged values back into A[low..high]',
    'end procedure',
  ],
  'quick-sort': [
    'procedure quickSort(A, low, high)',
    '  if low < high then',
    '    pivot := A[high]; i := low - 1',
    '    for j := low to high - 1 do',
    '      if A[j] < pivot then',
    '        i := i + 1; swap(A[i], A[j])',
    '    end for',
    '    swap(A[i + 1], A[high]) // place pivot',
    '    recurse left and right partitions',
    'end procedure',
  ],
  'heap-sort': [
    'procedure heapSort(A)',
    '  buildMaxHeap(A)',
    '  for i := n - 1 downto 1 do',
    '    swap(A[0], A[i]); mark A[i] sorted',
    '    heapify(A, i, 0):',
    '      compare root with left & right children',
    '      if largest != root then swap & sift down',
    '  end for',
    'end procedure',
  ],
};

export const SortingVisualizer: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<SortAlgorithm>('bubble-sort');
  const [array, setArray] = useState<number[]>([]);
  const [inputVal, setInputVal] = useState<string>('');
  const [inputError, setInputError] = useState<string>('');

  // Visualizer playback states
  const [steps, setSteps] = useState<SortStep[]>([]);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(500); // ms per step (higher delay = slower execution)

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Generate a random array
  const generateRandomArray = (size = 20) => {
    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);

    const newArray = Array.from({ length: size }, () => Math.floor(Math.random() * 280) + 20);
    setArray(newArray);
    setSteps([]);
    setCurrentStepIdx(0);
    setInputError('');
  };

  // Set custom array
  const handleCustomArray = () => {
    const parsed = inputVal
      .split(',')
      .map((num) => parseInt(num.trim(), 10))
      .filter((num) => !isNaN(num) && num > 0 && num <= 400);

    if (parsed.length < 3 || parsed.length > 50) {
      setInputError('Enter 3 to 50 comma-separated numbers between 1 and 400.');
      return;
    }

    setIsPlaying(false);
    if (timerRef.current) clearInterval(timerRef.current);

    setInputError('');
    setArray(parsed);
    setSteps([]);
    setCurrentStepIdx(0);
    setInputVal('');
  };

  // Generate array on initial render
  useEffect(() => {
    generateRandomArray();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Recalculate sorting steps when array or algorithm changes
  useEffect(() => {
    if (array.length === 0) return;

    const initialDescriptions: Record<SortAlgorithm, string> = {
      'bubble-sort': 'Ready to run Bubble Sort by comparing and swapping adjacent out-of-order pairs.',
      'selection-sort': 'Ready to run Selection Sort by finding the smallest element in each pass.',
      'insertion-sort': 'Ready to run Insertion Sort by inserting each key into its sorted left prefix.',
      'merge-sort': 'Ready to run Merge Sort by recursively splitting and merging sorted subarrays.',
      'quick-sort': 'Ready to run Quick Sort by partitioning elements around the rightmost pivot.',
      'heap-sort': 'Ready to run Heap Sort by building a max-heap and extracting the largest element.',
    };

    const recordedSteps: SortStep[] = [
      {
        array: [...array],
        comparing: [],
        swapping: [],
        sorted: [],
        comparisons: 0,
        swaps: 0,
        activeLine: 1,
        explanation: initialDescriptions[algorithm],
      },
    ];

    if (algorithm === 'bubble-sort') {
      runBubbleSort([...array], recordedSteps);
    } else if (algorithm === 'selection-sort') {
      runSelectionSort([...array], recordedSteps);
    } else if (algorithm === 'insertion-sort') {
      runInsertionSort([...array], recordedSteps);
    } else if (algorithm === 'merge-sort') {
      runMergeSort([...array], recordedSteps);
    } else if (algorithm === 'quick-sort') {
      runQuickSort([...array], recordedSteps);
    } else if (algorithm === 'heap-sort') {
      runHeapSort([...array], recordedSteps);
    }

    setSteps(recordedSteps);
    setCurrentStepIdx(0);
    setIsPlaying(false);
  }, [array, algorithm]);

  // Handle Play/Pause timer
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

  // --- ALGORITHM STEP GENERATORS ---

  const runBubbleSort = (arr: number[], record: SortStep[]) => {
    let comps = 0;
    let swapsCount = 0;
    const n = arr.length;
    const sortedIndices = new Set<number>();

    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        comps++;
        record.push({
          array: [...arr],
          comparing: [j, j + 1],
          swapping: [],
          sorted: Array.from(sortedIndices),
          comparisons: comps,
          swaps: swapsCount,
          activeLine: 5,
          explanation: `Compare ${arr[j]} (index ${j}) and ${arr[j + 1]} (index ${j + 1}) to check if they are out of order.`,
        });

        if (arr[j] > arr[j + 1]) {
          const temp = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = temp;
          swapsCount++;
          swapped = true;

          record.push({
            array: [...arr],
            comparing: [],
            swapping: [j, j + 1],
            sorted: Array.from(sortedIndices),
            comparisons: comps,
            swaps: swapsCount,
            activeLine: 6,
            explanation: `Swap ${arr[j + 1]} and ${arr[j]} because ${arr[j + 1]} is greater than ${arr[j]}.`,
          });
        }
      }
      sortedIndices.add(n - i - 1);
      if (!swapped) break;
    }
    for (let i = 0; i < n; i++) {
      sortedIndices.add(i);
    }
    record.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: Array.from(sortedIndices),
      comparisons: comps,
      swaps: swapsCount,
      activeLine: 11,
      explanation: `Bubble Sort finished sorting all ${n} elements in ascending order.`,
    });
  };

  const runSelectionSort = (arr: number[], record: SortStep[]) => {
    let comps = 0;
    let swapsCount = 0;
    const n = arr.length;
    const sortedIndices = new Set<number>();

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      for (let j = i + 1; j < n; j++) {
        comps++;
        record.push({
          array: [...arr],
          comparing: [j, minIdx],
          swapping: [],
          sorted: Array.from(sortedIndices),
          comparisons: comps,
          swaps: swapsCount,
          activeLine: 5,
          explanation: `Compare ${arr[j]} (index ${j}) with current minimum ${arr[minIdx]} (index ${minIdx}).`,
        });

        if (arr[j] < arr[minIdx]) {
          minIdx = j;
        }
      }

      if (minIdx !== i) {
        const temp = arr[i];
        arr[i] = arr[minIdx];
        arr[minIdx] = temp;
        swapsCount++;

        record.push({
          array: [...arr],
          comparing: [],
          swapping: [i, minIdx],
          sorted: Array.from(sortedIndices),
          comparisons: comps,
          swaps: swapsCount,
          activeLine: 7,
          explanation: `Swap minimum ${arr[i]} into sorted position at index ${i} with ${arr[minIdx]}.`,
        });
      }
      sortedIndices.add(i);
    }
    sortedIndices.add(n - 1);
    record.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: Array.from(sortedIndices),
      comparisons: comps,
      swaps: swapsCount,
      activeLine: 9,
      explanation: `Selection Sort finished placing all ${n} elements in sorted order.`,
    });
  };

  const runInsertionSort = (arr: number[], record: SortStep[]) => {
    let comps = 0;
    let swapsCount = 0;
    const n = arr.length;
    const sortedIndices = new Set<number>();
    sortedIndices.add(0);

    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;

      comps++;
      record.push({
        array: [...arr],
        comparing: [j, j + 1],
        swapping: [],
        sorted: Array.from(sortedIndices),
        comparisons: comps,
        swaps: swapsCount,
        activeLine: 4,
        explanation: `Compare key ${key} against ${arr[j]} at index ${j} to find its sorted spot.`,
      });

      while (j >= 0 && arr[j] > key) {
        const shiftedVal = arr[j];
        arr[j + 1] = shiftedVal;
        swapsCount++;

        record.push({
          array: [...arr],
          comparing: [j],
          swapping: [j + 1],
          sorted: Array.from(sortedIndices),
          comparisons: comps,
          swaps: swapsCount,
          activeLine: 5,
          explanation: `Shift ${shiftedVal} right to index ${j + 1} to make room for key ${key}.`,
        });

        j--;
        if (j >= 0) comps++;
      }
      arr[j + 1] = key;
      for (let k = 0; k <= i; k++) {
        sortedIndices.add(k);
      }
      record.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: Array.from(sortedIndices),
        comparisons: comps,
        swaps: swapsCount,
        activeLine: 7,
        explanation: `Insert key ${key} into its sorted position at index ${j + 1}.`,
      });
    }
    record.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: Array.from({ length: n }, (_, k) => k),
      comparisons: comps,
      swaps: swapsCount,
      activeLine: 9,
      explanation: `Insertion Sort finished inserting all ${n} elements into sorted order.`,
    });
  };

  const runMergeSort = (arr: number[], record: SortStep[]) => {
    let comps = 0;
    let swapsCount = 0;

    const merge = (low: number, mid: number, high: number) => {
      const temp: number[] = [];
      let i = low;
      let j = mid + 1;

      while (i <= mid && j <= high) {
        comps++;
        record.push({
          array: [...arr],
          comparing: [i, j],
          swapping: [],
          sorted: [],
          comparisons: comps,
          swaps: swapsCount,
          activeLine: 7,
          explanation: `Compare ${arr[i]} (left half) and ${arr[j]} (right half) to pick the smaller element.`,
        });

        if (arr[i] <= arr[j]) {
          temp.push(arr[i++]);
        } else {
          temp.push(arr[j++]);
        }
      }

      while (i <= mid) {
        temp.push(arr[i++]);
      }
      while (j <= high) {
        temp.push(arr[j++]);
      }

      for (let k = 0; k < temp.length; k++) {
        arr[low + k] = temp[k];
        swapsCount++;
        record.push({
          array: [...arr],
          comparing: [],
          swapping: [low + k],
          sorted: [],
          comparisons: comps,
          swaps: swapsCount,
          activeLine: 8,
          explanation: `Write merged value ${temp[k]} into position index ${low + k}.`,
        });
      }
    };

    const mergeSortDivider = (low: number, high: number) => {
      if (low < high) {
        const mid = Math.floor((low + high) / 2);
        mergeSortDivider(low, mid);
        mergeSortDivider(mid + 1, high);
        merge(low, mid, high);
      }
    };

    mergeSortDivider(0, arr.length - 1);

    record.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: Array.from({ length: arr.length }, (_, k) => k),
      comparisons: comps,
      swaps: swapsCount,
      activeLine: 9,
      explanation: `Merge Sort finished merging all ${arr.length} elements in ascending order.`,
    });
  };

  const runQuickSort = (arr: number[], record: SortStep[]) => {
    let comps = 0;
    let swapsCount = 0;

    const partition = (low: number, high: number): number => {
      const pivot = arr[high];
      let i = low - 1;

      for (let j = low; j < high; j++) {
        comps++;
        record.push({
          array: [...arr],
          comparing: [j, high],
          swapping: [],
          sorted: [],
          comparisons: comps,
          swaps: swapsCount,
          activeLine: 5,
          explanation: `Compare ${arr[j]} (index ${j}) against pivot ${pivot} (index ${high}).`,
        });

        if (arr[j] < pivot) {
          i++;
          const temp = arr[i];
          arr[i] = arr[j];
          arr[j] = temp;
          swapsCount++;

          record.push({
            array: [...arr],
            comparing: [],
            swapping: [i, j],
            sorted: [],
            comparisons: comps,
            swaps: swapsCount,
            activeLine: 6,
            explanation: `Swap ${arr[i]} and ${arr[j]} to move values smaller than pivot ${pivot} to the left.`,
          });
        }
      }

      const temp = arr[i + 1];
      arr[i + 1] = arr[high];
      arr[high] = temp;
      swapsCount++;

      record.push({
        array: [...arr],
        comparing: [],
        swapping: [i + 1, high],
        sorted: [],
        comparisons: comps,
        swaps: swapsCount,
        activeLine: 8,
        explanation: `Place pivot ${pivot} into its sorted partition index ${i + 1}.`,
      });

      return i + 1;
    };

    const quickSortDivider = (low: number, high: number) => {
      if (low < high) {
        const pi = partition(low, high);
        quickSortDivider(low, pi - 1);
        quickSortDivider(pi + 1, high);
      }
    };

    quickSortDivider(0, arr.length - 1);

    record.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: Array.from({ length: arr.length }, (_, k) => k),
      comparisons: comps,
      swaps: swapsCount,
      activeLine: 10,
      explanation: `Quick Sort finished sorting all ${arr.length} elements in ascending order.`,
    });
  };

  const runHeapSort = (arr: number[], record: SortStep[]) => {
    let comps = 0;
    let swapsCount = 0;
    const n = arr.length;
    const sortedIndices = new Set<number>();

    const heapify = (heapSize: number, rootIdx: number) => {
      let largest = rootIdx;
      const left = 2 * rootIdx + 1;
      const right = 2 * rootIdx + 2;

      if (left < heapSize) {
        comps++;
        record.push({
          array: [...arr],
          comparing: [largest, left],
          swapping: [],
          sorted: Array.from(sortedIndices),
          comparisons: comps,
          swaps: swapsCount,
          activeLine: 6,
          explanation: `Compare node ${arr[largest]} (index ${largest}) with left child ${arr[left]} (index ${left}) in max-heap.`,
        });
        if (arr[left] > arr[largest]) {
          largest = left;
        }
      }

      if (right < heapSize) {
        comps++;
        record.push({
          array: [...arr],
          comparing: [largest, right],
          swapping: [],
          sorted: Array.from(sortedIndices),
          comparisons: comps,
          swaps: swapsCount,
          activeLine: 6,
          explanation: `Compare current largest ${arr[largest]} (index ${largest}) with right child ${arr[right]} (index ${right}).`,
        });
        if (arr[right] > arr[largest]) {
          largest = right;
        }
      }

      if (largest !== rootIdx) {
        const temp = arr[rootIdx];
        arr[rootIdx] = arr[largest];
        arr[largest] = temp;
        swapsCount++;

        record.push({
          array: [...arr],
          comparing: [],
          swapping: [rootIdx, largest],
          sorted: Array.from(sortedIndices),
          comparisons: comps,
          swaps: swapsCount,
          activeLine: 7,
          explanation: `Swap ${arr[rootIdx]} up to index ${rootIdx} to restore the max-heap property.`,
        });

        heapify(heapSize, largest);
      }
    };

    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      heapify(n, i);
    }

    for (let i = n - 1; i > 0; i--) {
      const temp = arr[0];
      arr[0] = arr[i];
      arr[i] = temp;
      swapsCount++;
      sortedIndices.add(i);

      record.push({
        array: [...arr],
        comparing: [],
        swapping: [0, i],
        sorted: Array.from(sortedIndices),
        comparisons: comps,
        swaps: swapsCount,
        activeLine: 4,
        explanation: `Move max root ${arr[i]} to its sorted position at index ${i}.`,
      });

      heapify(i, 0);
    }

    sortedIndices.add(0);
    record.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: Array.from(sortedIndices),
      comparisons: comps,
      swaps: swapsCount,
      activeLine: 9,
      explanation: `Heap Sort finished sorting all ${n} elements in ascending order.`,
    });
  };

  // Playback transport handlers
  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (currentStepIdx >= steps.length - 1) {
      setCurrentStepIdx(0);
    }
    setIsPlaying(true);
  };

  const handleStepBack = () => {
    setIsPlaying(false);
    setCurrentStepIdx((prev) => Math.max(0, prev - 1));
  };

  const handleStepForward = () => {
    setIsPlaying(false);
    setCurrentStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
  };

  const handleResetPlayback = () => {
    setIsPlaying(false);
    setCurrentStepIdx(0);
  };

  // Current step snapshot
  const currentStep = steps[currentStepIdx] || {
    array: array,
    comparing: [],
    swapping: [],
    sorted: [],
    comparisons: 0,
    swaps: 0,
    activeLine: 1,
    explanation: 'Ready to begin visualization.',
  };

  const maxBarValue = Math.max(...currentStep.array, 1);
  const pseudocodeLines = PSEUDOCODE_LINES[algorithm];

  return (
    <div className="space-y-3 max-w-7xl mx-auto">
      {/* Compact Header & Algorithm Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white border border-slate-200 px-4 py-3 rounded-2xl shadow-sm">
        <div className="flex items-center gap-2.5 shrink-0">
          <BarChart className="w-5 h-5 text-brand-500" aria-hidden="true" />
          <h2 className="text-lg sm:text-xl font-bold text-[#1A2340]">
            Sorting Visualizer
          </h2>
        </div>

        {/* Algorithm Select Tabs */}
        <div
          role="tablist"
          aria-label="Sorting algorithms"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          {(
            [
              'bubble-sort',
              'selection-sort',
              'insertion-sort',
              'merge-sort',
              'quick-sort',
              'heap-sort',
            ] as SortAlgorithm[]
          ).map((algo) => {
            const isSelected = algorithm === algo;
            return (
              <button
                key={algo}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setAlgorithm(algo)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8] ${
                  isSelected
                    ? 'bg-[#3B78C8] text-white shadow-sm shadow-[#3B78C8]/30 font-bold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 hover:text-slate-900 border border-slate-200/70'
                }`}
              >
                {ALGORITHM_LABELS[algo]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Side-by-Side Workspace (65% Bars + Control Bar | 35% Pseudocode + Step Explanation) */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,65fr)_minmax(0,35fr)] gap-4 items-stretch">
        {/* Left (~65% on Desktop): Bars + Unified Control Bar + Nearby Array Inputs */}
        <div className="bg-white border border-slate-200 p-3.5 sm:p-4 rounded-2xl shadow-sm flex flex-col justify-between gap-3 min-w-0">
          {/* Top Legend & Live Counters Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 text-xs">
            <div className="flex flex-wrap items-center gap-3 font-medium">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-brand-500"></span>
                <span className="text-slate-600">Normal</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-amber-500"></span>
                <span className="text-slate-600">Comparing</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-rose-500"></span>
                <span className="text-slate-600">Swapping</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-emerald-500"></span>
                <span className="text-slate-600">Sorted</span>
              </div>
            </div>

            <div className="flex items-center gap-3 font-mono text-xs font-bold">
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600">
                Comparisons: <span className="text-amber-600">{currentStep.comparisons}</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-slate-600">
                Swaps: <span className="text-rose-600">{currentStep.swaps}</span>
              </span>
            </div>
          </div>

          {/* Bar Chart Canvas */}
          <div
            className="flex items-end justify-center gap-1 sm:gap-1.5 px-1 pt-3 pb-1 h-48 sm:h-52 lg:h-[210px] select-none"
            aria-label="Sorting bars visualization"
          >
            {currentStep.array.map((val, idx) => {
              let barColor = 'bg-brand-500/80 hover:bg-brand-600';
              if (currentStep.comparing.includes(idx)) {
                barColor = 'bg-amber-500';
              } else if (currentStep.swapping.includes(idx)) {
                barColor = 'bg-rose-500';
              } else if (currentStep.sorted.includes(idx)) {
                barColor = 'bg-emerald-500';
              }

              const heightPercent = Math.max(8, Math.round((val / maxBarValue) * 100));

              return (
                <div
                  key={idx}
                  className="flex flex-col items-center justify-end flex-1 max-w-[32px] h-full min-w-0"
                >
                  <motion.div
                    layout
                    style={{ height: `${heightPercent}%` }}
                    className={`w-full rounded-t-md sm:rounded-t-lg transition-colors duration-200 ${barColor}`}
                    title={`Index ${idx}: ${val}`}
                  />
                  {currentStep.array.length <= 22 && (
                    <span className="text-[9px] sm:text-[10px] font-bold font-mono text-slate-500 mt-1 leading-none">
                      {val}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Unified Control Bar Under the Bars */}
          <div className="bg-[#F8FBFF] border border-[#9BC8FF]/60 rounded-xl p-2.5 sm:px-3.5 sm:py-2.5 space-y-2.5">
            <div className="flex flex-col md:flex-row md:items-center gap-2.5 md:gap-3">
              {/* Transport Buttons */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handleStepBack}
                  disabled={currentStepIdx === 0}
                  aria-label="Step back"
                  title="Step Back"
                  className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-[#D9ECFF]/60 disabled:opacity-40 text-[#1A2340] transition cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8]"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={isPlaying ? 'Pause playback' : 'Play sorting'}
                  className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#3B78C8] hover:bg-[#2C63AC] text-white font-bold text-xs transition cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8] focus-visible:ring-offset-1"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleStepForward}
                  disabled={currentStepIdx >= steps.length - 1}
                  aria-label="Step forward"
                  title="Step Forward"
                  className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-[#D9ECFF]/60 disabled:opacity-40 text-[#1A2340] transition cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8]"
                >
                  <SkipForward className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleResetPlayback}
                  aria-label="Reset playback"
                  title="Reset"
                  className="p-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8]"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Timeline Scrubber */}
              <div className="flex-1 flex items-center gap-2 min-w-0">
                <label htmlFor="sort-timeline" className="text-[11px] font-bold text-slate-600 shrink-0">
                  Timeline
                </label>
                <input
                  id="sort-timeline"
                  type="range"
                  min={0}
                  max={Math.max(0, steps.length - 1)}
                  value={currentStepIdx}
                  onChange={(e) => {
                    setIsPlaying(false);
                    setCurrentStepIdx(Number(e.target.value));
                  }}
                  aria-label="Sorting step timeline"
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#3B78C8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8]"
                />
                <span className="text-[11px] font-mono font-bold text-[#3B78C8] shrink-0 min-w-[54px] text-right">
                  {currentStepIdx + 1}/{steps.length || 1}
                </span>
              </div>

              {/* Speed Control */}
              <div className="flex items-center gap-2 md:w-44 shrink-0">
                <label htmlFor="sort-speed" className="text-[11px] font-bold text-slate-600 shrink-0">
                  Speed
                </label>
                <input
                  id="sort-speed"
                  type="range"
                  min={100}
                  max={1500}
                  step={50}
                  value={speed}
                  onChange={(e) => setSpeed(Number(e.target.value))}
                  aria-label="Playback delay in milliseconds"
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-[#3B78C8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8]"
                />
                <span className="text-[11px] font-mono font-semibold text-slate-600 shrink-0 min-w-[46px] text-right">
                  {speed}ms
                </span>
              </div>
            </div>

            {/* Nearby Custom Input & Random Array Controls */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-2 border-t border-[#9BC8FF]/40">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCustomArray();
                }}
                className="flex-1 flex items-center gap-2 min-w-0"
              >
                <label
                  htmlFor="custom-array-input"
                  className="text-[11px] font-bold text-slate-600 shrink-0"
                >
                  Custom Array
                </label>
                <input
                  id="custom-array-input"
                  type="text"
                  value={inputVal}
                  onChange={(e) => {
                    setInputVal(e.target.value);
                    if (inputError) setInputError('');
                  }}
                  placeholder="Custom array: e.g. 45, 120, 80, 210, 65"
                  className="flex-1 min-w-0 bg-white border border-slate-200 text-slate-800 text-xs rounded-lg px-3 py-1.5 outline-none focus:border-[#3B78C8] focus-visible:ring-2 focus-visible:ring-[#3B78C8]/40"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 bg-[#3B78C8] hover:bg-[#2C63AC] text-white px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8]"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Apply</span>
                </button>
              </form>

              <button
                type="button"
                onClick={() => generateRandomArray()}
                className="inline-flex items-center justify-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8]"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#3B78C8]" aria-hidden="true" />
                <span>Random Array</span>
              </button>
            </div>

            {inputError && (
              <p role="alert" className="text-[11px] font-semibold text-rose-600">
                {inputError}
              </p>
            )}
          </div>
        </div>

        {/* Right (~35% on Desktop): One-Sentence Explanation + Running Pseudocode */}
        <aside
          aria-label="Live step explanation and pseudocode"
          className="bg-white border border-slate-200 p-3.5 sm:p-4 rounded-2xl shadow-sm flex flex-col gap-3 min-w-0"
        >
          {/* One-Sentence Step Explanation */}
          <div
            aria-live="polite"
            className="bg-[#D9ECFF]/60 border border-[#9BC8FF] rounded-xl px-3.5 py-2.5 space-y-1"
          >
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#3B78C8]">
              <MessageSquareText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Current Step</span>
            </div>
            <p className="text-xs sm:text-[13px] font-semibold text-[#1A2340] leading-snug">
              {currentStep.explanation}
            </p>
          </div>

          {/* Highlighted Pseudocode */}
          <div className="bg-[#1A2340] text-slate-100 rounded-xl p-3 border border-[#3B78C8]/40 flex-1 flex flex-col min-w-0">
            <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-700/80">
              <h3 className="text-xs font-bold flex items-center gap-1.5 text-[#9BC8FF]">
                <Code className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{ALGORITHM_LABELS[algorithm]} Pseudocode</span>
              </h3>
              <span className="text-[10px] font-mono text-slate-400">
                Line {currentStep.activeLine}
              </span>
            </div>

            <div className="space-y-0.5 font-mono text-[11.5px] leading-relaxed overflow-y-auto max-h-[300px]">
              {pseudocodeLines.map((line, index) => {
                const lineNumber = index + 1;
                const isRunningLine = currentStep.activeLine === lineNumber;

                return (
                  <div
                    key={lineNumber}
                    className={`flex items-start gap-2 px-2 py-1 rounded-md transition-colors duration-150 ${
                      isRunningLine
                        ? 'bg-[#3B78C8]/45 border-l-4 border-[#9BC8FF] text-white font-semibold'
                        : 'text-slate-300 border-l-4 border-transparent'
                    }`}
                  >
                    <span
                      className={`select-none w-4 text-right shrink-0 text-[10px] pt-0.5 ${
                        isRunningLine ? 'text-[#9BC8FF]' : 'text-slate-500'
                      }`}
                    >
                      {lineNumber}
                    </span>
                    <span className="whitespace-pre-wrap break-words min-w-0 flex-1">
                      {line}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Description & Complexity Educational Panel (below the fold) */}
      <EducationalPanel algorithmId={algorithm} />
    </div>
  );
};
