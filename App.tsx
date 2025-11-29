import React, { useState, useEffect } from 'react';
import { ExplainView } from './views/ExplainView';
import { QuizView } from './views/QuizView';
import { VisionView } from './views/VisionView';
import { VoiceView } from './views/VoiceView';
import { GradingView } from './views/GradingView';
import { HelpView } from './views/HelpView';
import { HomeView } from './views/HomeView';
import { AnalyticsView } from './views/AnalyticsView';
import { MindMapView } from './views/MindMapView';
import { ScheduleView } from './views/ScheduleView';
import { AuthView } from './views/AuthView';
import { FloatingChat } from './components/FloatingChat';

type Tab = 'explain' | 'quiz' | 'vision' | 'voice' | 'grading' | 'analytics' | 'mindmap' | 'schedule' | 'help';
type Page = 'home' | 'login' | 'app';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [activeTab, setActiveTab] = useState<Tab>('explain');
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Initialize Theme
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      // Update mermaid theme if needed
      if ((window as any).mermaid) {
        (window as any).mermaid.initialize({ theme: 'dark' });
      }
    } else {
      document.documentElement.classList.remove('dark');
      if ((window as any).mermaid) {
        (window as any).mermaid.initialize({ theme: 'default' });
      }
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const handleLogin = () => {
    setAuthMode('login');
    setCurrentPage('login');
  };

  const handleSignup = () => {
    setAuthMode('signup');
    setCurrentPage('login');
  };

  const handleAuthenticated = () => {
    setCurrentPage('app');
  };

  const handleLogout = () => {
    setCurrentPage('home');
  };

  // -- Navigation Component --
  const NavItem = ({ tab, icon, label, colorClass }: { tab: Tab, icon: string, label: string, colorClass: string }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`relative py-3 px-4 rounded-xl flex items-center space-x-3 transition-all duration-300 group ${
        activeTab === tab 
          ? 'bg-slate-800 text-white dark:shadow-lg dark:shadow-black/20 ring-1 ring-white/10' 
          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800/50'
      }`}
    >
      <span className={`text-xl ${activeTab === tab ? '' : 'grayscale group-hover:grayscale-0'} transition-all`}>{icon}</span>
      <span className="font-medium">{label}</span>
      {activeTab === tab && (
        <span className={`absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r ${colorClass} rounded-b-xl opacity-80`}></span>
      )}
    </button>
  );

  const renderAppContent = () => {
    switch (activeTab) {
      case 'explain': return <ExplainView />;
      case 'quiz': return <QuizView />;
      case 'vision': return <VisionView />;
      case 'voice': return <VoiceView />;
      case 'grading': return <GradingView />;
      case 'analytics': return <AnalyticsView />;
      case 'mindmap': return <MindMapView />;
      case 'schedule': return <ScheduleView />;
      case 'help': return <HelpView />;
      default: return <ExplainView />;
    }
  };

  if (currentPage === 'home') {
    return <HomeView onGetStarted={handleSignup} onLogin={handleLogin} />;
  }

  if (currentPage === 'login') {
    return <AuthView onAuthenticated={handleAuthenticated} initialMode={authMode} />;
  }

  // Main App View
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#020617] text-slate-900 dark:text-slate-100 selection:bg-cyan-500/30 transition-colors duration-300">
      {/* Navbar */}
      <nav className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-[#020617]/80 backdrop-blur-md sticky top-0 z-40 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('explain')}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </div>
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 tracking-tight">
                AI Tutor
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
               {/* Theme Toggle */}
               <button 
                onClick={toggleTheme}
                className="p-2 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                title="Toggle Theme"
              >
                {isDarkMode ? (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                ) : (
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg>
                )}
              </button>

              <button 
                onClick={() => setActiveTab('help')}
                className="hidden md:block text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                Help Center
              </button>
              <button 
                onClick={handleLogout}
                className="text-sm font-medium bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-900 dark:text-white px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 transition-colors"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 max-w-7xl mx-auto w-full relative">
        {/* Sidebar (Desktop) / Topbar (Mobile) */}
        <div className="w-full md:w-64 flex-shrink-0 md:border-r border-slate-200 dark:border-slate-800 p-4 md:py-8">
           <div className="flex md:flex-col space-x-2 md:space-x-0 md:space-y-2 overflow-x-auto md:overflow-visible pb-2 md:pb-0 scrollbar-hide">
             <NavItem tab="explain" icon="🧠" label="Explain" colorClass="from-indigo-500 to-violet-500" />
             <NavItem tab="quiz" icon="⚡" label="Adaptive Quiz" colorClass="from-purple-500 to-fuchsia-500" />
             <NavItem tab="vision" icon="👁️" label="Visual Solver" colorClass="from-blue-500 to-cyan-500" />
             <NavItem tab="voice" icon="🎙️" label="Voice Mentor" colorClass="from-red-500 to-pink-500" />
             <NavItem tab="grading" icon="✍️" label="AI Grader" colorClass="from-cyan-400 to-emerald-400" />
             <NavItem tab="mindmap" icon="🕸️" label="Mind Maps" colorClass="from-teal-400 to-emerald-400" />
             <NavItem tab="schedule" icon="📅" label="Schedule" colorClass="from-amber-400 to-orange-400" />
             <NavItem tab="analytics" icon="📊" label="Analytics" colorClass="from-orange-400 to-amber-400" />
           </div>

           <div className="hidden md:block mt-8 p-4 bg-gradient-to-br from-cyan-100 to-blue-100 dark:from-cyan-900/20 dark:to-blue-900/20 rounded-2xl border border-cyan-500/10">
              <h3 className="text-sm font-bold text-cyan-700 dark:text-cyan-300 mb-2">Did you know?</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Hover over the icon in the bottom right corner to chat with AI Tutor anytime you get stuck!
              </p>
           </div>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-8 md:overflow-y-auto">
          {renderAppContent()}
        </main>
      </div>

      {/* Floating Chatbot */}
      <FloatingChat />
    </div>
  );
};

export default App;