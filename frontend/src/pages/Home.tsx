import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Code,
  BarChart2,
  Search,
  Layers,
  Network,
  Workflow,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Terminal,
  Compass,
  Play,
  Sliders,
  Cpu,
} from 'lucide-react';
import { Dsa3dShowcase } from '../components/Dsa3dShowcase';
import { AuthorCard } from '../components/AuthorCard';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.slice(1);
      const el = document.getElementById(targetId);
      if (el) {
        setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60);
      }
    }
  }, [location.hash]);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const featureCards = [
    {
      id: 'sorting',
      title: 'Sorting Algorithms',
      description:
        'Visualize Bubble, Selection, Insertion, Merge, Quick, and Heap Sort with real-time bar animation and custom speed control.',
      icon: BarChart2,
      color: 'from-[#3B78C8] to-[#1A2340]',
      badge: '6 Algorithms',
      link: '/visualizer?tab=sorting',
    },
    {
      id: 'searching',
      title: 'Searching Algorithms',
      description:
        'Observe Linear Search and Binary Search dividing interval bounds to locate target items efficiently.',
      icon: Search,
      color: 'from-[#64A0EC] to-[#3B78C8]',
      badge: 'Linear & Binary',
      link: '/visualizer?tab=searching',
    },
    {
      id: 'stack-queue',
      title: 'Stack & Queue',
      description:
        'Master Last-In First-Out (LIFO) Push/Pop operations and First-In First-Out (FIFO) Enqueue/Dequeue tracks.',
      icon: Layers,
      color: 'from-[#3B78C8] to-[#204C88]',
      badge: 'LIFO & FIFO',
      link: '/visualizer?tab=stack',
    },
    {
      id: 'linked-list',
      title: 'Linked List',
      description:
        'Interact with Singly, Doubly, and Circular Linked Lists. Perform node insertion, deletion, search, and list reversing.',
      icon: Network,
      color: 'from-[#2C63AC] to-[#1A2340]',
      badge: 'Singly / Doubly / Circular',
      link: '/visualizer?tab=linkedlist',
    },
    {
      id: 'tree',
      title: 'Trees & BST',
      description:
        'Construct Binary Search Trees and trigger step-by-step Inorder, Preorder, Postorder, and Morris traversals.',
      icon: Network,
      color: 'from-[#3B78C8] to-[#1A3865]',
      badge: 'BST & Traversals',
      link: '/visualizer?tab=tree',
    },
    {
      id: 'graph',
      title: 'Graph Traversals',
      description:
        'Build custom node network graphs and execute BFS, DFS, Dijkstra, Topological Sort, Kruskal, and Prim MST.',
      icon: Workflow,
      color: 'from-[#64A0EC] to-[#204C88]',
      badge: 'BFS, DFS & MST',
      link: '/visualizer?tab=graph',
    },
    {
      id: 'recursion',
      title: 'Recursion & Call Stack',
      description:
        'Visualize dynamic recursion tree diagrams, stack frame push/pops, returned value tags, and custom code execution.',
      icon: Cpu,
      color: 'from-[#3B78C8] to-[#1A2340]',
      badge: 'Tree & Call Stack',
      link: '/visualizer?tab=recursion',
    },
  ];

  const howItWorksSteps = [
    {
      step: '01',
      title: 'Select an Algorithm',
      description:
        'Choose from 15+ Data Structures & Algorithms including Sorting, Binary Trees, Graphs, Recursion Call Stack, Stacks, Queues, and Searching.',
      icon: Code,
      gradient: 'from-[#3B78C8] to-[#1A2340]',
      badge: 'Step 1',
    },
    {
      step: '02',
      title: 'Input Custom Data',
      description:
        'Provide your own array numbers, target search values, or custom node structures to test real interview testcases.',
      icon: Sliders,
      gradient: 'from-[#64A0EC] to-[#3B78C8]',
      badge: 'Step 2',
    },
    {
      step: '03',
      title: 'Step Through Execution',
      description:
        'Play, pause, step backward, or step forward at your own pace. Adjust animation speed from 100ms to 1500ms per step.',
      icon: Play,
      gradient: 'from-[#2C63AC] to-[#1A3865]',
      badge: 'Step 3',
    },
    {
      step: '04',
      title: 'Analyze Logic & Complexity',
      description:
        'Watch variables transform live, inspect highlighted pseudocode, and master Time (Big-O) & Space complexity bounds.',
      icon: Cpu,
      gradient: 'from-[#3B78C8] to-[#1A2340]',
      badge: 'Step 4',
    },
  ];

  const faqs = [
    {
      question: 'Is DSA Visualizer free to use?',
      answer:
        'Yes! DSA Visualizer created by Pranshu Bodara is 100% free for students, educators, and developers. No credit card or compulsory sign-up is required.',
    },
    {
      question: 'How can I adjust algorithm visualization speed?',
      answer:
        'Each visualizer has a custom speed slider allowing you to slow down step execution up to 1500ms per step or speed it up according to your preference.',
    },
    {
      question: 'Which data structures and algorithms are included?',
      answer:
        'We support Sorting (Bubble, Selection, Insertion, Merge, Quick, Heap), Searching (Linear, Binary), Stacks, Queues, Linked Lists (Singly, Doubly, Circular), Trees (BST, Traversals, Morris), Graphs (BFS, DFS, Dijkstra, Topological Sort, Prim, Kruskal), and Recursion (Tree & Call Stack).',
    },
    {
      question: 'Can I test custom array or value inputs?',
      answer:
        'Absolutely! Each visualizer includes a custom input field where you can provide comma-separated numbers or target values to test your custom testcases.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FBFF] text-[#1A2340]">
      {/* HERO SECTION */}
      <section
        id="hero"
        className="relative pt-10 pb-14 md:pt-14 md:pb-20 bg-gradient-to-br from-[#D9ECFF]/50 via-[#F8FBFF] to-white overflow-hidden"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col lg:flex-row items-center justify-between relative z-10 gap-8 lg:gap-10">
          {/* Hero Text */}
          <div className="w-full lg:w-[45%] text-center lg:text-left space-y-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#3B78C8] bg-[#D9ECFF] px-3.5 py-1 rounded-full border border-[#9BC8FF]">
              <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
              Interactive DSA Playground
            </span>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-[#1A2340]">
              Master <span className="text-[#3B78C8]">DSA</span> Visually
            </h1>

            <p className="text-base sm:text-lg text-[#1A2340]/80 max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
              Watch sorting, trees, graphs, and recursion execute step-by-step with speed controls, live pseudocode, and custom inputs. Designed by Pranshu Bodara.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center lg:justify-start pt-1">
              <button
                type="button"
                onClick={() => navigate('/visualizer')}
                className="w-full sm:w-auto px-7 py-3.5 bg-[#3B78C8] hover:bg-[#1A2340] text-white font-bold rounded-xl transition-all duration-200 shadow-lg shadow-[#3B78C8]/25 flex items-center justify-center gap-2 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8] focus-visible:ring-offset-2"
              >
                <span>Start Visualizing</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('features');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-[#9BC8FF] bg-white px-6 py-3.5 shadow-sm text-xs font-bold text-[#3B78C8] hover:bg-[#D9ECFF]/50 transition cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8]"
              >
                <span>Explore Modules</span>
                <ChevronDown className="w-4 h-4 text-[#3B78C8]" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center justify-center lg:justify-start gap-2 text-sm font-bold text-emerald-600">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>100% Free • No login required</span>
            </div>
          </div>

          {/* Right Side: Interactive 4-Model 3D DSA Showcase */}
          <div className="w-full lg:w-[55%] flex justify-center items-center relative">
            <Dsa3dShowcase />
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-16 sm:py-20 bg-white border-t border-[#9BC8FF]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-[#3B78C8] bg-[#D9ECFF] px-3.5 py-1 rounded-full border border-[#9BC8FF]">
              Interactive Modules
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A2340]">
              Explore All <span className="text-[#3B78C8]">DSA Visualizers</span>
            </h2>
            <p className="text-[#1A2340]/70 text-sm sm:text-base font-medium">
              Click any module to step into interactive animations with adjustable speed controls and custom inputs.
            </p>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {featureCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.id}
                  to={card.link}
                  className="group relative bg-[#F8FBFF] rounded-2xl p-6 sm:p-7 border border-[#9BC8FF]/50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B78C8]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <div className={`p-3.5 rounded-xl bg-gradient-to-br ${card.color} text-white shadow-md shrink-0`}>
                        <Icon className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#D9ECFF] text-[#3B78C8] border border-[#9BC8FF]/60">
                        {card.badge}
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-[#1A2340] group-hover:text-[#3B78C8] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-sm text-[#1A2340]/70 mt-2 leading-relaxed font-medium">
                      {card.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#9BC8FF]/30 flex items-center justify-between text-xs font-bold text-[#3B78C8] group-hover:gap-2 transition-all">
                    <span>Try Visualizer</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-16 sm:py-20 bg-[#F8FBFF] border-t border-[#9BC8FF]/30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#3B78C8] bg-[#D9ECFF] px-3.5 py-1 rounded-full border border-[#9BC8FF]">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              Learning Process
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A2340]">
              How DSA Visualizer <span className="text-[#3B78C8]">Works</span>
            </h2>
            <p className="text-[#1A2340]/70 text-sm md:text-base font-medium">
              Master complex data structures & algorithms in 4 simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {howItWorksSteps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-6 sm:p-7 border border-[#9BC8FF]/50 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${item.gradient} text-white shadow-md`}>
                        <Icon className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <span className="text-2xl font-black font-mono text-[#3B78C8]/40">
                        {item.step}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#1A2340] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#1A2340]/75 leading-relaxed font-medium">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#9BC8FF]/20">
                    <span className="inline-block text-[11px] font-bold text-[#3B78C8] bg-[#D9ECFF]/70 px-2.5 py-0.5 rounded-full border border-[#9BC8FF]/50">
                      {item.badge}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION SECTION */}
      <section id="faq" className="py-16 sm:py-20 bg-white border-t border-[#9BC8FF]/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12 space-y-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#3B78C8] bg-[#D9ECFF] px-3.5 py-1 rounded-full border border-[#9BC8FF]">
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Frequently Asked Questions
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-[#1A2340]">
              Got Questions? <span className="text-[#3B78C8]">We've Got Answers</span>
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="bg-[#F8FBFF] border border-[#9BC8FF]/50 rounded-2xl overflow-hidden transition-all duration-200"
              >
                <button
                  type="button"
                  aria-expanded={openFaq === index}
                  onClick={() => toggleFaq(index)}
                  className="w-full flex justify-between items-center gap-4 p-5 sm:p-6 text-left font-bold text-[#1A2340] text-base md:text-lg hover:text-[#3B78C8] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B78C8]"
                >
                  <span>{faq.question}</span>
                  {openFaq === index ? (
                    <ChevronUp className="w-5 h-5 text-[#3B78C8] shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 shrink-0" aria-hidden="true" />
                  )}
                </button>
                {openFaq === index && (
                  <div className="px-5 sm:px-6 pb-6 text-sm text-[#1A2340]/80 leading-relaxed border-t border-[#9BC8FF]/20 pt-4 font-medium">
                    {faq.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BUILT BY AUTHOR CARD (HOME ONLY ABOVE FOOTER) */}
      <AuthorCard />
    </div>
  );
};
