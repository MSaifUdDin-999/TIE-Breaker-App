import React, { useState, useEffect } from "react";
import { Star, ShieldCheck, Award, Info, ChevronDown, ChevronUp, Check } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function ComparisonView({ data, optionAName, optionBName }) {
  const [expandedCriteria, setExpandedCriteria] = useState({});
  const [customWeights, setCustomWeights] = useState({});
  const [customWinner, setCustomWinner] = useState(null);

  // Initialize custom weights from data criteria
  useEffect(() => {
    if (data && data.criteria) {
      const initialWeights = {};
      data.criteria.forEach((item) => {
        initialWeights[item.name] = item.importance;
      });
      setCustomWeights(initialWeights);
      setCustomWinner(null); // Reset custom override on new data loading
    }
  }, [data]);

  const toggleExpand = (name) => {
    setExpandedCriteria((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handleImportanceChange = (index, value) => {
    const item = data.criteria[index];
    setCustomWeights((prev) => ({ ...prev, [item.name]: value }));
  };

  const criteria = data.criteria || [];

  // Compute overall scores using updated priority custom weights
  let calculatedOptionAScore = 50;
  let calculatedOptionBScore = 50;

  const totalWeightedPossible = criteria.reduce((sum, item) => {
    const currentWeight = customWeights[item.name] !== undefined ? customWeights[item.name] : item.importance;
    return sum + (currentWeight * 5); // Rating out of 5
  }, 0);

  if (totalWeightedPossible > 0) {
    const totalWeightedA = criteria.reduce((sum, item) => {
      const currentWeight = customWeights[item.name] !== undefined ? customWeights[item.name] : (item.importance || 3);
      const scoreA = item.optionA?.score ?? item.optionAScore ?? 3;
      return sum + (currentWeight * scoreA);
    }, 0);

    const totalWeightedB = criteria.reduce((sum, item) => {
      const currentWeight = customWeights[item.name] !== undefined ? customWeights[item.name] : (item.importance || 3);
      const scoreB = item.optionB?.score ?? item.optionBScore ?? 3;
      return sum + (currentWeight * scoreB);
    }, 0);

    calculatedOptionAScore = Math.round((totalWeightedA / totalWeightedPossible) * 100);
    calculatedOptionBScore = Math.round((totalWeightedB / totalWeightedPossible) * 100);
  }

  // Determine final calculated winner
  const computedWinner = calculatedOptionAScore > calculatedOptionBScore 
    ? (optionAName || "Option A")
    : calculatedOptionBScore > calculatedOptionAScore 
      ? (optionBName || "Option B")
      : "Tie";

  const finalWinner = customWinner || computedWinner;

  return (
    <div className="space-y-8" id="comparison-view-container">
      {/* Overview summaries side by side or customized weights results */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recommendation Directive */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col justify-between"
          id="comp-recommendation-card"
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                <Award className="w-5 h-5" />
              </span>
              <h3 className="font-semibold text-white text-lg">Comparative Overview</h3>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed mb-4">{data.summary}</p>
          </div>
          <div className="bg-indigo-500/10 rounded-xl p-4 border border-indigo-500/20">
            <h4 className="font-semibold text-indigo-400 text-xs uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-indigo-400" /> Best Path Recommendation
            </h4>
            <p className="text-indigo-200 text-sm font-medium">{data.recommendation}</p>
          </div>
        </motion.div>

        {/* Dynamic Recalculated Score Matchup Card */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col justify-between"
          id="comp-matchup-card"
        >
          <div>
            <h3 className="font-semibold text-white text-lg mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-400" />
              Tiebreaker Matchup
            </h3>

            <div className="space-y-4">
              {/* Option A Matchup Card */}
              <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
                <div className="flex justify-between text-xs font-semibold text-indigo-300 mb-1">
                  <span className="truncate flex-1 pr-2">{optionAName || "Option A"}</span>
                  <span>{calculatedOptionAScore}%</span>
                </div>
                <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                  <div 
                    className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                    style={{ width: `${calculatedOptionAScore}%` }}
                  />
                </div>
              </div>

              {/* Option B Matchup Card */}
              <div className="p-3 bg-violet-500/10 border border-violet-500/20 rounded-xl">
                <div className="flex justify-between text-xs font-semibold text-violet-300 mb-1">
                   <span className="truncate flex-1 pr-2">{optionBName || "Option B"}</span>
                  <span>{calculatedOptionBScore}%</span>
                </div>
                <div className="h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                  <div 
                    className="h-full bg-violet-500 rounded-full transition-all duration-300"
                    style={{ width: `${calculatedOptionBScore}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs mt-4">
            <span className="text-slate-400 font-medium">Calculated Winner:</span>
            <span className="text-indigo-400 font-bold bg-indigo-500/10 px-3.5 py-1.5 rounded-xl border border-indigo-500/20">
              🏆 {computedWinner}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Main Criteria Comparison */}
      <div className="bg-slate-900 border border-slate-850 rounded-2xl p-6 shadow-sm space-y-4" id="criteria-section">
        <h3 className="font-bold text-white text-base">
          Comparison Metrics
        </h3>

        {/* Desktop Header for Column Aligment */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 border-b border-slate-800/40 text-[10px] uppercase font-bold tracking-wider text-slate-500 mb-2">
          <div className="col-span-4">Metric / Dimension</div>
          <div className="col-span-3">Importance</div>
          <div className="col-span-2 text-indigo-400 truncate">{optionAName || "Option A"} Rating</div>
          <div className="col-span-2 text-violet-400 truncate">{optionBName || "Option B"} Rating</div>
          <div className="col-span-1"></div>
        </div>

        <div className="space-y-4">
          {criteria.map((item, index) => {
            const isExpanded = expandedCriteria[item.name];
            const currentImportance = customWeights[item.name] !== undefined ? customWeights[item.name] : item.importance;

            return (
              <div 
                key={item.name} 
                className="bg-slate-950 border border-slate-850 rounded-xl overflow-hidden transition-all duration-250 hover:border-slate-750"
              >
                {/* Accordion Trigger */}
                <div 
                  className="p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center cursor-pointer select-none"
                  onClick={() => toggleExpand(item.name)}
                >
                  {/* Criterion Title */}
                  <div className="md:col-span-4 space-y-0.5">
                    <h4 className="font-bold text-white text-xs sm:text-sm">{item.name}</h4>
                    <p className="text-[11px] text-slate-500 truncate max-w-sm">{item.description}</p>
                  </div>

                  {/* Importance Weight */}
                  <div className="md:col-span-3 flex items-center gap-1.5">
                    <span className="text-[10px] text-slate-400 font-medium md:hidden">Importance:</span>
                    <span className="text-xs bg-slate-900 border border-slate-800 text-slate-300 font-semibold px-2 py-0.5 rounded-lg">
                      {currentImportance}/5
                    </span>
                  </div>

                  {/* Option A Rating */}
                  <div className="md:col-span-2 flex items-center gap-2">
                    <span className="text-[10px] text-indigo-400 font-bold md:hidden uppercase tracking-wider">{optionAName || "Option A"}:</span>
                    <div className="flex items-center gap-1">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((s) => {
                          const scoreA = item.optionA?.score ?? item.optionAScore ?? 3;
                          return (
                            <Star 
                              key={s} 
                              className={`w-3 h-3 ${s <= scoreA ? "text-indigo-400 fill-indigo-400/80" : "text-slate-800"}`} 
                            />
                          );
                        })}
                      </div>
                      <span className="text-[10px] text-indigo-300 font-medium capitalize">{item.optionA?.rating || item.ratingBadge || "Moderate"}</span>
                    </div>
                  </div>

                  {/* Option B Rating */}
                  <div className="md:col-span-2 flex items-center gap-2">
                    <span className="text-[10px] text-violet-400 font-bold md:hidden uppercase tracking-wider">{optionBName || "Option B"}:</span>
                    <div className="flex items-center gap-1">
                      <div className="flex">
                        {[1, 2, 3, 4, 5].map((s) => {
                          const scoreB = item.optionB?.score ?? item.optionBScore ?? 3;
                          return (
                            <Star 
                              key={s} 
                              className={`w-3 h-3 ${s <= scoreB ? "text-violet-400 fill-violet-400/80" : "text-slate-800"}`} 
                            />
                          );
                        })}
                      </div>
                      <span className="text-[10px] text-violet-300 font-medium capitalize">{item.optionB?.rating || "Moderate"}</span>
                    </div>
                  </div>

                  {/* Expanded chevron indicator */}
                  <div className="md:col-span-1 justify-self-end text-slate-500">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>

                {/* Criterion Details Panel */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="border-t border-slate-850 p-4 space-y-4 bg-slate-900/10"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        {/* Option A specific explanation */}
                        <div className="space-y-1 bg-slate-900/40 p-3 rounded-lg border border-slate-850">
                          <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
                            {optionAName || "Option A"} Analysis
                          </span>
                          <p className="text-slate-300 leading-relaxed font-medium">{item.optionA?.details || item.details || "Solid performance across criteria."}</p>
                        </div>

                        {/* Option B specific explanation */}
                        <div className="space-y-1 bg-slate-900/40 p-3 rounded-lg border border-slate-850">
                          <span className="text-[10px] uppercase font-bold text-violet-400 tracking-wider">
                            {optionBName || "Option B"} Analysis
                          </span>
                          <p className="text-slate-300 leading-relaxed font-medium">{item.optionB?.details || "Alternative performance profile."}</p>
                        </div>
                      </div>

                      {/* Attribute POV takeaway summary instead of confusing slider */}
                      <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-300">POV Focus:</span>
                          <span className="text-xs text-slate-400">
                            Which option performs better for <span className="text-white font-medium">{item.name}</span>?
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {(item.optionA?.score ?? item.optionAScore ?? 3) > (item.optionB?.score ?? item.optionBScore ?? 3) ? (
                            <span className="text-xs font-bold px-3 py-1.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-lg flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5 animate-pulse" /> Preferred: {optionAName || "Option A"}
                            </span>
                          ) : (item.optionB?.score ?? item.optionBScore ?? 3) > (item.optionA?.score ?? item.optionAScore ?? 3) ? (
                            <span className="text-xs font-bold px-3 py-1.5 bg-violet-500/10 text-violet-400 border border-violet-500/20 rounded-lg flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5 animate-pulse" /> Preferred: {optionBName || "Option B"}
                            </span>
                          ) : (
                            <span className="text-xs font-bold px-3 py-1.5 bg-slate-800 text-slate-300 border border-slate-700 rounded-lg">
                              ⚖️ Balanced / Tied
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
