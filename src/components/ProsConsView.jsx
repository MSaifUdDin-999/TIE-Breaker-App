import { useState, useEffect } from "react";
import { ThumbsUp, ThumbsDown, Scale, SlidersHorizontal, Info, ChevronDown, ChevronUp } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function ProsConsView({ data }) {
  const [pros, setPros] = useState([]);
  const [cons, setCons] = useState([]);
  const [expandedItems, setExpandedItems] = useState({});

  // Reset local state weights when new data is loaded
  useEffect(() => {
    if (data) {
      setPros([...data.pros]);
      setCons([...data.cons]);
    }
  }, [data]);

  const toggleExpand = (key) => {
    setExpandedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleProWeightChange = (index, newWeight) => {
    const updated = [...pros];
    updated[index].weight = newWeight;
    setPros(updated);
  };

  const handleConWeightChange = (index, newWeight) => {
    const updated = [...cons];
    updated[index].weight = newWeight;
    setCons(updated);
  };

  // Compute Personalized Score
  const totalProsWeight = pros.reduce((sum, item) => sum + item.weight, 0);
  const totalConsWeight = cons.reduce((sum, item) => sum + item.weight, 0);
  const totalWeight = totalProsWeight + totalConsWeight;
  const personalizedScore = totalWeight > 0 
    ? Math.round((totalProsWeight / totalWeight) * 100) 
    : 50;

  // Score description labels
  const getScoreLabel = (score) => {
    if (score >= 80) return { text: "Strongly Favorable", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/25" };
    if (score >= 60) return { text: "Leans Yes / Favorable", color: "text-teal-400 bg-teal-500/10 border-teal-500/25" };
    if (score >= 40) return { text: "Highly Split / Balanced", color: "text-amber-400 bg-amber-500/10 border-amber-500/25" };
    if (score >= 20) return { text: "Leans No / Unfavorable", color: "text-orange-400 bg-orange-500/10 border-orange-500/25" };
    return { text: "Strongly Unfavorable", color: "text-rose-400 bg-rose-500/10 border-rose-500/25" };
  };

  const rawScore = data.score ?? data.overallScore ?? 50;
  const currentLabel = getScoreLabel(personalizedScore);
  const originalLabel = getScoreLabel(rawScore);

  return (
    <div className="space-y-8" id="pros-cons-view-container">
      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recommendation Card */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col justify-between"
          id="pc-recommendation-card"
        >
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
                <Scale className="w-5 h-5" />
              </span>
              <h3 className="font-semibold text-white text-lg">AI Smart Summary</h3>
            </div>
            <p className="text-slate-300 text-sm leading-relaxed mb-4">{data.summary}</p>
          </div>
          <div className="bg-indigo-500/10 rounded-xl p-4 border border-indigo-500/20">
            <h4 className="font-semibold text-indigo-400 text-xs uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-indigo-400" /> Recommended Directive
            </h4>
            <p className="text-indigo-200 text-sm font-medium">{data.recommendation}</p>
          </div>
        </motion.div>

        {/* Dynamic Interactive Gauge Card */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md flex flex-col justify-between"
          id="pc-gauge-card"
        >
          <div>
            <h3 className="font-semibold text-white text-lg mb-4 flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-indigo-400" />
              Tiebreaker Index
            </h3>
            
            {/* Double Gauge comparison */}
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-end mb-1">
                  <span className="text-xs text-slate-400 font-medium">Original AI Evaluation Score</span>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${originalLabel.color}`}>
                    {rawScore}% - {data.scoreLabel || "Evaluated Score"}
                  </span>
                </div>
                <div className="h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                  <div 
                    className="h-full bg-slate-600 rounded-full transition-all duration-500"
                    style={{ width: `${rawScore}%` }}
                  />
                </div>
              </div>

              <div className="bg-slate-950/40 rounded-xl p-4 border border-slate-850">
                <div className="flex justify-between items-end mb-1.5">
                  <span className="text-xs text-slate-300 font-semibold flex items-center gap-1">
                    Your Adjusted Priority Score
                  </span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${currentLabel.color}`}>
                    {personalizedScore}% - {currentLabel.text}
                  </span>
                </div>
                <div className="h-4 bg-slate-950 rounded-full overflow-hidden mb-2 border border-slate-850">
                  <motion.div 
                    className={`h-full rounded-full transition-all duration-300 ${
                      personalizedScore >= 60 ? "bg-emerald-500" :
                      personalizedScore >= 40 ? "bg-amber-500" : "bg-rose-500"
                    }`}
                    style={{ width: `${personalizedScore}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 leading-normal">
                  💡 Move the sliders on the pros and cons lists below to customize item importance weights. Your personalized score recalibrates automatically.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Main Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pros Section */}
        <div className="space-y-4" id="pros-section">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg border border-emerald-500/20">
              <ThumbsUp className="w-4 h-4" />
            </span>
            <h3 className="font-semibold text-white text-base">Pros / Advantages</h3>
            <span className="ml-auto text-xs bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-500/20 font-medium">
              {pros.length} items
            </span>
          </div>

          <div className="space-y-3">
            {pros.map((pro, index) => {
              const itemKey = `pro-${index}`;
              const isExpanded = expandedItems[itemKey];

              return (
                <div 
                  key={itemKey}
                  className="bg-slate-900 border border-slate-800 rounded-xl shadow-md hover:border-emerald-550 transition-all overflow-hidden"
                >
                  {/* Header row */}
                  <div 
                    className="p-4 flex items-start gap-3 cursor-pointer select-none"
                    onClick={() => toggleExpand(itemKey)}
                  >
                    <span className="mt-1 text-emerald-400 text-sm font-semibold">+{pro.weight}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs bg-slate-950 text-slate-400 border border-slate-850 px-2 py-0.5 rounded font-medium">
                          {pro.category}
                        </span>
                      </div>
                      <h4 className="font-medium text-white text-sm mt-1">{pro.text}</h4>
                    </div>
                    <button className="text-slate-500 hover:text-slate-300 transition-colors">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Weight slider & explanation */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-slate-800 bg-slate-950/40 p-4 space-y-4 text-xs"
                      >
                        <p className="text-slate-300 leading-relaxed">{pro.description}</p>
                        
                        {/* Dynamic Slider */}
                        <div className="pt-2 border-t border-slate-800">
                          <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                            <span>Adjust Importance</span>
                            <span className="font-semibold text-white">Weight: {pro.weight}/5</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] text-slate-500">Low</span>
                            <input 
                              type="range" 
                              min="1" 
                              max="5" 
                              value={pro.weight} 
                              onChange={(e) => handleProWeightChange(index, parseInt(e.target.value))}
                              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                              onClick={(e) => e.stopPropagation()}
                            />
                            <span className="text-[10px] text-slate-500">Critical</span>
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

        {/* Cons Section */}
        <div className="space-y-4" id="cons-section">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
            <span className="p-1.5 bg-rose-500/10 text-rose-400 rounded-lg border border-rose-500/20">
              <ThumbsDown className="w-4 h-4" />
            </span>
            <h3 className="font-semibold text-white text-base">Cons / Disadvantages</h3>
            <span className="ml-auto text-xs bg-rose-500/10 text-rose-400 px-2.5 py-0.5 rounded-full border border-rose-500/20 font-medium">
              {cons.length} items
            </span>
          </div>

          <div className="space-y-3">
            {cons.map((con, index) => {
              const itemKey = `con-${index}`;
              const isExpanded = expandedItems[itemKey];

              return (
                <div 
                  key={itemKey}
                  className="bg-slate-900 border border-slate-800 rounded-xl shadow-md hover:border-rose-550 transition-all overflow-hidden"
                >
                  {/* Header row */}
                  <div 
                    className="p-4 flex items-start gap-3 cursor-pointer select-none"
                    onClick={() => toggleExpand(itemKey)}
                  >
                    <span className="mt-1 text-rose-400 text-sm font-semibold">-{con.weight}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs bg-slate-950 text-slate-400 border border-slate-850 px-2 py-0.5 rounded font-medium">
                          {con.category}
                        </span>
                      </div>
                      <h4 className="font-medium text-white text-sm mt-1">{con.text}</h4>
                    </div>
                    <button className="text-slate-500 hover:text-slate-300 transition-colors">
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Weight slider & explanation */}
                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="border-t border-slate-800 bg-slate-950/40 p-4 space-y-4 text-xs"
                      >
                        <p className="text-slate-300 leading-relaxed">{con.description}</p>
                        
                        {/* Dynamic Slider */}
                        <div className="pt-2 border-t border-slate-800">
                          <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                            <span>Adjust Importance</span>
                            <span className="font-semibold text-white">Weight: {con.weight}/5</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-[10px] text-slate-500">Low</span>
                            <input 
                              type="range" 
                              min="1" 
                              max="5" 
                              value={con.weight} 
                              onChange={(e) => handleConWeightChange(index, parseInt(e.target.value))}
                              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
                              onClick={(e) => e.stopPropagation()}
                            />
                            <span className="text-[10px] text-slate-500">Critical</span>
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
    </div>
  );
}
