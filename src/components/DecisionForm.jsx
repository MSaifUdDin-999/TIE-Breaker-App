import React, { useState } from "react";
import { Sparkles, ArrowRight, Compass, Target, Shield, Zap } from "lucide-react";
import { getSmartOptionNames } from "../utils.js";

export default function DecisionForm({ onAnalyze, isLoading }) {
  const [decision, setDecision] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [persona, setPersona] = useState("Balanced");
  const [userEditedA, setUserEditedA] = useState(false);
  const [userEditedB, setUserEditedB] = useState(false);

  // Mindset Lenses (Image 3)
  const lenses = [
    {
      id: "Balanced",
      label: "Balanced",
      subtitle: "Stability with smart flexibility",
      icon: Compass,
      color: "text-blue-400",
      activeBorder: "border-indigo-500 bg-indigo-500/10"
    },
    {
      id: "Growth Focus",
      label: "Growth Focus",
      subtitle: "Upside & long-term opportunity",
      icon: Target,
      color: "text-emerald-400",
      activeBorder: "border-emerald-500 bg-emerald-500/10"
    },
    {
      id: "Risk-Averse",
      label: "Risk-Averse",
      subtitle: "Stability & downside protection",
      icon: Shield,
      color: "text-rose-400",
      activeBorder: "border-rose-500 bg-rose-500/10"
    },
    {
      id: "Fast Execution",
      label: "Fast Execution",
      subtitle: "Prioritize immediate feasibility",
      icon: Zap,
      color: "text-amber-400",
      activeBorder: "border-amber-500 bg-amber-500/10"
    }
  ];

  // Quick start presets
  const templates = [
    {
      label: "🚗 EV vs Hybrid Gas",
      question: "Should I buy an Electric Vehicle or a Gasoline Hybrid car?",
      optionA: "All-Electric Tesla/Leaf",
      optionB: "Gas Hybrid Toyota Prius",
      persona: "Balanced"
    },
    {
      label: "🚀 Launch a Startup",
      question: "Should I quit my stable 9-to-5 job to build my own startup company?",
      optionA: "Quit job & build startup full-time",
      optionB: "Stay at stable 9-to-5 corporate job",
      persona: "Growth Focus"
    },
    {
      label: "🌆 Relocate to Chicago",
      question: "Should I accept the relocation offer and move to Chicago?",
      optionA: "Move to Chicago for new job",
      optionB: "Stay in current city & current job",
      persona: "Risk-Averse"
    },
    {
      label: "📈 Study AI or MBA",
      question: "Should I pursue a specialized Master's in Artificial Intelligence or an MBA?",
      optionA: "MS in Artificial Intelligence",
      optionB: "Traditional MBA Degree",
      persona: "Fast Execution"
    }
  ];

  const applyTemplate = (tpl) => {
    setDecision(tpl.question);
    setOptionA(tpl.optionA);
    setOptionB(tpl.optionB);
    setPersona(tpl.persona || "Balanced");
    setUserEditedA(false);
    setUserEditedB(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    let finalDecision = decision.trim();
    const finalOptionA = optionA.trim() || "Option A";
    const finalOptionB = optionB.trim() || "Option B";

    if (!finalDecision) {
      if (optionA.trim() && optionB.trim()) {
        finalDecision = `Should I choose ${optionA.trim()} or ${optionB.trim()}?`;
      } else {
        return;
      }
    }

    onAnalyze({
      decision: finalDecision,
      optionA: finalOptionA,
      optionB: finalOptionB,
      persona
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-md space-y-6" id="decision-form-container">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="font-bold text-white text-lg flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          Setup Your Decision
        </h3>
        <p className="text-slate-400 text-xs mt-1">Provide details of your choice and configure how Gemini AI should evaluate it.</p>
      </div>

      {/* Quick Presets */}
      <div className="space-y-2">
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">Quick Presets</span>
        <div className="flex gap-2 flex-wrap" id="templates-grid">
          {templates.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              disabled={isLoading}
              onClick={() => applyTemplate(tpl)}
              className="text-xs bg-slate-950 hover:bg-indigo-500/10 hover:text-indigo-300 hover:border-indigo-500/30 border border-slate-800 px-3.5 py-2 rounded-xl font-medium transition-all text-slate-300 cursor-pointer disabled:opacity-50"
            >
              {tpl.label}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Decision Question */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-300 flex justify-between">
            <span>1. What decision are you facing?</span>
            <span className="text-[10px] text-slate-500 font-normal">Your Dilemma Question</span>
          </label>
          <textarea
            required={!(optionA.trim() && optionB.trim())}
            disabled={isLoading}
            value={decision}
            onChange={(e) => {
              const val = e.target.value;
              setDecision(val);
              
              // Dynamic auto-adjustment from input text
              const parsed = getSmartOptionNames(val, "", "");
              
              if (!userEditedA) {
                if (parsed.a && parsed.a !== "Option A") {
                  setOptionA(parsed.a);
                } else {
                  setOptionA("");
                }
              }
              if (!userEditedB) {
                if (parsed.b && parsed.b !== "Option B") {
                  setOptionB(parsed.b);
                } else {
                  setOptionB("");
                }
              }
            }}
            rows={2}
            className="w-full text-sm bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all resize-none"
            placeholder="e.g. Should I accept the job offer and move to Chicago?"
          />
        </div>

        {/* Step 2: The Two Options (Choice A vs Choice B) */}
        <div className="space-y-3 bg-slate-950/45 p-4 rounded-xl border border-slate-850">
          <div>
            <span className="text-xs font-semibold text-slate-200 block">2. Name your options (Optional)</span>
            <p className="text-[10px] text-slate-400 mt-0.5 leading-normal">
              Compare two paths or let Gemini automatically evaluate them for you.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block">
                Option A (First Choice)
              </label>
              <input
                type="text"
                disabled={isLoading}
                value={optionA}
                onChange={(e) => {
                  const val = e.target.value;
                  setOptionA(val);
                  if (val === "") {
                    setUserEditedA(false);
                    const parsed = getSmartOptionNames(decision, "", "");
                    if (parsed.a && parsed.a !== "Option A") {
                      setOptionA(parsed.a);
                    }
                  } else {
                    setUserEditedA(true);
                  }
                }}
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-all"
                placeholder="e.g. All-Electric Tesla/Leaf"
              />
              <span className="text-[9px] text-slate-500 block leading-tight">
                First alternative or course of action.
              </span>
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-violet-400 uppercase tracking-wider block">
                Option B (Second Choice)
              </label>
              <input
                type="text"
                disabled={isLoading}
                value={optionB}
                onChange={(e) => {
                  const val = e.target.value;
                  setOptionB(val);
                  if (val === "") {
                    setUserEditedB(false);
                    const parsed = getSmartOptionNames(decision, "", "");
                    if (parsed.b && parsed.b !== "Option B") {
                      setOptionB(parsed.b);
                    }
                  } else {
                    setUserEditedB(true);
                  }
                }}
                className="w-full text-xs bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition-all"
                placeholder="e.g. Gas Hybrid Toyota Prius"
              />
              <span className="text-[9px] text-slate-500 block leading-tight">
                Second alternative or alternative choice.
              </span>
            </div>
          </div>
        </div>

        {/* Step 3: Evaluation Lens / Mindset (Image 3) */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-slate-300 block">3. Evaluation Lens / Mindset</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" id="mindset-cards-grid">
            {lenses.map((lens) => {
              const Icon = lens.icon;
              const isSelected = persona === lens.id;
              return (
                <div
                  key={lens.id}
                  onClick={() => !isLoading && setPersona(lens.id)}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                    isSelected
                      ? `${lens.activeBorder} shadow-md text-white`
                      : "bg-slate-950 border-slate-800 hover:bg-slate-900 hover:border-slate-750 text-slate-300"
                  }`}
                >
                  <div className="space-y-2">
                    <div className={`p-2 rounded-lg bg-slate-900 border border-slate-800 w-fit ${lens.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <h4 className="font-bold text-white text-xs">{lens.label}</h4>
                    <p className="text-[10px] text-slate-400 leading-normal">{lens.subtitle}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          disabled={isLoading || (!decision.trim() && !(optionA.trim() && optionB.trim()))}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md hover:shadow-indigo-900/20 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <span>Analyzing Decision...</span>
            </div>
          ) : (
            <>
              <span>Analyze Decision with Gemini</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}

