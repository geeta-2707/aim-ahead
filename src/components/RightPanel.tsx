import React, { useState } from 'react';
import { Settings, User, BarChart3, TrendingUp, Calendar } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface ConsistencyData {
  day: number;
  date: string;
  completed: number;
  total: number;
}

interface RightPanelProps {
  consistencyData: ConsistencyData[];
  dedicationScore: number;
  user: any;
}

const RightPanel: React.FC<RightPanelProps> = ({ consistencyData, dedicationScore, user }) => {
  const [activeView, setActiveView] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const views = [
    { id: 'daily', label: 'DAILY' },
    { id: 'weekly', label: 'WEEKLY' },
    { id: 'monthly', label: 'MONTHLY' }
  ] as const;

  // Calculate weekly data (last 7 days)
  const weeklyData = consistencyData.slice(-7).map((entry, index) => {
    const completionRate = entry.total > 0 ? (entry.completed / entry.total) * 100 : 0;
    return {
      day: ['M', 'T', 'W', 'T', 'F', 'S', 'S'][index] || `D${entry.day}`,
      score: completionRate
    };
  });

  // Calculate monthly data (simulate 4 weeks)
  const monthlyData = [
    { week: 1, score: dedicationScore * 0.9 },
    { week: 2, score: dedicationScore * 1.1 },
    { week: 3, score: dedicationScore * 0.95 },
    { week: 4, score: dedicationScore }
  ];

  const renderGraph = () => {
    switch (activeView) {
      case 'daily':
        return (
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {dedicationScore.toFixed(0)}%
              </div>
              <div className="text-sm text-gray-600">Today's Score</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="h-24 flex items-end justify-center">
                <div
                  className="w-16 bg-blue-400 rounded-t"
                  style={{ height: `${(dedicationScore / 100) * 100}%` }}
                />
              </div>
            </div>
          </div>
        );
      
      case 'weekly':
        return (
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-2">WEEKLY</div>
              <div className="text-sm text-gray-600">Last 7 Days</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="h-32 flex items-end justify-between space-x-1">
                {weeklyData.map((day, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div className="flex-1 flex items-end w-full">
                      <div
                        className={`w-full rounded-t ${
                          day.score >= 75 ? 'bg-green-400' :
                          day.score >= 50 ? 'bg-yellow-400' :
                          day.score > 0 ? 'bg-orange-400' : 'bg-red-400'
                        }`}
                        style={{ height: `${Math.max(day.score, 10)}%` }}
                      />
                    </div>
                    <div className="text-xs text-gray-600 mt-1">{day.day}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      
      case 'monthly':
        return (
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600 mb-2">MONTHLY</div>
              <div className="text-sm text-gray-600">4 Weeks Overview</div>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="h-32 flex items-end justify-between space-x-2">
                {monthlyData.map((week, index) => (
                  <div key={index} className="flex-1 flex flex-col items-center">
                    <div className="flex-1 flex items-end w-full">
                      <div
                        className="w-full bg-purple-400 rounded-t"
                        style={{ height: `${Math.max(week.score, 10)}%` }}
                      />
                    </div>
                    <div className="text-xs text-gray-600 mt-1">W{week.week}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="bg-white border-l border-gray-200 h-full flex flex-col">
      {/* Header with Profile/Settings */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Reports</h2>
        <div className="flex items-center space-x-2">
          <button className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors">
            <Settings className="h-5 w-5" />
          </button>
          <button 
            onClick={handleSignOut}
            className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors"
            title="Sign Out"
          >
            <User className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* View Toggle */}
      <div className="p-4 border-b border-gray-200">
        <div className="space-y-2">
          {views.map((view) => (
            <button
              key={view.id}
              onClick={() => setActiveView(view.id)}
              className={`w-full py-2 px-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeView === view.id
                  ? 'bg-blue-500 text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {view.label}
            </button>
          ))}
        </div>
      </div>

      {/* Graph Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        {renderGraph()}
        
        {/* Stats */}
        <div className="mt-6 space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-gray-900">Avg Score</span>
            </div>
            <span className="text-sm font-medium text-blue-600">
              {dedicationScore.toFixed(0)}%
            </span>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium text-gray-900">Trend</span>
            </div>
            <span className="text-sm font-medium text-green-600">
              {dedicationScore >= 70 ? 'Improving' : 'Needs Focus'}
            </span>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-purple-600" />
              <span className="text-sm font-medium text-gray-900">Streak</span>
            </div>
            <span className="text-sm font-medium text-purple-600">
              {consistencyData.filter(d => d.total > 0 && (d.completed / d.total) >= 0.7).length} days
            </span>
          </div>
        </div>
      </div>
      
      {/* User Info */}
      <div className="p-4 border-b border-gray-200">
        <div className="text-xs text-gray-500">
          Signed in as: {user?.email || 'Demo User'}
        </div>
      </div>
    </div>
  );
};

export default RightPanel;