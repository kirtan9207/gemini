
import React, { useEffect, useState } from 'react';
import { getStats } from '../services/storageService';
import { generateProgressReport } from '../services/geminiService';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const AnalyticsView: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [aiReport, setAiReport] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      const data = getStats();
      setStats(data);
      
      try {
        const report = await generateProgressReport(data);
        setAiReport(report);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (!stats) return <div>No data found.</div>;

  // --- Graph Helpers ---
  
  // Line Chart: Score History
  const renderTrendLine = () => {
    const history = [...stats.recentHistory].reverse(); // Oldest to newest
    if (history.length < 2) return <div className="text-slate-500 h-full flex items-center justify-center">Not enough data for trend line</div>;

    const width = 600;
    const height = 200;
    const padding = 20;
    
    const points = history.map((rec: any, i: number) => {
      const x = padding + (i / (history.length - 1)) * (width - 2 * padding);
      const y = height - padding - (rec.score / 100) * (height - 2 * padding);
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
        {/* Grid lines */}
        <line x1={padding} y1={padding} x2={width-padding} y2={padding} stroke="#334155" strokeDasharray="4" />
        <line x1={padding} y1={height/2} x2={width-padding} y2={height/2} stroke="#334155" strokeDasharray="4" />
        <line x1={padding} y1={height-padding} x2={width-padding} y2={height-padding} stroke="#334155" strokeDasharray="4" />
        
        {/* Line */}
        <polyline
          points={points}
          fill="none"
          stroke="#06b6d4" // Cyan-500
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        
        {/* Dots */}
        {history.map((rec: any, i: number) => {
          const x = padding + (i / (history.length - 1)) * (width - 2 * padding);
          const y = height - padding - (rec.score / 100) * (height - 2 * padding);
          return (
             <g key={i} className="group">
                <circle cx={x} cy={y} r="6" fill="#020617" stroke="#06b6d4" strokeWidth="2" />
                {/* Tooltip */}
                <foreignObject x={x - 50} y={y - 50} width="100" height="40" className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                  <div className="bg-slate-800 text-xs text-white p-2 rounded shadow-lg text-center border border-slate-700">
                    {rec.topic}: {rec.score}%
                  </div>
                </foreignObject>
             </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-end mb-4">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">My Learning Journey</h2>
          <p className="text-slate-400">Track your progress, scores, and mastery.</p>
        </div>
        <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 border border-indigo-500/30 px-6 py-2 rounded-full mt-4 md:mt-0">
          <span className="text-indigo-400 font-bold">🔥 Streak: {stats.streak} Days</span>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border-b-4 border-cyan-500">
           <div className="text-sm text-slate-400 uppercase tracking-wider mb-1">Average Score</div>
           <div className="text-4xl font-bold text-white">{stats.avgScore}%</div>
           <div className="text-xs text-cyan-400 mt-2">Across all subjects</div>
        </div>
        <div className="glass-panel p-6 rounded-2xl border-b-4 border-purple-500">
           <div className="text-sm text-slate-400 uppercase tracking-wider mb-1">Sessions Completed</div>
           <div className="text-4xl font-bold text-white">{stats.totalSessions}</div>
           <div className="text-xs text-purple-400 mt-2">Quizzes & Assignments</div>
        </div>
        <div className="glass-panel p-6 rounded-2xl border-b-4 border-emerald-500">
           <div className="text-sm text-slate-400 uppercase tracking-wider mb-1">Strongest Subject</div>
           <div className="text-3xl font-bold text-white truncate">
             {stats.topicPerformance[0]?.topic || 'N/A'}
           </div>
           <div className="text-xs text-emerald-400 mt-2">Based on proficiency</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Main Graph: Performance Trend */}
        <div className="lg:col-span-2 glass-panel p-8 rounded-2xl">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center">
            <span className="w-8 h-8 rounded-lg bg-cyan-900/50 flex items-center justify-center mr-3 text-cyan-400">📈</span>
            Performance Trend
          </h3>
          <div className="h-64 w-full">
            {renderTrendLine()}
          </div>
          <div className="flex justify-between text-xs text-slate-500 mt-4 px-2">
            <span>Past Sessions</span>
            <span>Recent</span>
          </div>
        </div>

        {/* Topic Breakdown Bar Chart */}
        <div className="glass-panel p-8 rounded-2xl">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center">
            <span className="w-8 h-8 rounded-lg bg-purple-900/50 flex items-center justify-center mr-3 text-purple-400">📊</span>
            Subject Mastery
          </h3>
          <div className="space-y-4">
            {stats.topicPerformance.slice(0, 5).map((t: any, idx: number) => (
              <div key={idx}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-300 font-medium">{t.topic}</span>
                  <span className="text-white font-bold">{t.avg}%</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-1000 ${
                      t.avg >= 80 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' :
                      t.avg >= 60 ? 'bg-gradient-to-r from-yellow-500 to-orange-400' :
                      'bg-gradient-to-r from-red-500 to-pink-500'
                    }`}
                    style={{ width: `${t.avg}%` }}
                  ></div>
                </div>
              </div>
            ))}
            {stats.topicPerformance.length === 0 && (
              <div className="text-center text-slate-500 py-10">No subjects studied yet.</div>
            )}
          </div>
        </div>

      </div>

      {/* AI Insight Card */}
      <div className="glass-panel p-8 rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-900/10 to-transparent">
         <h3 className="text-lg font-bold text-indigo-300 mb-3 flex items-center">
           <span className="mr-2 text-2xl">🤖</span> AI Tutor Insight
         </h3>
         <div className="prose prose-invert max-w-none">
           <p className="text-slate-300 text-lg italic leading-relaxed">
             "{aiReport}"
           </p>
         </div>
      </div>

    </div>
  );
};
