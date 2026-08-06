import { ShieldCheck, AlertTriangle, Lightbulb, AlertCircle, Compass } from "lucide-react";
import { motion } from "motion/react";

export default function SwotView({ data }) {
  return (
    <div className="space-y-8" id="swot-view-container">
      {/* Summary Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md"
        id="swot-summary-banner"
      >
        <div className="flex items-center gap-2 mb-3">
          <span className="p-2 bg-indigo-500/10 text-indigo-400 rounded-lg">
            <Compass className="w-5 h-5" />
          </span>
          <h3 className="font-semibold text-white text-lg">SWOT Strategic Summary</h3>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">{data.summary}</p>
      </motion.div>

      {/* 2x2 Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="swot-grid">
        {/* Strengths */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-emerald-500/5 border border-emerald-500/20 hover:border-emerald-500/40 rounded-2xl p-6 shadow-md transition-all"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <span className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h4 className="font-bold text-emerald-400 text-base">Strengths</h4>
              <p className="text-[10px] text-emerald-500 font-medium uppercase tracking-wider">Internal • Helpful</p>
            </div>
          </div>
          <ul className="space-y-4">
            {data.strengths.map((item, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full mt-1.5 shrink-0" />
                <div>
                  <h5 className="font-semibold text-white text-xs">{item.title}</h5>
                  <p className="text-slate-300 text-[11px] leading-normal mt-0.5">{item.description || item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Weaknesses */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-rose-500/5 border border-rose-500/20 hover:border-rose-500/40 rounded-2xl p-6 shadow-md transition-all"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <span className="p-2 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
              <AlertTriangle className="w-5 h-5" />
            </span>
            <div>
              <h4 className="font-bold text-rose-400 text-base">Weaknesses</h4>
              <p className="text-[10px] text-rose-500 font-medium uppercase tracking-wider">Internal • Harmful</p>
            </div>
          </div>
          <ul className="space-y-4">
            {data.weaknesses.map((item, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-1.5 h-1.5 bg-rose-500 rounded-full mt-1.5 shrink-0" />
                <div>
                  <h5 className="font-semibold text-white text-xs">{item.title}</h5>
                  <p className="text-slate-300 text-[11px] leading-normal mt-0.5">{item.description || item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Opportunities */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-cyan-500/5 border border-cyan-500/20 hover:border-cyan-500/40 rounded-2xl p-6 shadow-md transition-all"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <span className="p-2 bg-cyan-500/10 text-cyan-400 rounded-xl border border-cyan-500/20">
              <Lightbulb className="w-5 h-5" />
            </span>
            <div>
              <h4 className="font-bold text-cyan-400 text-base">Opportunities</h4>
              <p className="text-[10px] text-cyan-500 font-medium uppercase tracking-wider">External • Helpful</p>
            </div>
          </div>
          <ul className="space-y-4">
            {data.opportunities.map((item, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full mt-1.5 shrink-0" />
                <div>
                  <h5 className="font-semibold text-white text-xs">{item.title}</h5>
                  <p className="text-slate-300 text-[11px] leading-normal mt-0.5">{item.description || item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>

        {/* Threats */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-amber-500/5 border border-amber-500/20 hover:border-amber-500/40 rounded-2xl p-6 shadow-md transition-all"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <span className="p-2 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
              <AlertCircle className="w-5 h-5" />
            </span>
            <div>
              <h4 className="font-bold text-amber-400 text-base">Threats</h4>
              <p className="text-[10px] text-amber-500 font-medium uppercase tracking-wider">External • Harmful</p>
            </div>
          </div>
          <ul className="space-y-4">
            {data.threats.map((item, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 shrink-0" />
                <div>
                  <h5 className="font-semibold text-white text-xs">{item.title}</h5>
                  <p className="text-slate-300 text-[11px] leading-normal mt-0.5">{item.description || item.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Strategic Takeaway Card */}
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-indigo-950/40 text-white rounded-2xl p-6 shadow-md border border-indigo-500/20"
        id="swot-strategic-takeaway"
      >
        <div className="flex items-center gap-2 mb-2">
          <span className="p-1.5 bg-indigo-500/10 text-indigo-400 rounded-lg border border-indigo-500/20">
            <Compass className="w-4 h-4" />
          </span>
          <h4 className="font-bold text-indigo-300 text-sm">Actionable Strategic Advice</h4>
        </div>
        <p className="text-indigo-200 text-xs leading-relaxed">{data.strategicTakeaway}</p>
      </motion.div>
    </div>
  );
}
