import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import MainContent from './components/MainContent';
import RightPanel from './components/RightPanel';
import AuthWrapper from './components/AuthWrapper';
import { useSupabaseData } from './hooks/useSupabaseData';

function App() {
  const {
    user,
    dayEntries,
    userStats,
    consistencyData,
    dedicationData,
    streak,
    longestStreak,
    loading,
    error,
    updateTask,
    addTask,
    deleteTask
    createNewDay,
    refreshData
  } = useSupabaseData();

  // Calculate current dedication score
  const currentDay = dayEntries[dayEntries.length - 1];
  const currentDedicationScore = currentDay ? 
    (currentDay.tasks.filter(t => t.status === 'completed').length / Math.max(currentDay.tasks.length, 1)) * 100 : 0;

  return (
    <AuthWrapper 
      user={user} 
      loading={loading} 
      error={error} 
      onRefresh={refreshData}
    >
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-6 py-4">
            <h1 className="text-3xl font-bold text-gray-900 text-center">Aim Ahead</h1>
          </div>
        </header>
        
        {/* Main Layout */}
        <main className="flex-1 flex overflow-hidden">
          {/* Left Sidebar */}
          <div className="w-80 flex-shrink-0">
            <Sidebar 
              dayEntries={dayEntries} 
              onCreateNewDay={createNewDay}
            />
          </div>
          
          {/* Main Content */}
          <MainContent
            dayEntries={dayEntries}
            consistencyData={consistencyData}
            dedicationScore={currentDedicationScore}
            onUpdateTask={updateTask}
            onAddTask={addTask}
            onDeleteTask={deleteTask}
          />
          
          {/* Right Panel */}
          <div className="w-80 flex-shrink-0">
            <RightPanel 
              consistencyData={consistencyData}
              dedicationScore={currentDedicationScore}
              user={user}
            />
          </div>
        </main>
      </div>
    </AuthWrapper>
  );
}

export default App;