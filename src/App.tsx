/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  BarChart3, 
  BookOpen, 
  CheckCircle2, 
  ChevronRight, 
  Clipboard, 
  Lightbulb, 
  RotateCcw, 
  Search, 
  AlertCircle,
  Info,
  ExternalLink,
  Settings
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

interface AnalysisResults {
  score: number;
  gradeLevel: string;
  wordCount: number;
  sentenceCount: number;
  avgSentenceLength: number;
  longWordsCount: number;
  longSentencesCount: number;
  suggestions: Suggestion[];
  complexity: 'Easy' | 'Moderate' | 'Complex';
}

interface Suggestion {
  type: 'improvement' | 'strength' | 'info';
  icon: React.ReactNode;
  title: string;
  description: string;
}

// --- Analysis Logic ---

const analyzeText = (text: string): AnalysisResults | null => {
  if (!text.trim()) return null;

  // Cleaning and splitting
  const rawWords = text.match(/\b\w+\b/g) || [];
  const wordCount = rawWords.length;
  if (wordCount === 0) return null;

  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const sentenceCount = sentences.length || 1;

  // Metrics
  const avgSentenceLength = Number((wordCount / sentenceCount).toFixed(1));
  const longWords = rawWords.filter(w => w.length >= 7);
  const longWordsCount = longWords.length;
  
  const longSentences = sentences.filter(s => s.trim().split(/\s+/).length > 20);
  const longSentencesCount = longSentences.length;

  // Score Calculation (Simulated Readability Formula)
  // Base 100
  // Deduct based on word length and sentence length
  const longWordRatio = longWordsCount / wordCount;
  const longSentenceRatio = longSentencesCount / sentenceCount;

  // Simple rule-based score
  let score = 100 - (longWordRatio * 150) - (longSentenceRatio * 50);
  score = Math.max(0, Math.min(100, Math.round(score)));

  // Complexity Mapping
  let complexity: 'Easy' | 'Moderate' | 'Complex' = 'Easy';
  let gradeLevel = '8th Grade';

  if (score < 50) {
    complexity = 'Complex';
    gradeLevel = 'College / Graduate';
  } else if (score < 80) {
    complexity = 'Moderate';
    gradeLevel = 'High School';
  } else {
    complexity = 'Easy';
    gradeLevel = 'Elementary / Middle School';
  }

  // Generate Suggestions
  const suggestions: Suggestion[] = [];

  if (longSentencesCount > 0) {
    suggestions.push({
      type: 'improvement',
      icon: <AlertCircle className="w-5 h-5 text-red-500" />,
      title: 'Shorten long sentences',
      description: `We found ${longSentencesCount} sentence${longSentencesCount > 1 ? 's' : ''} with over 20 words. Breaking these down improves cognitive flow.`
    });
  } else {
    suggestions.push({
      type: 'strength',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
      title: 'Excellent sentence length',
      description: 'Your sentences are concise and easy to follow.'
    });
  }

  if (longWordRatio > 0.25) {
    suggestions.push({
      type: 'improvement',
      icon: <AlertCircle className="w-5 h-5 text-amber-500" />,
      title: 'Simplify vocabulary',
      description: 'A high percentage of complex words may hinder quick comprehension for a general audience.'
    });
  }

  if (avgSentenceLength < 15 && score > 70) {
    suggestions.push({
      type: 'strength',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />,
      title: 'High clarity structure',
      description: 'The overall structure matches standard optimized readability patterns.'
    });
  }

  if (text.length > 500) {
    suggestions.push({
      type: 'info',
      icon: <Info className="w-5 h-5 text-blue-500" />,
      title: 'Consistency check',
      description: 'Consider ensuring the tone remains consistent across all paragraphs.'
    });
  }

  return {
    score,
    gradeLevel,
    wordCount,
    sentenceCount,
    avgSentenceLength,
    longWordsCount,
    longSentencesCount,
    suggestions,
    complexity
  };
};

// --- Components ---

