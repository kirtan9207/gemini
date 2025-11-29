import React, { useState } from 'react';
import { solveFromImage } from '../services/geminiService';
import { VisionResponse } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const VisionView: React.FC = () => {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<VisionResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(file);
      setResult(null); // Reset result
    }
  };

  const handleSolve = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const data = await solveFromImage(image);
      setResult(data);
    } catch (err) {
      alert("Failed to process image");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="glass-panel rounded-2xl p-8 mb-8">
        <h2 className="text-3xl font-bold mb-4 flex items-center">
          <span className="bg-blue-500/20 text-blue-300 p-3 rounded-xl mr-4 text-2xl">📷</span>
          <span className="text-white">Visual Solver</span>
        </h2>
        <p className="text-slate-400 mb-8">Upload a photo of any math problem, diagram, or text. The AI will analyze it pixel-by-pixel.</p>
        
        <div className="border-2 border-dashed border-slate-700 rounded-2xl p-10 text-center hover:bg-slate-800/50 hover:border-blue-500/50 transition-all cursor-pointer relative group">
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
            id="file-upload"
          />
          <div className="flex flex-col items-center">
            {preview ? (
              <div className="relative">
                <img src={preview} alt="Preview" className="max-h-80 rounded-lg shadow-2xl border border-slate-600" />
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                  <span className="text-white font-medium">Click to change</span>
                </div>
              </div>
            ) : (
              <>
                <div className="h-20 w-20 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform">
                  <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
                <span className="text-blue-300 font-medium text-lg">Drop image or click to upload</span>
                <span className="text-slate-500 text-sm mt-2">Supports JPG, PNG, WEBP</span>
              </>
            )}
          </div>
        </div>

        {image && (
          <button
            onClick={handleSolve}
            disabled={loading}
            className="w-full mt-8 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50"
          >
            {loading ? 'Scanning & Computing...' : 'Analyze & Solve'}
          </button>
        )}
      </div>

      {loading && <LoadingSpinner />}

      {result && (
        <div className="glass-panel rounded-2xl p-8 animate-fade-in divide-y divide-slate-700/50">
           <div className="pb-6">
             <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-3">Extracted Text</h4>
             <p className="text-slate-300 italic bg-slate-900/50 p-4 rounded-lg border border-slate-700/50 font-mono text-sm">{result.extractedText}</p>
           </div>
           <div className="py-6">
             <h4 className="text-xs font-bold text-green-400 uppercase tracking-widest mb-3">Solution</h4>
             <p className="text-white text-xl font-medium whitespace-pre-wrap leading-relaxed">{result.solution}</p>
           </div>
           <div className="pt-6">
             <h4 className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-3">Explanation</h4>
             <p className="text-slate-300 leading-relaxed">{result.explanation}</p>
           </div>
        </div>
      )}
    </div>
  );
};