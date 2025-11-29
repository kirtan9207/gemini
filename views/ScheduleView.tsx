import React, { useState } from 'react';
import { generateSchedule } from '../services/geminiService';
import { ScheduleData } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const ScheduleView: React.FC = () => {
  const [subjects, setSubjects] = useState('');
  const [hours, setHours] = useState(4);
  const [schedule, setSchedule] = useState<ScheduleData | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjects) return;
    setLoading(true);
    setSchedule(null);
    try {
      const subjectList = subjects.split(',').map(s => s.trim()).filter(s => s);
      const data = await generateSchedule(subjectList, hours);
      setSchedule(data);
    } catch (err) {
      alert("Failed to generate schedule");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="glass-panel rounded-2xl p-8">
        <h2 className="text-3xl font-bold mb-6 flex items-center">
          <span className="bg-amber-500/20 text-amber-300 p-3 rounded-xl mr-4 text-2xl">📅</span>
          <span className="text-white">Smart Study Planner</span>
        </h2>
        <form onSubmit={handleGenerate} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Subjects (comma separated)</label>
            <input
              type="text"
              value={subjects}
              onChange={(e) => setSubjects(e.target.value)}
              className="w-full px-5 py-4 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent text-white placeholder-gray-500 transition-all outline-none"
              placeholder="e.g. Math, Physics, History, Literature"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Study Duration: {hours} Hours</label>
            <input 
              type="range" 
              min="1" 
              max="12" 
              step="0.5"
              value={hours}
              onChange={(e) => setHours(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500 mt-3"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>1 hr</span>
              <span>12 hrs</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !subjects}
            className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-white font-bold py-4 rounded-xl shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? 'Designing Schedule...' : 'Create Study Plan'}
          </button>
        </form>
      </div>

      {loading && <LoadingSpinner />}

      {schedule && (
        <div className="space-y-6 animate-fade-in">
           {/* Tips Card */}
           <div className="glass-panel rounded-2xl p-6 border-l-4 border-amber-500 bg-amber-900/10">
              <h3 className="font-bold text-amber-300 mb-3 text-lg">AI Tips for this session</h3>
              <ul className="grid md:grid-cols-2 gap-2">
                {schedule.tips.map((tip, i) => (
                  <li key={i} className="flex items-start text-slate-300 text-sm">
                    <span className="text-amber-500 mr-2">•</span> {tip}
                  </li>
                ))}
              </ul>
           </div>

           {/* Timeline */}
           <div className="glass-panel rounded-2xl p-8 relative overflow-hidden">
             <div className="absolute top-0 left-8 bottom-0 w-px bg-slate-700/50"></div>
             <h3 className="text-2xl font-bold text-white mb-8 pl-4">{schedule.title}</h3>
             
             <div className="space-y-6">
               {schedule.blocks.map((block, idx) => (
                 <div key={idx} className="relative flex items-start pl-8 group">
                   {/* Dot */}
                   <div className={`absolute left-[31px] -translate-x-1/2 mt-1.5 w-4 h-4 rounded-full border-4 border-slate-900 z-10 ${
                     block.type === 'break' ? 'bg-green-500' : 
                     block.type === 'review' ? 'bg-purple-500' : 'bg-blue-500'
                   }`}></div>
                   
                   {/* Content */}
                   <div className="flex-1 bg-slate-800/50 rounded-xl p-4 border border-slate-700 hover:border-slate-600 transition-colors ml-4">
                     <div className="flex justify-between items-start mb-1">
                       <span className="font-mono text-sm text-slate-400 bg-slate-900 px-2 py-0.5 rounded">{block.time}</span>
                       <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                         block.type === 'break' ? 'bg-green-500/10 text-green-400' : 
                         block.type === 'review' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'
                       }`}>{block.type}</span>
                     </div>
                     <h4 className="text-lg font-bold text-white">{block.subject || block.activity}</h4>
                     {block.subject && <p className="text-slate-400 text-sm mt-1">{block.activity}</p>}
                   </div>
                 </div>
               ))}
             </div>
           </div>
        </div>
      )}
    </div>
  );
};