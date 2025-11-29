
import React, { useState } from 'react';
import { generateQuiz, checkQuizAnswers, analyzeWeakness } from '../services/geminiService';
import { saveRecord } from '../services/storageService';
import { QuizQuestion, QuizResult, WeaknessAnalysis, QuizDifficulty } from '../types';
import { LoadingSpinner } from '../components/LoadingSpinner';

export const QuizView: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState<number>(10);
  const [difficulty, setDifficulty] = useState<QuizDifficulty>(QuizDifficulty.Medium);
  
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [results, setResults] = useState<QuizResult[] | null>(null);
  const [weaknessAnalysis, setWeaknessAnalysis] = useState<WeaknessAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const handleStartQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic) return;
    setLoading(true);
    setQuestions(null);
    setResults(null);
    setWeaknessAnalysis(null);
    setUserAnswers({});
    try {
      const qs = await generateQuiz(topic, count, difficulty);
      setQuestions(qs);
    } catch (err) {
      alert("Failed to generate quiz");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!questions) return;
    const res = checkQuizAnswers(questions, userAnswers);
    setResults(res);

    // Calculate score
    const correctCount = res.filter(r => r.isCorrect).length;
    const score = Math.round((correctCount / res.length) * 100);

    // Save to history
    saveRecord({
      type: 'quiz',
      topic: topic,
      score: score,
      details: `${difficulty} Difficulty`
    });

    // Analyze regardless of score to get the analytics graph
    setAnalyzing(true);
    try {
      const analysis = await analyzeWeakness(res);
      setWeaknessAnalysis(analysis);
    } catch (err) {
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Input Section */}
      <div className="glass-panel rounded-2xl p-8">
        <h2 className="text-3xl font-bold mb-6 flex items-center">
          <span className="bg-purple-500/20 text-purple-300 p-3 rounded-xl mr-4 text-2xl">⚡</span>
          <span className="text-white">Adaptive Quiz</span>
        </h2>
        <form onSubmit={handleStartQuiz} className="space-y-6">
          
          <div className="grid md:grid-cols-2 gap-6">
            <div className="col-span-2">
               <label className="block text-sm font-medium text-slate-300 mb-2">Subject / Topic</label>
               <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-5 py-4 bg-slate-900/50 border border-slate-700 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-white placeholder-gray-500 transition-all outline-none"
                placeholder="e.g. Organic Chemistry, Calculus II, European History..."
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Difficulty</label>
              <select 
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as QuizDifficulty)}
                className="w-full px-4 py-3 bg-slate-900/50 border border-slate-700 rounded-xl text-white focus:ring-2 focus:ring-purple-500 outline-none"
              >
                <option value={QuizDifficulty.Easy}>Beginner (Easy)</option>
                <option value={QuizDifficulty.Medium}>Intermediate (Medium)</option>
                <option value={QuizDifficulty.Hard}>Expert (Hard)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Question Count: {count}</label>
              <input 
                type="range" 
                min="3" 
                max="30" 
                step="1"
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500 mt-3"
              />
              <div className="flex justify-between text-xs text-slate-500 mt-1">
                <span>3</span>
                <span>30</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold px-8 py-4 rounded-xl transition-all shadow-lg hover:shadow-purple-500/25 disabled:opacity-50 mt-4"
          >
            Start Quiz
          </button>
        </form>
      </div>

      {loading && <LoadingSpinner />}

      {/* Quiz Questions */}
      {questions && !results && (
        <div className="glass-panel rounded-2xl p-8 animate-fade-in">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-2xl font-bold text-white capitalize">{topic} <span className="text-slate-500 text-lg font-normal">({difficulty})</span></h3>
            <span className="bg-slate-800 text-slate-300 px-3 py-1 rounded-full text-sm font-mono">{count} Questions</span>
          </div>
          
          <div className="space-y-8">
            {questions.map((q) => (
              <div key={q.id} className="p-6 bg-slate-800/50 rounded-xl border border-slate-700/50">
                <p className="font-medium text-lg text-white mb-4"><span className="text-purple-400 mr-2">Q{q.id}.</span>{q.question}</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {q.options.map((opt) => (
                    <label key={opt} className={`flex items-center space-x-3 p-4 rounded-lg cursor-pointer transition-all border ${
                      userAnswers[q.id] === opt 
                        ? 'bg-purple-600/20 border-purple-500' 
                        : 'bg-slate-900/30 border-slate-700 hover:bg-slate-800'
                    }`}>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                         userAnswers[q.id] === opt ? 'border-purple-400' : 'border-slate-500'
                      }`}>
                        {userAnswers[q.id] === opt && <div className="w-2.5 h-2.5 bg-purple-400 rounded-full" />}
                      </div>
                      <input
                        type="radio"
                        name={`q-${q.id}`}
                        value={opt}
                        checked={userAnswers[q.id] === opt}
                        onChange={() => setUserAnswers(prev => ({ ...prev, [q.id]: opt }))}
                        className="hidden"
                      />
                      <span className="text-slate-200">{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button
            onClick={handleSubmitQuiz}
            className="w-full mt-8 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-emerald-500/25 transform transition-all active:scale-95"
          >
            Submit Answers
          </button>
        </div>
      )}

      {/* Results Section */}
      {results && (
        <div className="space-y-8 animate-fade-in">
          
          {analyzing && <div className="text-center text-gray-400 py-12 glass-panel rounded-2xl animate-pulse">🤖 AI Tutor is compiling your analytics dashboard...</div>}

          {/* Graphical Analytics Dashboard */}
          {weaknessAnalysis && (
            <div className="glass-panel rounded-2xl p-8 border-t-4 border-indigo-500">
               <h3 className="text-2xl font-bold text-white mb-8 flex items-center">
                 <span className="bg-indigo-500/20 p-2 rounded-lg mr-3 text-xl">📊</span>
                 Performance Analytics
               </h3>
               
               <div className="grid md:grid-cols-2 gap-10">
                 {/* Left: Overall Score Donut */}
                 <div className="flex flex-col items-center justify-center bg-slate-900/50 p-6 rounded-2xl border border-slate-700/50">
                    <div className="relative w-40 h-40">
                      <svg className="w-full h-full" viewBox="0 0 100 100">
                        <circle className="text-slate-800 stroke-current" strokeWidth="10" cx="50" cy="50" r="40" fill="transparent"></circle>
                        <circle 
                          className={`text-indigo-500 progress-bar stroke-current`} 
                          strokeWidth="10" 
                          strokeLinecap="round" 
                          cx="50" 
                          cy="50" 
                          r="40" 
                          fill="transparent" 
                          strokeDasharray="251.2" 
                          strokeDashoffset={251.2 - (251.2 * (results.filter(r => r.isCorrect).length / results.length))}
                          transform="rotate(-90 50 50)"
                        ></circle>
                      </svg>
                      <div className="absolute top-0 left-0 w-full h-full flex flex-col items-center justify-center">
                        <span className="text-4xl font-bold text-white">{Math.round((results.filter(r => r.isCorrect).length / results.length) * 100)}%</span>
                        <span className="text-xs text-slate-400 uppercase tracking-wide">Accuracy</span>
                      </div>
                    </div>
                 </div>

                 {/* Right: Topic Breakdown Bars */}
                 <div className="flex flex-col justify-center space-y-5 bg-slate-900/50 p-6 rounded-2xl border border-slate-700/50">
                    <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-2">Topic Proficiency</h4>
                    {weaknessAnalysis.topicBreakdown && weaknessAnalysis.topicBreakdown.map((item, idx) => (
                      <div key={idx}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-white font-medium">{item.subtopic}</span>
                          <span className={`${item.proficiency > 75 ? 'text-green-400' : item.proficiency > 40 ? 'text-yellow-400' : 'text-red-400'}`}>{item.proficiency}%</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                          <div 
                            className={`h-2.5 rounded-full ${item.proficiency > 75 ? 'bg-green-500' : item.proficiency > 40 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                            style={{ width: `${item.proficiency}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                 </div>
               </div>
            </div>
          )}
          
          {weaknessAnalysis && (
            <div className="glass-panel rounded-2xl p-8 border border-orange-500/30 bg-orange-900/10">
              <h3 className="text-xl font-bold text-orange-300 mb-6 flex items-center">
                <span className="mr-3 text-2xl">🧬</span> Knowledge Gap Analysis
              </h3>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-bold text-white mb-4 flex items-center">
                    <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                    Weaknesses Detected
                  </h4>
                  <ul className="space-y-2">
                    {weaknessAnalysis.identifiedWeaknesses.map((w, i) => (
                      <li key={i} className="text-slate-300 flex items-start">
                        <span className="text-red-500 mr-2">•</span>{w}
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold text-white mb-4 flex items-center">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full mr-2"></span>
                    Study Plan
                  </h4>
                  <ul className="space-y-2">
                    {weaknessAnalysis.studyPlan.map((s, i) => (
                      <li key={i} className="text-slate-300 flex items-start">
                        <span className="text-emerald-500 mr-2">✓</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div className="glass-panel rounded-2xl p-8">
            <h3 className="text-xl font-bold text-white mb-4">Detailed Answer Key</h3>
            <div className="space-y-4">
              {results.map((r, idx) => (
                <div key={idx} className={`p-5 rounded-xl border ${
                  r.isCorrect 
                    ? 'bg-emerald-900/10 border-emerald-500/30' 
                    : 'bg-red-900/10 border-red-500/30'
                }`}>
                  <p className="font-semibold text-white text-lg mb-2">{r.question}</p>
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-6 text-sm">
                    <p className={`${r.isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                      <span className="opacity-70">You:</span> {r.userAnswer}
                    </p>
                    {!r.isCorrect && (
                      <p className="text-emerald-400">
                        <span className="opacity-70">Correct:</span> {r.correctAnswer}
                      </p>
                    )}
                  </div>
                  {!r.isCorrect && (
                     <div className="mt-3 text-slate-300 text-sm bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
                       <span className="font-bold text-purple-400">Explanation:</span> {r.explanation}
                     </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
};
