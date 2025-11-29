import React from 'react';

export const LoadingSpinner: React.FC = () => (
  <div className="flex flex-col justify-center items-center p-12">
    <div className="relative">
      <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-purple-400"></div>
      <div className="absolute top-0 left-0 h-16 w-16 rounded-full border-t-2 border-b-2 border-teal-400 animate-ping opacity-20"></div>
    </div>
    <p className="mt-4 text-gray-400 text-sm animate-pulse">Consulting the AI Neural Network...</p>
  </div>
);