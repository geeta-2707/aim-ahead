import { useState, useEffect } from 'react';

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

interface ConsistencyData {
  day: number;
  date: string;
  completed: number;
  total: number;
}

interface DedicationData {
  dailyScore: number;
  weeklyScore: number;
  monthlyScore: number;
  tasksCompleted: number;
  tasksPlanned: number;
  weeklyData: { day: string; score: number }[];
  monthlyData: { week: number; score: number }[];
}

export const useAimAheadData = () => {
  const [dayEntries, setDayEntries] = useState<DayEntry[]>([]);

  // Initialize with sample data
  useEffect(() => {
    const generateInitialData = () => {
      const today = new Date();
      const entries: DayEntry[] = [];

      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - (6 - i));
        
        const dayTasks: Task[] = [
          { id: `${i}-1`, text: 'Morning workout', status: i < 4 ? 'completed' : i < 6 ? 'pending' : 'missed' },
          { id: `${i}-2`, text: 'Read for 30 minutes', status: i < 3 ? 'completed' : i < 5 ? 'pending' : 'missed' },
          { id: `${i}-3`, text: 'Complete project tasks', status: i < 5 ? 'completed' : 'pending' },
        ];

        // Add extra tasks for some days
        if (i % 2 === 0) {
          dayTasks.push({ id: `${i}-4`, text: 'Meditation', status: i < 4 ? 'completed' : 'pending' });
        }

        entries.push({
          day: i + 1,
          date: date.toLocaleDateString('en-US', { 
            month: '2-digit', 
            day: '2-digit', 
            year: 'numeric' 
          }),
          tasks: dayTasks
        });
      }

      return entries;
    };

    setDayEntries(generateInitialData());
  }, []);

  const updateTask = (dayIndex: number, taskId: string, status: Task['status']) => {
    setDayEntries(prev => 
      prev.map((entry, index) => 
        index === dayIndex 
          ? {
              ...entry,
              tasks: entry.tasks.map(task => 
                task.id === taskId ? { ...task, status } : task
              )
            }
          : entry
      )
    );
  };

  const addTask = (dayIndex: number, taskText: string) => {
    setDayEntries(prev =>
      prev.map((entry, index) =>
        index === dayIndex
          ? {
              ...entry,
              tasks: [
                ...entry.tasks,
                {
                  id: `${dayIndex}-${entry.tasks.length + 1}-${Date.now()}`,
                  text: taskText,
                  status: 'pending' as const
                }
              ]
            }
          : entry
      )
    );
  };

  const deleteTask = (dayIndex: number, taskId: string) => {
    setDayEntries(prev =>
      prev.map((entry, index) =>
        index === dayIndex
          ? {
              ...entry,
              tasks: entry.tasks.filter(task => task.id !== taskId)
            }
          : entry
      )
    );
  };

  // Calculate consistency data
  const consistencyData: ConsistencyData[] = dayEntries.map(entry => ({
    day: entry.day,
    date: entry.date,
    completed: entry.tasks.filter(task => task.status === 'completed').length,
    total: entry.tasks.length
  }));

  // Calculate streaks
  const calculateStreak = () => {
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;

    for (let i = consistencyData.length - 1; i >= 0; i--) {
      const data = consistencyData[i];
      const completionRate = data.total > 0 ? (data.completed / data.total) : 0;
      
      if (completionRate >= 0.7) { // 70% completion rate for streak
        tempStreak++;
        if (i === consistencyData.length - 1) currentStreak = tempStreak;
      } else {
        if (tempStreak > longestStreak) {
          longestStreak = tempStreak;
        }
        tempStreak = 0;
      }
    }

    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }

    return { currentStreak, longestStreak };
  };

  const { currentStreak, longestStreak } = calculateStreak();

  // Calculate dedication data
  const dedicationData: DedicationData = (() => {
    const totalTasks = dayEntries.reduce((sum, entry) => sum + entry.tasks.length, 0);
    const completedTasks = dayEntries.reduce(
      (sum, entry) => sum + entry.tasks.filter(task => task.status === 'completed').length, 
      0
    );

    // Today's data (last entry)
    const todayEntry = dayEntries[dayEntries.length - 1];
    const todayCompleted = todayEntry?.tasks.filter(task => task.status === 'completed').length || 0;
    const todayTotal = todayEntry?.tasks.length || 1;
    const dailyScore = (todayCompleted / todayTotal) * 100;

    // Weekly average
    const weeklyScore = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    // Monthly average (simulated - using weekly data)
    const monthlyScore = weeklyScore * 0.95; // Slightly lower to show variation

    // Weekly data for visualization
    const weeklyData = dayEntries.slice(-7).map((entry, index) => {
      const completed = entry.tasks.filter(task => task.status === 'completed').length;
      const total = entry.tasks.length;
      const score = total > 0 ? (completed / total) * 100 : 0;
      
      return {
        day: ['S', 'M', 'T', 'W', 'T', 'F', 'S'][index] || 'D',
        score
      };
    });

    return {
      dailyScore,
      weeklyScore,
      monthlyScore,
      tasksCompleted: completedTasks,
      tasksPlanned: totalTasks,
      weeklyData,
      monthlyData: [
        { week: 1, score: monthlyScore * 0.9 },
        { week: 2, score: monthlyScore * 1.1 },
        { week: 3, score: monthlyScore * 0.95 },
        { week: 4, score: monthlyScore }
      ]
    };
  })();

  return {
    dayEntries,
    consistencyData,
    dedicationData,
    streak: currentStreak,
    longestStreak,
    updateTask,
    addTask,
    deleteTask
  };
};