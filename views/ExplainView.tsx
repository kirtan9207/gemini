import React, { useState } from 'react';
import { explainTopic } from '../services/geminiService';
import { StudentLevel } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const ExplainView: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [level, setLevel] = useState<StudentLevel>(StudentLevel.Intermediate);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleExplain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await explainTopic(topic, level);
      setResult(data);
    } catch (err) {
      alert("Failed to get explanation");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="glass-panel rounded-2xl p-8 mb-8">
        <h2 className="text-3xl font-bold mb-6 flex items-center">
          <span className="bg-indigo-500/20 text-indigo-300 p-3 rounded-xl mr-4 text-2xl">📚</span>
          <span className="text-white">Explain a Concept</span>
        </h2>
        <form onSubmit={handleExplain} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">What do you want to learn?</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-5 py-4 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-white placeholder-gray-500 transition-all outline-none"
              placeholder="e.g., Photosynthesis, String Theory, The French Revolution..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Depth Level</label>
            <div className="grid grid-cols-3 gap-4">
              {Object.values(StudentLevel).map((l) => (
                <label key={l} className={`cursor-pointer group relative`}>
                  <input
                    type="radio"
                    name="level"
                    value={l}
                    checked={level === l}
                    onChange={() => setLevel(l)}
                    className="hidden"
                  />
                  <div className={`text-center py-3 px-4 rounded-xl border transition-all duration-200 ${level === l 
                    ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.3)]' 
                    : 'bg-slate-800/50 border-slate-700 text-gray-400 hover:border-slate-500 hover:bg-slate-800'}`}>
                    {l}
                  </div>
                </label>
              ))}
            </div>
          </div>
          <button
            type="submit"
            disabled={loading || !topic}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg hover:shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5"
          >
            {loading ? 'Analyzing...' : 'Generate Explanation'}
          </button>
        </form>
      </div>

      {loading && <LoadingSpinner />}

      {result && (
        <div className="glass-panel rounded-2xl p-8 animate-fade-in border-t-4 border-indigo-500">
          <h3 className="text-xl font-bold text-indigo-300 mb-4">AI Explanation</h3>
          <div className="prose prose-invert prose-lg max-w-none text-gray-300 leading-relaxed whitespace-pre-wrap">
            {result}
          </div>
        </div>
      )}
    </div>
  );
};