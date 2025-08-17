import React, { useState } from 'react';
import { Check, X, Circle, Plus, Trash2, TrendingUp, Target } from 'lucide-react';
import { DayWithTasks, Task } from '../lib/supabase';

interface ConsistencyData {
  day: number;
  date: string;
  completed: number;
  total: number;
}

interface MainContentProps {
  dayEntries: DayWithTasks[];
  consistencyData: ConsistencyData[];
  dedicationScore: number;
  onUpdateTask: (taskId: string, status: Task['status']) => void;
  onAddTask: (dayId: string, taskText: string) => void;
  onDeleteTask: (taskId: string) => void;
}

const MainContent: React.FC<MainContentProps> = ({
  dayEntries,
  consistencyData,
  dedicationScore,
  onUpdateTask,
  onAddTask,
  onDeleteTask
}) => {
  const [newTaskInput, setNewTaskInput] = useState('');
  
  // Get current day (last entry)
  const currentDay = dayEntries[dayEntries.length - 1];
  
  if (!currentDay) {
    return (
      <div className="flex-1 p-6 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 text-lg mb-4">No days available</p>
          <p className="text-gray-400">Create your first day to get started</p>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: 'completed' | 'missed' | 'pending') => {
    switch (status) {
      case 'completed':
        return <Check className="h-5 w-5 text-green-600" />;
      case 'missed':
        return <X className="h-5 w-5 text-red-600" />;
      default:
        return <Circle className="h-5 w-5 text-gray-400" />;
    }
  };

  const handleAddTask = () => {
    if (newTaskInput.trim()) {
      onAddTask(currentDay.id, newTaskInput.trim());
      setNewTaskInput('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddTask();
    }
  };

  // Calculate consistency breaking points
  const getConsistencyBreakingPoints = () => {
    const breakingPoints: number[] = [];
    for (let i = 1; i < consistencyData.length; i++) {
      const prev = consistencyData[i - 1];
      const curr = consistencyData[i];
      const prevRate = prev.total > 0 ? (prev.completed / prev.total) : 0;
      const currRate = curr.total > 0 ? (curr.completed / curr.total) : 0;
      
      if (prevRate >= 0.7 && currRate < 0.7) {
        breakingPoints.push(i);
      }
    }
    return breakingPoints;
  };

  const breakingPoints = getConsistencyBreakingPoints();

  return (
    <div className="flex-1 p-6 space-y-6 overflow-y-auto">
      {/* Goals Section */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">GOALS & CRUSH THEM!</h2>
          <p className="text-sm text-gray-600 mt-1">DAY {currentDay.day_number} - {new Date(currentDay.date).toLocaleDateString()}</p>
        </div>
        
        <div className="p-6">
          <div className="space-y-3 mb-6">
            {currentDay.tasks.map((task) => (
              <div
                key={task.id}
                className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-200 ${
                  task.status === 'completed' ? 'border-green-200 bg-green-50' :
                  task.status === 'missed' ? 'border-red-200 bg-red-50' :
                  'border-gray-200 bg-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => {
                      const nextStatus = task.status === 'pending' ? 'completed' : 
                                       task.status === 'completed' ? 'missed' : 'pending';
                      onUpdateTask(task.id, nextStatus);
                    }}
                    className="transition-transform hover:scale-110"
                  >
                    {getStatusIcon(task.status)}
                  </button>
                  <span className={`text-lg ${task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                    {task.text}
                  </span>
                </div>
                <button
                  onClick={() => onDeleteTask(task.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            ))}
          </div>
          
          {/* Add Task */}
          <div className="flex items-center space-x-3">
            <input
              type="text"
              placeholder="Add new goal..."
              value={newTaskInput}
              onChange={(e) => setNewTaskInput(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-lg"
            />
            <button
              onClick={handleAddTask}
              className="p-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
          
          {/* Backlog indicator */}
          {dayEntries.slice(0, -1).some(entry => entry.tasks.some(task => task.status === 'pending')) && (
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-yellow-600" />
                <span className="text-yellow-800 font-medium">BACKLOG</span>
              </div>
              <p className="text-sm text-yellow-700 mt-1">
                You have incomplete tasks from previous days
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Consistency Graph */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">CONSISTENCY CHECK</h2>
          <p className="text-sm text-gray-600 mt-1">Track your daily progress and breaking points</p>
        </div>
        
        <div className="p-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-end justify-between h-48 space-x-2">
              {consistencyData.map((entry, index) => {
                const completionRate = entry.total > 0 ? (entry.completed / entry.total) * 100 : 0;
                const height = Math.max((completionRate / 100) * 100, 4);
                const isBreakingPoint = breakingPoints.includes(index);
                
                return (
                  <div key={entry.day} className="flex-1 flex flex-col items-center relative">
                    <div className="flex-1 flex items-end w-full">
                      <div
                        className={`w-full rounded-t transition-all duration-300 ${
                          completionRate === 100 ? 'bg-green-400' :
                          completionRate >= 75 ? 'bg-blue-400' :
                          completionRate >= 50 ? 'bg-yellow-400' :
                          completionRate > 0 ? 'bg-orange-400' : 'bg-red-400'
                        }`}
                        style={{ height: `${height}%` }}
                        title={`Day ${entry.day}: ${entry.completed}/${entry.total} tasks (${completionRate.toFixed(0)}%)`}
                      />
                    </div>
                    
                    {/* Breaking Point Indicator */}
                    {isBreakingPoint && (
                      <div className="absolute -top-6 left-1/2 transform -translate-x-1/2">
                        <div className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                          BREAKING POINT
                        </div>
                      </div>
                    )}
                    
                    <div className="text-xs text-gray-600 mt-2 text-center">
                      <div>D{entry.day}</div>
                      <div className="text-xs text-gray-500">{completionRate.toFixed(0)}%</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Dedication Score */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">DEDICATION SCORE</h2>
          <p className="text-sm text-gray-600 mt-1">Your commitment level</p>
        </div>
        
        <div className="p-6">
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <Target className="h-12 w-12 text-blue-600" />
            </div>
            <div className="text-6xl font-bold text-blue-600 mb-2">
              {dedicationScore.toFixed(0)}/100
            </div>
            <div className="text-lg text-gray-600 mb-4">
              {currentDay?.tasks.filter(t => t.status === 'completed').length || 0}/{currentDay?.tasks.length || 0} tasks completed
            </div>
            
            {/* Progress Ring */}
            <div className="flex justify-center">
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
                    stroke="#3b82f6"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${(dedicationScore / 100) * 314.16} 314.16`}
                    className="transition-all duration-500"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold text-blue-600">
                    {dedicationScore.toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MainContent;