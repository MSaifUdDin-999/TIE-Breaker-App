import React, { useState } from "react";
import { Scale, Wand2, AlertCircle, ArrowLeft, Layers, BarChart2, Grid } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import DecisionForm from "./components/DecisionForm.jsx";
import ProsConsView from "./components/ProsConsView.jsx";
import ComparisonView from "./components/ComparisonView.jsx";
import SwotView from "./components/SwotView.jsx";
import { getSmartOptionNames } from "./utils.js";

export default function App() {
  const [activeScreen, setActiveScreen] = useState("setup"); // "setup" | "results"
  const [currentDecision, setCurrentDecision] = useState(null);
  const [analysisResults, setAnalysisResults] = useState(null); // { proscons, comparison, swot }
  const [activeFormat, setActiveFormat] = useState("comparison"); // "proscons" | "comparison" | "swot"
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async (config) => {
    setIsLoading(true);
    setError(null);
    setCurrentDecision(config);
    setActiveScreen("results");

    try {
      const response = await fetch("/api/analyze-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          decision: config.decision,
          optionA: config.optionA,
          optionB: config.optionB,
          persona: config.persona
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze decision.");
      }

      setAnalysisResults(data);
      setActiveFormat("comparison"); // Default view format

    } catch (err) {
      console.error("Analysis failed:", err);
      setError(
        err.message || 
        "Something went wrong while connecting with Gemini. Please make sure your GEMINI_API_KEY is configured in the Settings menu."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToSetup = () => {
    setActiveScreen("setup");
    setError(null);
  };

  const smartNames = currentDecision 
    ? getSmartOptionNames(currentDecision.decision, currentDecision.optionA, currentDecision.optionB)
    : { a: "Option A", b: "Option B" };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans" id="app-root">
      {/* Top Header Navigation */}
      <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md border-b border-slate-850 px-6 py-4" id="app-header">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div 
            onClick={handleBackToSetup}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <span className="p-2.5 bg-indigo-600 group-hover:bg-indigo-500 text-white rounded-xl shadow-md shadow-indigo-900/30 transition-all flex items-center justify-center">
              <Scale className="w-6 h-6" />
            </span>
            <div>
              <h1 className="font-display font-bold text-white text-lg leading-none tracking-tight">
                The Tiebreaker
              </h1>
              <span className="font-mono text-[10px] text-indigo-400 uppercase tracking-widest font-semibold block mt-1">
                AI-Based Decision Engine
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-xs bg-indigo-500/10 text-indigo-300 font-semibold px-3 py-2 rounded-xl border border-indigo-500/20 flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
              <Wand2 className="w-3.5 h-3.5 text-indigo-400" /> AI Consultant Online
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-4 space-y-6" id="app-main">
        
        {/* SETUP SCREEN (When app opens, ONLY setup form shows up) */}
        {activeScreen === "setup" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            id="setup-screen"
          >
            <DecisionForm onAnalyze={handleAnalyze} isLoading={isLoading} />
          </motion.div>
        )}

        {/* RESULTS SCREEN (Separate screen with Start Another Decision button) */}
        {activeScreen === "results" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
            id="results-screen"
          >
            {/* Image 4 Return Button */}
            <div className="flex items-center justify-between gap-4 pb-2">
              <button
                onClick={handleBackToSetup}
                id="start-another-decision-btn"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-750 hover:border-slate-600 rounded-full text-xs sm:text-sm font-semibold transition-all shadow-sm cursor-pointer active:scale-95"
              >
                <ArrowLeft className="w-4 h-4 text-indigo-400" />
                <span>Start Another Decision</span>
              </button>

              {currentDecision?.persona && (
                <span className="text-xs px-3 py-1 bg-slate-900 border border-slate-800 text-indigo-300 rounded-full font-medium">
                  Mindset: <span className="font-bold text-white">{currentDecision.persona}</span>
                </span>
              )}
            </div>

            {/* Fallback Notice Banner if API Quota exhausted */}
            {analysisResults?.isFallbackNotice && (
              <div className="bg-amber-950/30 border border-amber-800/60 rounded-xl p-3 text-xs text-amber-200 flex items-center justify-between gap-3">
                <span className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Gemini API free tier rate limit active. Showing offline intelligent evaluation fallback.</span>
                </span>
                <span className="text-[10px] text-amber-400 font-semibold uppercase bg-amber-900/40 px-2 py-0.5 rounded border border-amber-700/50">Fallback Active</span>
              </div>
            )}

            {/* Error Banner */}
            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-rose-950/30 border border-rose-900 rounded-2xl p-5 text-xs text-rose-200 flex items-start gap-3"
                  id="error-banner"
                >
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                  <div className="space-y-2">
                    <p className="font-semibold text-rose-200 text-sm">Analysis Request Failed</p>
                    <p className="text-slate-300 leading-relaxed">{error}</p>
                    <button
                      onClick={handleBackToSetup}
                      className="mt-2 text-xs font-bold text-indigo-400 hover:text-indigo-300 underline"
                    >
                      Return to decision setup form
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Loading State */}
            {isLoading ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 shadow-md text-center space-y-6 flex flex-col items-center justify-center min-h-[400px]">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-slate-800 rounded-full"></div>
                  <div className="w-16 h-16 border-4 border-t-indigo-500 rounded-full absolute top-0 left-0 animate-spin"></div>
                </div>
                <div className="space-y-2">
                  <h3 className="font-bold text-white text-base sm:text-lg">Gemini is Weighing Your Choice</h3>
                  <p className="text-slate-400 text-xs max-w-sm mx-auto leading-relaxed">
                    Analyzing trade-offs under the <span className="text-indigo-400 font-semibold">{currentDecision?.persona}</span> mindset, calculating scores, and structuring comparisons...
                  </p>
                </div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-300 text-[10px] font-semibold animate-pulse">
                  <Wand2 className="w-3.5 h-3.5" /> Multi-Format Reasoning Active
                </div>
              </div>
            ) : analysisResults ? (
              <div className="space-y-6" id="analysis-outputs-wrapper">
                {/* Active decision header card */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-sm">
                  <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">Active Analysis</span>
                  <h2 className="font-display font-semibold text-white text-xl sm:text-2xl mt-1 leading-snug mb-3">
                    "{currentDecision.decision}"
                  </h2>

                  {/* Comparative Option Split Layout */}
                  <div className="flex items-center justify-between gap-4 py-4 border-y border-slate-800/80 my-4 text-center px-6 bg-slate-950/40 rounded-xl">
                    <div className="flex-1 text-center">
                      <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider block">Option A</span>
                      <span className="text-base font-semibold text-slate-100 mt-1 block break-words">{smartNames.a}</span>
                    </div>
                    <div className="px-4 py-1.5 bg-slate-950 border border-slate-800 rounded-full text-xs font-bold text-slate-500 uppercase tracking-widest shrink-0 shadow-inner">
                      VS
                    </div>
                    <div className="flex-1 text-center">
                      <span className="text-[10px] uppercase font-bold text-violet-400 tracking-wider block">Option B</span>
                      <span className="text-base font-semibold text-slate-100 mt-1 block break-words">{smartNames.b}</span>
                    </div>
                  </div>
                </div>

                {/* Select Analysis Format on Separate Screen */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-sm space-y-3" id="select-analysis-format-bar">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                      Select Analysis Format
                    </h3>
                    <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-medium">
                      ⚡ Instant Switch (All Formats Calculated)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3" id="format-switcher-grid">
                    {/* Pros & Cons Card */}
                    <div
                      onClick={() => setActiveFormat("proscons")}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                        activeFormat === "proscons"
                          ? "bg-indigo-500/10 border-indigo-500 shadow-md text-white"
                          : "bg-slate-950 border-slate-800 hover:bg-slate-850 hover:border-slate-750 text-slate-300"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Layers className="w-4 h-4 text-indigo-400" />
                          <h4 className="font-bold text-white text-xs">Pros & Cons</h4>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal">Classic weight scaling. Best for general decisions.</p>
                      </div>
                      <span className={`text-[9px] font-semibold tracking-wider uppercase mt-3 self-start px-2 py-0.5 rounded ${activeFormat === "proscons" ? "bg-indigo-500/20 text-indigo-300" : "bg-slate-900 text-slate-500"}`}>
                        Weight Scale
                      </span>
                    </div>

                    {/* Comparison Card */}
                    <div
                      onClick={() => setActiveFormat("comparison")}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                        activeFormat === "comparison"
                          ? "bg-indigo-500/10 border-indigo-500 shadow-md text-white"
                          : "bg-slate-950 border-slate-800 hover:bg-slate-850 hover:border-slate-750 text-slate-300"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <BarChart2 className="w-4 h-4 text-indigo-400" />
                          <h4 className="font-bold text-white text-xs">Comparison</h4>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal">Structured side-by-side criteria scores for both options.</p>
                      </div>
                      <span className={`text-[9px] font-semibold tracking-wider uppercase mt-3 self-start px-2 py-0.5 rounded ${activeFormat === "comparison" ? "bg-indigo-500/20 text-indigo-300" : "bg-slate-900 text-slate-500"}`}>
                        Side-by-Side
                      </span>
                    </div>

                    {/* SWOT Grid Card */}
                    <div
                      onClick={() => setActiveFormat("swot")}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                        activeFormat === "swot"
                          ? "bg-indigo-500/10 border-indigo-500 shadow-md text-white"
                          : "bg-slate-950 border-slate-800 hover:bg-slate-850 hover:border-slate-750 text-slate-300"
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Grid className="w-4 h-4 text-indigo-400" />
                          <h4 className="font-bold text-white text-xs">SWOT Grid</h4>
                        </div>
                        <p className="text-[10px] text-slate-400 leading-normal">Strategic analysis of internal & external trade-offs.</p>
                      </div>
                      <span className={`text-[9px] font-semibold tracking-wider uppercase mt-3 self-start px-2 py-0.5 rounded ${activeFormat === "swot" ? "bg-indigo-500/20 text-indigo-300" : "bg-slate-900 text-slate-500"}`}>
                        Strategic 2x2
                      </span>
                    </div>
                  </div>
                </div>

                {/* Render the selected active analysis format view */}
                {activeFormat === "proscons" && analysisResults.proscons && (
                  <ProsConsView data={analysisResults.proscons} />
                )}
                {activeFormat === "comparison" && analysisResults.comparison && (
                  <ComparisonView 
                    data={analysisResults.comparison} 
                    optionAName={smartNames.a}
                    optionBName={smartNames.b}
                  />
                )}
                {activeFormat === "swot" && analysisResults.swot && (
                  <SwotView data={analysisResults.swot} />
                )}
              </div>
            ) : null}
          </motion.div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-5 mt-6 text-center text-xs text-slate-500">
        <p>Made With ❤️ By <strong className="font-bold text-slate-300">M SAIF UD DIN</strong></p>
      </footer>
    </div>
  );
}
