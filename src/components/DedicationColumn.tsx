import React, { useState } from 'react';
import { Target, Award, BarChart3 } from 'lucide-react';

interface DedicationData {
  dailyScore: number;
  weeklyScore: number;
  monthlyScore: number;
  tasksCompleted: number;
  tasksPlanned: number;
  weeklyData: { day: string; score: number }[];
  monthlyData: { week: number; score: number }[];
}

interface DedicationColumnProps {
  data: DedicationData;
}

const DedicationColumn: React.FC<DedicationColumnProps> = ({ data }) => {
  const [activeView, setActiveView] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  
  const views = [
    { id: 'daily', label: 'Daily', score: data.dailyScore },
    { id: 'weekly', label: 'Weekly', score: data.weeklyScore },
    { id: 'monthly', label: 'Monthly', score: data.monthlyScore }
  ] as const;

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-blue-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 90) return 'bg-green-50 border-green-200';
    if (score >= 75) return 'bg-blue-50 border-blue-200';
    if (score >= 50) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  const currentScore = views.find(v => v.id === activeView)?.score || 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">Dedication Score</h2>
        <p className="text-sm text-gray-600 mt-1">Your commitment and consistency rating</p>
      </div>
      
      <div className="p-6">
        {/* View Toggle */}
        <div className="flex space-x-1 mb-6 bg-gray-100 rounded-lg p-1">
          {views.map((view) => (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id)}
              className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-all duration-200 ${
                activeView === view.id
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {view.label}
            </button>
          ))}
        </div>

        {/* Score Display */}
        <div className={`rounded-xl p-6 border-2 ${getScoreBgColor(currentScore)} mb-6`}>
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <Target className={`h-8 w-8 ${getScoreColor(currentScore)}`} />
            </div>
            <div className={`text-5xl font-bold ${getScoreColor(currentScore)} mb-2`}>
              {currentScore.toFixed(0)}
            </div>
            <div className="text-lg text-gray-600 mb-4">out of 100</div>
            <div className="text-sm text-gray-700">
              <span className="font-medium">{data.tasksCompleted}</span> of{' '}
              <span className="font-medium">{data.tasksPlanned}</span> tasks completed
            </div>
          </div>
        </div>

        {/* Progress Ring */}
        <div className="flex justify-center mb-6">
          <div className="relative w-32 h-32">
            <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="8"
              />
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="none"
                stroke={currentScore >= 90 ? '#10b981' : currentScore >= 75 ? '#3b82f6' : currentScore >= 50 ? '#f59e0b' : '#ef4444'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={`${(currentScore / 100) * 314.16} 314.16`}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className={`text-2xl font-bold ${getScoreColor(currentScore)}`}>
                {currentScore.toFixed(0)}%
              </span>
            </div>
          </div>
        </div>

        {/* Performance Insights */}
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Award className="h-5 w-5 text-yellow-600" />
              <span className="text-sm font-medium text-gray-900">Performance Level</span>
            </div>
            <span className={`text-sm font-medium ${getScoreColor(currentScore)}`}>
              {currentScore >= 90 ? 'Excellent' : 
               currentScore >= 75 ? 'Good' : 
               currentScore >= 50 ? 'Fair' : 'Needs Improvement'}
            </span>
          </div>

          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-3">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium text-gray-900">Completion Rate</span>
            </div>
            <span className="text-sm font-medium text-gray-900">
              {data.tasksPlanned > 0 ? ((data.tasksCompleted / data.tasksPlanned) * 100).toFixed(1) : 0}%
            </span>
          </div>
        </div>

        {/* Quick Stats */}
        {activeView === 'weekly' && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <h4 className="text-sm font-medium text-gray-900 mb-3">Week Overview</h4>
            <div className="grid grid-cols-7 gap-1">
              {data.weeklyData.map((day, index) => (
                <div key={index} className="text-center">
                  <div className="text-xs text-gray-600 mb-1">{day.day}</div>
                  <div
                    className={`h-2 rounded-full ${
                      day.score >= 90 ? 'bg-green-400' :
                      day.score >= 75 ? 'bg-blue-400' :
                      day.score >= 50 ? 'bg-yellow-400' :
                      day.score > 0 ? 'bg-orange-400' : 'bg-red-400'
                    }`}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DedicationColumn;