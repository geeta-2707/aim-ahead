import React from 'react';
import { TrendingUp, TrendingDown, Calendar } from 'lucide-react';

interface ConsistencyData {
  day: number;
  date: string;
  completed: number;
  total: number;
}

interface ConsistencyColumnProps {
  data: ConsistencyData[];
  streak: number;
  longestStreak: number;
}

const ConsistencyColumn: React.FC<ConsistencyColumnProps> = ({ 
  data, 
  streak, 
  longestStreak 
}) => {
  const maxTasks = Math.max(...data.map(d => d.total), 1);
  
  const getCompletionRate = (completed: number, total: number) => {
    return total > 0 ? (completed / total) * 100 : 0;
  };

  const averageCompletion = data.length > 0 
    ? data.reduce((acc, d) => acc + getCompletionRate(d.completed, d.total), 0) / data.length 
    : 0;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">Consistency Graph</h2>
        <p className="text-sm text-gray-600 mt-1">Track your daily progress and streaks</p>
      </div>
      
      <div className="p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">Current Streak</span>
            </div>
            <div className="text-2xl font-bold text-blue-900 mt-2">{streak} days</div>
          </div>
          
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-green-900">Best Streak</span>
            </div>
            <div className="text-2xl font-bold text-green-900 mt-2">{longestStreak} days</div>
          </div>
          
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <TrendingDown className="h-5 w-5 text-purple-600" />
              <span className="text-sm font-medium text-purple-900">Avg Rate</span>
            </div>
            <div className="text-2xl font-bold text-purple-900 mt-2">{averageCompletion.toFixed(0)}%</div>
          </div>
        </div>

        {/* Graph */}
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-end justify-between h-48 space-x-2">
            {data.map((entry, index) => {
              const completionRate = getCompletionRate(entry.completed, entry.total);
              const height = (completionRate / 100) * 100; // Height as percentage
              const isCurrentDay = index === data.length - 1;
              
              return (
                <div key={entry.day} className="flex-1 flex flex-col items-center">
                  <div className="flex-1 flex items-end w-full">
                    <div
                      className={`w-full rounded-t transition-all duration-300 ${
                        completionRate === 100 ? 'bg-green-400' :
                        completionRate >= 75 ? 'bg-blue-400' :
                        completionRate >= 50 ? 'bg-yellow-400' :
                        completionRate > 0 ? 'bg-orange-400' : 'bg-red-400'
                      } ${isCurrentDay ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
                      style={{ height: `${Math.max(height, 4)}%` }}
                      title={`Day ${entry.day}: ${entry.completed}/${entry.total} tasks (${completionRate.toFixed(0)}%)`}
                    />
                  </div>
                  <div className="text-xs text-gray-600 mt-2 text-center">
                    <div>D{entry.day}</div>
                    <div className="text-xs text-gray-500">{completionRate.toFixed(0)}%</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="mt-4 flex items-center justify-center space-x-4 text-xs">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-green-400 rounded"></div>
            <span>100%</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-blue-400 rounded"></div>
            <span>75-99%</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-yellow-400 rounded"></div>
            <span>50-74%</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-orange-400 rounded"></div>
            <span>1-49%</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-red-400 rounded"></div>
            <span>0%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConsistencyColumn;