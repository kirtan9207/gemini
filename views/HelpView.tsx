import React from 'react';

export const HelpView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center mb-10">
        <h2 className="text-4xl font-bold text-white mb-4">How to use AI Tutor</h2>
        <p className="text-slate-400">Your guide to mastering our multimodal learning tools.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="glass-panel p-6 rounded-2xl border-l-4 border-indigo-500">
          <div className="text-3xl mb-4">📚</div>
          <h3 className="text-xl font-bold text-white mb-2">Concept Explainer</h3>
          <p className="text-slate-400">
            Type any complex topic (e.g., "Quantum Physics") and choose your difficulty level. 
            The AI generates clear definitions, analogies, and summaries tailored to you.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-l-4 border-purple-500">
          <div className="text-3xl mb-4">📝</div>
          <h3 className="text-xl font-bold text-white mb-2">Quiz & Weakness Analysis</h3>
          <p className="text-slate-400">
            Generate instant multiple-choice quizzes. If you get answers wrong, the AI automatically analyzes 
            your mistakes and creates a personalized study plan to fix them.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-l-4 border-blue-500">
          <div className="text-3xl mb-4">📷</div>
          <h3 className="text-xl font-bold text-white mb-2">Visual Solver</h3>
          <p className="text-slate-400">
            Stuck on a textbook problem? Upload a photo. The AI uses advanced computer vision to read the text 
            or diagram and provides a step-by-step solution.
          </p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-l-4 border-red-500">
          <div className="text-3xl mb-4">🎙️</div>
          <h3 className="text-xl font-bold text-white mb-2">Voice Mentor</h3>
          <p className="text-slate-400">
            Prefer talking? Tap the microphone and ask your question. The AI listens, transcribes your voice, 
            and speaks the answer back to you like a real tutor.
          </p>
        </div>
        
        <div className="glass-panel p-6 rounded-2xl border-l-4 border-cyan-500 md:col-span-2">
          <div className="text-3xl mb-4">🎓</div>
          <h3 className="text-xl font-bold text-white mb-2">Written Grading System</h3>
          <p className="text-slate-400">
            Upload a picture of your handwritten homework along with the question. The AI acts as a teacher, grading your paper 
            (0-100), marking corrections in red, and giving you specific tips to improve your score next time.
          </p>
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-8 mt-12">
        <h3 className="text-2xl font-bold text-white mb-6">Frequently Asked Questions</h3>
        <div className="space-y-6">
          <div>
            <h4 className="font-bold text-indigo-300 text-lg mb-2">Is the grading accurate?</h4>
            <p className="text-slate-400">We use Google's advanced Gemini 2.5 Flash model which is excellent at reading handwriting and understanding academic context. However, always double-check with your real teacher!</p>
          </div>
          <div className="border-t border-slate-700/50 pt-6">
            <h4 className="font-bold text-indigo-300 text-lg mb-2">Can I upload PDF files?</h4>
            <p className="text-slate-400">Currently, we support image formats (JPG, PNG, WebP). Please screenshot your PDF to upload it.</p>
          </div>
           <div className="border-t border-slate-700/50 pt-6">
            <h4 className="font-bold text-indigo-300 text-lg mb-2">Do you save my data?</h4>
            <p className="text-slate-400">Your images and audio are processed ephemerally by the AI and are not stored on our servers.</p>
          </div>
        </div>
      </div>
    </div>
  );
};