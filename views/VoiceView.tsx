import React, { useState, useRef, useEffect } from 'react';
import { LiveSession } from '../services/geminiService';
import { LiveConnectionState } from '../types';

export const VoiceView: React.FC = () => {
  const [connectionState, setConnectionState] = useState<LiveConnectionState>(LiveConnectionState.Disconnected);
  const [transcript, setTranscript] = useState<{user: string, ai: string}>({ user: '', ai: '' });
  const liveSessionRef = useRef<LiveSession | null>(null);

  // Animation refs
  const [volume, setVolume] = useState(0);

  useEffect(() => {
    // Fake volume visualization animation when connected
    let interval: any;
    if (connectionState === LiveConnectionState.Connected) {
      interval = setInterval(() => {
        setVolume(Math.random() * 100);
      }, 100);
    } else {
      setVolume(0);
    }
    return () => clearInterval(interval);
  }, [connectionState]);

  useEffect(() => {
    return () => {
      // Cleanup on unmount
      if (liveSessionRef.current) {
        liveSessionRef.current.disconnect();
      }
    };
  }, []);

  const handleToggleCall = async () => {
    if (connectionState === LiveConnectionState.Connected || connectionState === LiveConnectionState.Connecting) {
      // End Call
      liveSessionRef.current?.disconnect();
      setConnectionState(LiveConnectionState.Disconnected);
      setTranscript({ user: '', ai: '' });
    } else {
      // Start Call
      setConnectionState(LiveConnectionState.Connecting);
      liveSessionRef.current = new LiveSession();
      try {
        await liveSessionRef.current.connect(
          (text, isUser, isFinal) => {
            setTranscript(prev => ({
              ...prev,
              [isUser ? 'user' : 'ai']: text
            }));
          },
          (status) => {
            switch(status) {
              case 'connected': setConnectionState(LiveConnectionState.Connected); break;
              case 'disconnected': setConnectionState(LiveConnectionState.Disconnected); break;
              case 'error': setConnectionState(LiveConnectionState.Error); break;
            }
          }
        );
      } catch (e) {
        console.error("Failed to connect", e);
        setConnectionState(LiveConnectionState.Error);
      }
    }
  };

  return (
    <div className="max-w-3xl mx-auto flex flex-col items-center justify-center min-h-[600px] relative">
      {/* Background Glow */}
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-[100px] transition-all duration-1000 -z-10 ${
        connectionState === LiveConnectionState.Connected ? 'bg-indigo-600/30 dark:bg-indigo-600/30' : 
        connectionState === LiveConnectionState.Connecting ? 'bg-amber-500/20 dark:bg-amber-500/20' : 
        connectionState === LiveConnectionState.Error ? 'bg-red-500/20' : 'bg-slate-300/30 dark:bg-slate-700/10'
      }`}></div>

      {/* Main Orb / Visualizer */}
      <div className="relative mb-12">
        <div className={`relative w-64 h-64 rounded-full flex items-center justify-center transition-all duration-500 ${
          connectionState === LiveConnectionState.Connected ? 'scale-110 shadow-[0_0_50px_rgba(99,102,241,0.5)]' : 'scale-100'
        }`}>
          {/* Rings */}
          <div className={`absolute inset-0 rounded-full border border-slate-900/10 dark:border-white/10 ${connectionState === LiveConnectionState.Connected ? 'animate-[spin_10s_linear_infinite]' : ''}`}></div>
          <div className={`absolute inset-4 rounded-full border border-slate-900/5 dark:border-white/5 ${connectionState === LiveConnectionState.Connected ? 'animate-[spin_15s_linear_infinite_reverse]' : ''}`}></div>
          
          {/* Core Orb */}
          <div className={`w-40 h-40 rounded-full flex items-center justify-center backdrop-blur-md transition-all duration-500 ${
            connectionState === LiveConnectionState.Connected ? 'bg-indigo-500/20 border-2 border-indigo-400' : 
            connectionState === LiveConnectionState.Connecting ? 'bg-amber-500/20 border-2 border-amber-400 animate-pulse' :
            connectionState === LiveConnectionState.Error ? 'bg-red-500/20 border-2 border-red-500' :
            'bg-white/50 dark:bg-slate-800/50 border border-slate-300 dark:border-slate-600'
          }`}>
             {connectionState === LiveConnectionState.Connected ? (
               <div className="flex gap-1 items-end h-16">
                 {/* Fake visualizer bars based on random volume state */}
                 <div className="w-2 bg-indigo-500 dark:bg-indigo-400 rounded-full transition-all duration-100" style={{ height: `${20 + volume * 0.4}px` }}></div>
                 <div className="w-2 bg-indigo-500 dark:bg-indigo-400 rounded-full transition-all duration-100" style={{ height: `${30 + volume * 0.8}px` }}></div>
                 <div className="w-2 bg-indigo-500 dark:bg-indigo-400 rounded-full transition-all duration-100" style={{ height: `${40 + volume * 0.6}px` }}></div>
                 <div className="w-2 bg-indigo-500 dark:bg-indigo-400 rounded-full transition-all duration-100" style={{ height: `${25 + volume * 0.5}px` }}></div>
               </div>
             ) : (
               <svg className={`w-16 h-16 ${connectionState === LiveConnectionState.Connecting ? 'text-amber-500 dark:text-amber-400' : connectionState === LiveConnectionState.Error ? 'text-red-500 dark:text-red-400' : 'text-slate-400 dark:text-slate-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
               </svg>
             )}
          </div>
        </div>
      </div>

      {/* Transcript Area */}
      <div className="w-full max-w-lg min-h-[150px] mb-8 space-y-4 px-4">
        <div className={`transition-all duration-500 ${transcript.user ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
           <p className="text-slate-500 dark:text-slate-500 text-xs uppercase font-bold mb-1 text-right">You</p>
           <p className="text-xl text-slate-800 dark:text-white text-right leading-relaxed font-light">{transcript.user}</p>
        </div>
        <div className={`transition-all duration-500 ${transcript.ai ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
           <p className="text-indigo-600 dark:text-indigo-400 text-xs uppercase font-bold mb-1">AI Tutor</p>
           <p className="text-xl text-indigo-900 dark:text-indigo-100 leading-relaxed font-light">{transcript.ai}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-6">
        <button
          onClick={handleToggleCall}
          className={`relative px-12 py-4 rounded-full font-bold text-lg transition-all transform hover:-translate-y-1 shadow-lg ${
            connectionState === LiveConnectionState.Connected ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/30' :
            connectionState === LiveConnectionState.Connecting ? 'bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-300 cursor-not-allowed' :
            'bg-white dark:bg-white hover:bg-slate-100 text-slate-900 shadow-slate-200/50 dark:shadow-white/20'
          }`}
          disabled={connectionState === LiveConnectionState.Connecting}
        >
          {connectionState === LiveConnectionState.Connected ? 'End Call' : 
           connectionState === LiveConnectionState.Connecting ? 'Connecting...' : 'Start Live Call'}
        </button>
      </div>

      {/* Status Text */}
      <p className="mt-6 text-slate-500 text-sm">
        {connectionState === LiveConnectionState.Connected ? 'Live Connection Active • 24kHz High Fidelity' : 
         connectionState === LiveConnectionState.Error ? 'Connection failed. Please check microphone permissions.' :
         'Tap to start a real-time conversation with Gemini 2.5'}
      </p>

    </div>
  );
};