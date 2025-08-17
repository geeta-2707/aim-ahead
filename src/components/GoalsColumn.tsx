import React, { useState } from 'react';
import { Check, X, Circle, Plus, Trash2 } from 'lucide-react';

interface Task {
  id: string;
  text: string;
  status: 'completed' | 'missed' | 'pending';
}

interface DayEntry {
  day: number;
  date: string;
  tasks: Task[];
}

interface GoalsColumnProps {
  dayEntries: DayEntry[];
  onUpdateTask: (dayIndex: number, taskId: string, status: Task['status']) => void;
  onAddTask: (dayIndex: number, taskText: string) => void;
  onDeleteTask: (dayIndex: number, taskId: string) => void;
}

const GoalsColumn: React.FC<GoalsColumnProps> = ({
  dayEntries,
  onUpdateTask,
  onAddTask,
  onDeleteTask
}) => {
  const [newTaskInputs, setNewTaskInputs] = useState<{ [key: number]: string }>({});

  const getStatusIcon = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return <Check className="h-4 w-4 text-green-600" />;
      case 'missed':
        return <X className="h-4 w-4 text-red-600" />;
      default:
        return <Circle className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'completed':
        return 'border-green-200 bg-green-50';
      case 'missed':
        return 'border-red-200 bg-red-50';
      default:
        return 'border-gray-200 bg-white';
    }
  };

  const handleAddTask = (dayIndex: number) => {
    const taskText = newTaskInputs[dayIndex];
    if (taskText?.trim()) {
      onAddTask(dayIndex, taskText.trim());
      setNewTaskInputs({ ...newTaskInputs, [dayIndex]: '' });
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent, dayIndex: number) => {
    if (e.key === 'Enter') {
      handleAddTask(dayIndex);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full">
      <div className="p-6 border-b border-gray-200">
        <h2 className="text-xl font-semibold text-gray-900">Daily Goals</h2>
        <p className="text-sm text-gray-600 mt-1">Track your daily tasks and progress</p>
      </div>
      
      <div className="p-6 h-96 overflow-y-auto">
        <div className="space-y-6">
          {dayEntries.map((entry, dayIndex) => (
            <div key={entry.day} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-medium text-gray-900">Day {entry.day}</h3>
                  <p className="text-sm text-gray-600">{entry.date}</p>
                </div>
                <div className="text-sm text-gray-500">
                  {entry.tasks.filter(t => t.status === 'completed').length}/{entry.tasks.length} completed
                </div>
              </div>
              
              <div className="space-y-2">
                {entry.tasks.map((task) => (
                  <div
                    key={task.id}
                    className={`flex items-center justify-between p-3 rounded-lg border transition-all duration-200 ${getStatusColor(task.status)}`}
                  >
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => {
                          const nextStatus = task.status === 'pending' ? 'completed' : 
                                           task.status === 'completed' ? 'missed' : 'pending';
                          onUpdateTask(dayIndex, task.id, nextStatus);
                        }}
                        className="transition-transform hover:scale-110"
                      >
                        {getStatusIcon(task.status)}
                      </button>
                      <span className={`${task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                        {task.text}
                      </span>
                    </div>
                    <button
                      onClick={() => onDeleteTask(dayIndex, task.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              
              <div className="mt-3 flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="Add new task..."
                  value={newTaskInputs[dayIndex] || ''}
                  onChange={(e) => setNewTaskInputs({ ...newTaskInputs, [dayIndex]: e.target.value })}
                  onKeyPress={(e) => handleKeyPress(e, dayIndex)}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
                <button
                  onClick={() => handleAddTask(dayIndex)}
                  className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GoalsColumn;