export default function App() {
  const [text, setText] = useState('');
  const [results, setResults] = useState<AnalysisResults | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = () => {
    if (!text.trim()) return;
    setIsAnalyzing(true);
    // Simulate minor delay for "AI feel"
    setTimeout(() => {
      setResults(analyzeText(text));
      setIsAnalyzing(false);
    }, 600);
  };

  const handleClear = () => {
    setText('');
    setResults(null);
  };

  const complexityColors = {
    Easy: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Moderate: 'bg-amber-100 text-amber-700 border-amber-200',
    Complex: 'bg-red-100 text-red-700 border-red-200'
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-blue-100">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">Linguist</span>
          </div>
          <div className="flex items-center gap-4 text-slate-500">
            <button className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <Settings className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <header className="mb-12 text-center md:text-left">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
            Text Complexity Checker
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">
            Transform raw content into clear, structured insights. Evaluate readability, vocabulary density, and sentence flow instantly.
          </p>
        </header>

        {/* Input Card */}
        <section className="bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-slate-200 p-8 mb-8 overflow-hidden relative">
          <div className="flex justify-between items-center mb-4">
            <label htmlFor="text-input" className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              Input Text
            </label>
            <div className="flex gap-2">
              <button 
                onClick={() => {
                  navigator.clipboard.readText().then(t => setText(prev => prev + t));
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors text-xs font-medium"
              >
                <Clipboard className="w-3.5 h-3.5" />
                Paste
              </button>
              <button 
                onClick={handleClear}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors text-xs font-medium"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear
              </button>
            </div>
          </div>

          <div className="relative">
            <textarea
              id="text-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your text here (e.g., an article, email, or report)..."
              className="w-full min-h-[280px] p-0 text-lg text-slate-800 placeholder:text-slate-300 border-none focus:ring-0 resize-none bg-transparent"
            />
            <div className="absolute bottom-0 right-0 py-2 px-1 text-xs text-slate-400 font-mono">
              {text.length.toLocaleString()} characters
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6">
            <button
              onClick={handleAnalyze}
              disabled={!text.trim() || isAnalyzing}
              className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-3 transition-all transform active:scale-[0.98]
                ${!text.trim() 
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
                  : 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 hover:shadow-blue-500/30'
                }`}
            >
              <AnimatePresence mode="wait">
                {isAnalyzing ? (
                  <motion.div
                    key="analyzing"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center gap-2"
                  >
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing Content...
                  </motion.div>
                ) : (
                  <motion.div
                    key="ready"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center gap-2"
                  >
                    <Search className="w-5 h-5" />
                    Run Analysis
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>
        </section>

        {/* Results Container */}
        <AnimatePresence>
          {results && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="space-y-8"
            >
              {/* Score Display */}
              <div className="bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.04)] border border-slate-200 p-10 flex flex-col items-center text-center">
                <div className="flex items-center gap-3 mb-4">
                  <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border transition-all ${complexityColors[results.complexity]}`}>
                    {results.complexity}
                  </span>
                  <span className="text-slate-400 font-medium uppercase text-xs tracking-widest">
                    Complexity Level
                  </span>
                </div>
                
                <div className="relative mb-6">
                  <span className="text-[120px] font-black leading-none text-slate-900 tracking-tighter">
                    {results.score}
                  </span>
                  <span className="absolute -top-1 -right-8 text-2xl font-bold text-slate-300">/100</span>
                </div>

                <div className="text-center space-y-2">
                  <h3 className="text-2xl font-bold text-slate-800">Reading Grade Level</h3>
                  <p className="text-slate-500 font-medium text-lg">
                    Optimized for {results.gradeLevel}
                  </p>
                </div>
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center md:items-start group hover:border-blue-200 transition-colors">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Word Count</span>
                  <div className="text-3xl font-bold text-slate-900">{results.wordCount.toLocaleString()}</div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center md:items-start group hover:border-blue-200 transition-colors">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Sentences</span>
                  <div className="text-3xl font-bold text-slate-900">{results.sentenceCount.toLocaleString()}</div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center md:items-start group hover:border-blue-200 transition-colors">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Avg. Sentence Length</span>
                  <div className="text-3xl font-bold text-slate-900">{results.avgSentenceLength} <span className="text-sm font-medium text-slate-400">words</span></div>
                </div>
              </div>

              {/* Suggestions */}
              <div className="bg-slate-900 rounded-2xl p-8 text-white shadow-xl shadow-slate-900/10">
                <div className="flex items-center gap-2 mb-8">
                  <div className="bg-blue-500/20 p-2 rounded-lg">
                    <Lightbulb className="w-5 h-5 text-blue-400" />
                  </div>
                  <h3 className="text-xl font-bold">Actionable Suggestions</h3>
                </div>
                
                <div className="grid gap-4">
                  {results.suggestions.map((suggestion, idx) => (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="bg-white/5 border border-white/10 p-5 rounded-xl flex gap-4 hover:bg-white/10 transition-colors group"
                    >
                      <div className="shrink-0 p-2 bg-white/5 rounded-lg self-start group-hover:scale-110 transition-transform">
                        {suggestion.icon}
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-100 mb-1">{suggestion.title}</h4>
                        <p className="text-slate-400 text-sm leading-relaxed">{suggestion.description}</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-20 border-t border-slate-200 bg-white py-12">
        <div className="max-w-4xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex flex-col items-center md:items-start gap-1">
            <span className="text-lg font-bold">Linguist</span>
            <span className="text-slate-400 text-sm">© 2024 Editorial Clarity Platform</span>
          </div>
          <div className="flex gap-8 text-slate-500 text-sm font-medium">
            <a href="#" className="hover:text-blue-600 transition-colors">Documentation</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Privacy</a>
            <a href="#" className="hover:text-blue-600 transition-colors">API Access</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
