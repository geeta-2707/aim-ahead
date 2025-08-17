import React from 'react';
import { Check, X, Circle, Plus } from 'lucide-react';
import { DayWithTasks } from '../lib/supabase';

interface SidebarProps {
  dayEntries: DayWithTasks[];
  onCreateNewDay: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ dayEntries, onCreateNewDay }) => {
  const getStatusIcon = (status: 'completed' | 'missed' | 'pending') => {
    switch (status) {
      case 'completed':
        return <Check className="h-4 w-4 text-green-600" />;
      case 'missed':
        return <X className="h-4 w-4 text-red-600" />;
      default:
        return <Circle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getDayStatus = (tasks: any[]) => {
    const completed = tasks.filter(t => t.status === 'completed').length;
    const total = tasks.length;
    
    if (completed === total && total > 0) return { icon: '✓', color: 'text-green-600', bg: 'bg-green-50' };
    if (completed === 0) return { icon: '✗', color: 'text-red-600', bg: 'bg-red-50' };
    return { icon: '○', color: 'text-yellow-600', bg: 'bg-yellow-50' };
  };

  return (
    <div className="bg-white border-r border-gray-200 h-full overflow-y-auto">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">DATE | TIME</h2>
          <button
            onClick={onCreateNewDay}
            className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            title="Add New Day"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
      
      <div className="p-4 space-y-3">
        {dayEntries.map((entry) => {
          const dayStatus = getDayStatus(entry.tasks);
          
          return (
            <div key={entry.id} className={`p-3 rounded-lg border ${dayStatus.bg} border-gray-200`}>
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="font-medium text-gray-900">DAY - {entry.day_number}</div>
                  <div className="text-sm text-gray-600">{new Date(entry.date).toLocaleDateString()}</div>
                </div>
                <div className={`text-xl font-bold ${dayStatus.color}`}>
                  {dayStatus.icon}
                </div>
              </div>
              
              <div className="space-y-1">
                {entry.tasks.map((task) => (
                  <div key={task.id} className="flex items-center space-x-2 text-sm">
                    {getStatusIcon(task.status)}
                    <span className={task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-700'}>
                      {task.text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
        
        {dayEntries.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No days created yet</p>
            <button
              onClick={onCreateNewDay}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Create Your First Day
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;