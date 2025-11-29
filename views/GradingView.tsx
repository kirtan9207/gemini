
import React, { useState } from 'react';
import { gradeWrittenWork } from '../services/geminiService';
import { saveRecord } from '../services/storageService';
import { GradingResult } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const GradingView: React.FC = () => {
  const [questionText, setQuestionText] = useState('');
  const [questionImage, setQuestionImage] = useState<File | null>(null);
  const [answerImage, setAnswerImage] = useState<File | null>(null);
  
  // Previews
  const [qPreview, setQPreview] = useState<string | null>(null);
  const [aPreview, setAPreview] = useState<string | null>(null);

  const [result, setResult] = useState<GradingResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'q' | 'a') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (type === 'q') {
          setQuestionImage(file);
          setQPreview(reader.result as string);
        } else {
          setAnswerImage(file);
          setAPreview(reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGrade = async () => {
    if (!answerImage) {
      alert("Please upload your handwritten answer.");
      return;
    }
    if (!questionText && !questionImage) {
      alert("Please provide the question (Text or Image).");
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const data = await gradeWrittenWork(answerImage, questionText, questionImage || undefined);
      setResult(data);
      
      // Save to history
      saveRecord({
        type: 'grading',
        topic: 'Homework Grading',
        score: data.score,
        details: `Grade: ${data.letterGrade}`
      });
      
    } catch (err) {
      alert("Failed to grade work. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-4xl font-bold text-white mb-2">AI Grader</h2>
        <p className="text-slate-400">Upload your homework and get instant feedback and grades.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Column 1: Question Input */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col h-full">
          <h3 className="text-xl font-bold text-cyan-300 mb-4 flex items-center">
            <span className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center mr-2 text-sm">1</span>
            The Question
          </h3>
          <div className="space-y-4 flex-1">
             <textarea 
               value={questionText}
               onChange={(e) => setQuestionText(e.target.value)}
               className="w-full h-32 bg-slate-900/50 border border-slate-700 rounded-xl p-4 text-white focus:ring-2 focus:ring-cyan-500 outline-none resize-none"
               placeholder="Type the question here OR upload an image below..."
             />
             <div className="relative border-2 border-dashed border-slate-700 rounded-xl p-4 text-center hover:bg-slate-800/50 transition-colors">
               <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'q')} className="absolute inset-0 opacity-0 cursor-pointer" />
               {qPreview ? (
                 <img src={qPreview} alt="Q" className="h-32 mx-auto rounded object-contain" />
               ) : (
                 <div className="text-slate-500 text-sm py-4">📸 Upload Question Image (Optional)</div>
               )}
             </div>
          </div>
        </div>

        {/* Column 2: Answer Input */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col h-full border border-pink-500/30">
          <h3 className="text-xl font-bold text-pink-300 mb-4 flex items-center">
             <span className="w-8 h-8 rounded-full bg-pink-500/20 flex items-center justify-center mr-2 text-sm">2</span>
             Your Answer
          </h3>
          <div className="flex-1 flex flex-col">
            <div className="relative border-2 border-dashed border-pink-500/30 bg-pink-500/5 rounded-xl p-4 text-center hover:bg-pink-500/10 transition-colors flex-1 flex items-center justify-center">
               <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, 'a')} className="absolute inset-0 opacity-0 cursor-pointer" />
               {aPreview ? (
                 <img src={aPreview} alt="A" className="max-h-64 mx-auto rounded object-contain shadow-lg" />
               ) : (
                 <div className="text-pink-300">
                   <div className="text-4xl mb-2">📝</div>
                   <div className="font-bold">Upload Handwritten Answer</div>
                   <div className="text-xs opacity-70 mt-1">(Required)</div>
                 </div>
               )}
             </div>
          </div>
        </div>
      </div>

      <div className="text-center">
        <button
          onClick={handleGrade}
          disabled={loading}
          className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-lg py-4 px-12 rounded-full shadow-[0_0_20px_rgba(6,182,212,0.4)] transform hover:-translate-y-1 transition-all disabled:opacity-50 disabled:transform-none"
        >
          {loading ? 'Grading Paper...' : 'Grade My Work'}
        </button>
      </div>

      {loading && <LoadingSpinner />}

      {/* Results */}
      {result && (
        <div className="glass-panel rounded-3xl p-8 border-t-4 border-cyan-500 animate-fade-in">
           <div className="flex flex-col md:flex-row gap-8 items-start">
             {/* Score Card */}
             <div className="bg-slate-900 rounded-2xl p-6 text-center w-full md:w-64 shrink-0 border border-slate-700">
                <div className="text-gray-400 text-sm uppercase tracking-widest mb-2">Grade</div>
                <div className={`text-6xl font-black mb-2 ${result.score >= 80 ? 'text-green-400' : result.score >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>
                  {result.letterGrade}
                </div>
                <div className="text-2xl font-bold text-white mb-4">{result.score}/100</div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className={`h-full ${result.score >= 80 ? 'bg-green-500' : 'bg-yellow-500'}`} style={{ width: `${result.score}%` }}></div>
                </div>
             </div>

             {/* Details */}
             <div className="flex-1 space-y-6">
               <div>
                 <h4 className="text-lg font-bold text-cyan-300 mb-2">Teacher's Feedback</h4>
                 <p className="text-slate-300 leading-relaxed bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">{result.feedback}</p>
               </div>

               {result.corrections.length > 0 && (
                 <div>
                   <h4 className="text-lg font-bold text-red-300 mb-2">Corrections</h4>
                   <ul className="space-y-2">
                     {result.corrections.map((c, i) => (
                       <li key={i} className="flex items-start text-slate-300">
                         <span className="text-red-500 mr-2">✗</span> {c}
                       </li>
                     ))}
                   </ul>
                 </div>
               )}

               <div>
                 <h4 className="text-lg font-bold text-green-300 mb-2">Tips to Improve</h4>
                 <ul className="space-y-2">
                     {result.tips.map((t, i) => (
                       <li key={i} className="flex items-start text-slate-300">
                         <span className="text-green-500 mr-2">✓</span> {t}
                       </li>
                     ))}
                   </ul>
               </div>
             </div>
           </div>
        </div>
      )}
    </div>
  );
};
