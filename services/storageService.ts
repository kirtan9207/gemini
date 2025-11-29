
import { LearningRecord } from '../types';

const STORAGE_KEY = 'ai_tutor_history';

// Seed some initial data if empty for demonstration
const SEED_DATA: LearningRecord[] = [
  { id: '1', date: new Date(Date.now() - 86400000 * 5).toISOString(), type: 'quiz', topic: 'Algebra', score: 65, details: 'Initial assessment' },
  { id: '2', date: new Date(Date.now() - 86400000 * 4).toISOString(), type: 'quiz', topic: 'European History', score: 80, details: 'Reformation era' },
  { id: '3', date: new Date(Date.now() - 86400000 * 3).toISOString(), type: 'grading', topic: 'Physics Homework', score: 72, details: 'Kinematics worksheet' },
  { id: '4', date: new Date(Date.now() - 86400000 * 2).toISOString(), type: 'quiz', topic: 'Algebra', score: 85, details: 'Quadratic equations' },
  { id: '5', date: new Date(Date.now() - 86400000 * 1).toISOString(), type: 'quiz', topic: 'Biology', score: 90, details: 'Cell structure' },
];

export const getHistory = (): LearningRecord[] => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATA));
    return SEED_DATA;
  }
  return JSON.parse(stored);
};

export const saveRecord = (record: Omit<LearningRecord, 'id' | 'date'>) => {
  const history = getHistory();
  const newRecord: LearningRecord = {
    ...record,
    id: Math.random().toString(36).substr(2, 9),
    date: new Date().toISOString(),
  };
  const updated = [...history, newRecord];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
};

export const getStats = () => {
  const history = getHistory();
  const totalSessions = history.length;
  const avgScore = totalSessions > 0 
    ? Math.round(history.reduce((acc, curr) => acc + curr.score, 0) / totalSessions) 
    : 0;

  // Calculate Streak (consecutive days with activity)
  let streak = 0;
  const today = new Date().toDateString();
  const dates = [...new Set(history.map(h => new Date(h.date).toDateString()))].sort((a,b) => new Date(b).getTime() - new Date(a).getTime());
  
  if (dates.length > 0) {
     // If most recent is today or yesterday
     const lastDate = new Date(dates[0]);
     const diffDays = Math.floor((new Date().getTime() - lastDate.getTime()) / (1000 * 3600 * 24));
     if (diffDays <= 1) {
       streak = 1;
       for (let i = 0; i < dates.length - 1; i++) {
         const curr = new Date(dates[i]);
         const prev = new Date(dates[i+1]);
         const diff = Math.floor((curr.getTime() - prev.getTime()) / (1000 * 3600 * 24));
         if (diff === 1) streak++;
         else break;
       }
     }
  }

  // Topic Performance
  const topicStats: Record<string, { total: number, count: number }> = {};
  history.forEach(r => {
    if (!topicStats[r.topic]) topicStats[r.topic] = { total: 0, count: 0 };
    topicStats[r.topic].total += r.score;
    topicStats[r.topic].count += 1;
  });

  const topicPerformance = Object.keys(topicStats).map(topic => ({
    topic,
    avg: Math.round(topicStats[topic].total / topicStats[topic].count)
  })).sort((a, b) => b.avg - a.avg);

  return {
    totalSessions,
    avgScore,
    streak,
    topicPerformance,
    recentHistory: history.slice(-7) // Last 7 records
  };
};
