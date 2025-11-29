import React from 'react';

interface HomeViewProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onGetStarted, onLogin }) => {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <header className="px-6 py-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
             <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
          </div>
          <span className="text-xl font-bold text-white tracking-tight">AI Tutor</span>
        </div>
        <div className="space-x-4">
          <button onClick={onLogin} className="text-slate-300 hover:text-white font-medium transition-colors">Log In</button>
          <button onClick={onGetStarted} className="bg-white text-slate-900 px-5 py-2 rounded-full font-bold hover:bg-slate-200 transition-colors">Sign Up</button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 relative overflow-hidden">
        {/* Background Gradients */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] -z-10"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[100px] -z-10"></div>

        <div className="max-w-4xl mx-auto">
          <span className="inline-block py-1 px-3 rounded-full bg-slate-800/50 border border-slate-700 text-cyan-400 text-sm font-medium mb-6 animate-fade-in">
            ✨ The Future of Education is Here
          </span>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 leading-tight animate-fade-in">
            Master Any Subject with <br />
            <span className="gradient-text">Superhuman Intelligence</span>
          </h1>
          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-in">
            AI Tutor combines vision, voice, and advanced reasoning to tutor you in real-time. 
            Upload homework, ask questions, or take adaptive quizzes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in">
            <button onClick={onGetStarted} className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-lg font-bold px-8 py-4 rounded-xl shadow-[0_0_30px_rgba(6,182,212,0.3)] transition-all transform hover:-translate-y-1">
              Start Learning for Free
            </button>
            <button onClick={onLogin} className="glass-panel text-white text-lg font-bold px-8 py-4 rounded-xl hover:bg-slate-800 transition-all">
              See Demo
            </button>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="mt-24 grid md:grid-cols-3 gap-8 max-w-6xl mx-auto px-4 w-full">
          {[
            { icon: "🧠", title: "Adaptive Quizzes", desc: "AI generates questions based on your skill level and gaps." },
            { icon: "👁️", title: "Visual Solver", desc: "Snap a photo of math or science problems for instant solutions." },
            { icon: "✍️", title: "Homework Grader", desc: "Get your handwritten work graded with feedback before class." }
          ].map((feature, idx) => (
            <div key={idx} className="glass-panel p-8 rounded-2xl text-left hover:border-cyan-500/30 transition-colors">
              <div className="text-4xl mb-4">{feature.icon}</div>
              <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
              <p className="text-slate-400">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="py-8 text-center text-slate-600 text-sm">
        &copy; 2024 AI Tutor Inc. All rights reserved.
      </footer>
    </div>
  );
};