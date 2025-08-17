import { useState, useEffect } from 'react';
import { supabase, type DayWithTasks, type Task, type UserStats } from '../lib/supabase';
import { User } from '@supabase/supabase-js';

export const useSupabaseData = () => {
  const [user, setUser] = useState<User | null>(null);
  const [dayEntries, setDayEntries] = useState<DayWithTasks[]>([]);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth state
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
        
        if (!user) {
          // Sign up a demo user automatically
          const { data, error } = await supabase.auth.signUp({
            email: 'demo@aimahead.com',
            password: 'demo123456',
          });
          
          if (error) {
            console.error('Auth error:', error);
            setError(error.message);
          } else if (data.user) {
            setUser(data.user);
            // Insert dummy data for new user
            await insertDummyData(data.user.id);
          }
        }
      } catch (err) {
        console.error('Auth initialization error:', err);
        setError('Failed to initialize authentication');
      }
    };

    initializeAuth();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null);
        if (session?.user) {
          await fetchData(session.user.id);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // Fetch data when user changes
  useEffect(() => {
    if (user) {
      fetchData(user.id);
    } else {
      setDayEntries([]);
      setUserStats(null);
      setLoading(false);
    }
  }, [user]);

  const insertDummyData = async (userId: string) => {
    try {
      const { error } = await supabase.rpc('insert_dummy_data_for_user', {
        target_user_id: userId
      });
      
      if (error) {
        console.error('Error inserting dummy data:', error);
      }
    } catch (err) {
      console.error('Error calling dummy data function:', err);
    }
  };

  const fetchData = async (userId: string) => {
    try {
      setLoading(true);
      setError(null);

      // Fetch days with tasks
      const { data: daysData, error: daysError } = await supabase
        .from('days')
        .select(`
          *,
          tasks (*)
        `)
        .eq('user_id', userId)
        .order('date', { ascending: true });

      if (daysError) throw daysError;

      // Fetch user stats
      const { data: statsData, error: statsError } = await supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (statsError && statsError.code !== 'PGRST116') {
        throw statsError;
      }

      setDayEntries(daysData || []);
      setUserStats(statsData);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const updateTask = async (taskId: string, status: Task['status']) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('tasks')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', taskId);

      if (error) throw error;

      // Refresh data
      await fetchData(user.id);
    } catch (err) {
      console.error('Error updating task:', err);
      setError(err instanceof Error ? err.message : 'Failed to update task');
    }
  };

  const addTask = async (dayId: string, taskText: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('tasks')
        .insert({
          day_id: dayId,
          text: taskText,
          status: 'pending'
        });

      if (error) throw error;

      // Refresh data
      await fetchData(user.id);
    } catch (err) {
      console.error('Error adding task:', err);
      setError(err instanceof Error ? err.message : 'Failed to add task');
    }
  };

  const deleteTask = async (taskId: string) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId);

      if (error) throw error;

      // Refresh data
      await fetchData(user.id);
    } catch (err) {
      console.error('Error deleting task:', err);
      setError(err instanceof Error ? err.message : 'Failed to delete task');
    }
  };

  const createNewDay = async () => {
    if (!user) return;

    try {
      const today = new Date().toISOString().split('T')[0];
      const nextDayNumber = dayEntries.length + 1;

      const { error } = await supabase
        .from('days')
        .insert({
          day_number: nextDayNumber,
          date: today,
          user_id: user.id
        });

      if (error) throw error;

      // Refresh data
      await fetchData(user.id);
    } catch (err) {
      console.error('Error creating new day:', err);
      setError(err instanceof Error ? err.message : 'Failed to create new day');
    }
  };

  // Calculate consistency data
  const consistencyData = dayEntries.map(entry => ({
    day: entry.day_number,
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
      
      if (completionRate >= 0.7) {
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
  const dedicationData = (() => {
    const totalTasks = dayEntries.reduce((sum, entry) => sum + entry.tasks.length, 0);
    const completedTasks = dayEntries.reduce(
      (sum, entry) => sum + entry.tasks.filter(task => task.status === 'completed').length, 
      0
    );

    const todayEntry = dayEntries[dayEntries.length - 1];
    const todayCompleted = todayEntry?.tasks.filter(task => task.status === 'completed').length || 0;
    const todayTotal = todayEntry?.tasks.length || 1;
    const dailyScore = (todayCompleted / todayTotal) * 100;

    const weeklyScore = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;
    const monthlyScore = weeklyScore * 0.95;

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
    user,
    dayEntries,
    userStats,
    consistencyData,
    dedicationData,
    streak: currentStreak,
    longestStreak,
    loading,
    error,
    updateTask,
    addTask,
    deleteTask,
    createNewDay,
    refreshData: () => user && fetchData(user.id)
  };
};