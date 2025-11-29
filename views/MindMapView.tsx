import React, { useState, useEffect, useRef } from 'react';
import { generateMindMap } from '../services/geminiService';
import { LoadingSpinner } from '../components/LoadingSpinner';

declare global {
  interface Window {
    mermaid: any;
  }
}

export const MindMapView: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic) return;
    setLoading(true);
    setSvgContent(null);
    setError(null);
    
    try {
      const mermaidCode = await generateMindMap(topic);
      // Generate unique ID for the graph
      const id = `mermaid-${Date.now()}`;
      // Render SVG using global mermaid instance
      if (window.mermaid) {
        const { svg } = await window.mermaid.render(id, mermaidCode);
        setSvgContent(svg);
      } else {
        setError('Mermaid library not loaded');
      }
    } catch (err) {
      console.error(err);
      setError('Failed to generate visualization. Try a different topic.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-140px)] flex flex-col">
      <div className="glass-panel rounded-2xl p-6 mb-6 flex-shrink-0">
        <h2 className="text-3xl font-bold mb-6 flex items-center">
          <span className="bg-teal-500/20 text-teal-300 p-3 rounded-xl mr-4 text-2xl">🕸️</span>
          <span className="text-white">Topic Mind Mapper</span>
        </h2>
        <form onSubmit={handleGenerate} className="flex gap-4">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="flex-1 px-5 py-4 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-transparent text-white placeholder-gray-500 transition-all outline-none"
            placeholder="Enter a central topic (e.g., 'The Nervous System', 'React Hooks')..."
          />
          <button
            type="submit"
            disabled={loading || !topic}
            className="bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white font-bold px-8 py-4 rounded-xl shadow-lg transition-all disabled:opacity-50"
          >
            {loading ? 'Mapping...' : 'Generate Map'}
          </button>
        </form>
      </div>

      <div className="flex-1 glass-panel rounded-2xl p-4 overflow-hidden relative min-h-[400px]">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center z-10 bg-slate-900/50 backdrop-blur-sm">
            <LoadingSpinner />
          </div>
        )}
        
        {error && (
          <div className="absolute inset-0 flex items-center justify-center text-red-400">
            {error}
          </div>
        )}

        {!svgContent && !loading && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500">
            <div className="text-6xl mb-4 opacity-20">🕸️</div>
            <p>Enter a topic above to generate a visual knowledge graph.</p>
          </div>
        )}

        {svgContent && (
          <div 
            className="w-full h-full overflow-auto flex items-center justify-center p-4 bg-white/5 rounded-xl"
            dangerouslySetInnerHTML={{ __html: svgContent }} 
          />
        )}
      </div>
    </div>
  );
};