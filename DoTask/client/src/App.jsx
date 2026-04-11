import { useState, useEffect, useRef } from 'react';
import { useTasks } from './hooks/useTasks';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';
// import './App.css';
import './index.css';

/**
 * DoTask — Main Application Component
 * Professional dark cyan task management interface
 * Compact, interactive, and highly functional
 */
export default function App() {
  const { tasks, loading, error, addTask, toggleTask, removeTask, updateTask } = useTasks();
  const [filter, setFilter] = useState('all');
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [searchQuery, setSearchQuery] = useState('');
  const [isCompact, setIsCompact] = useState(false);
  
  const listRef = useRef(null);
  const toastRef = useRef(null);

  // Auto-hide toast notification
  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => setToast(prev => ({ ...prev, show: false })), 2800);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  // Smooth scroll to top on filter change
  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [filter, searchQuery]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Skip if typing in input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      
      // Ctrl/Cmd + K: Focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('task-search')?.focus();
      }
      // Ctrl/Cmd + N: Focus new task input
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        document.querySelector('input[aria-label="Task title"]')?.focus();
      }
      // Escape: Clear search
      if (e.key === 'Escape' && searchQuery) {
        setSearchQuery('');
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery]);


  // Filter and search logic
  const filteredTasks = tasks.filter(task => {
    // Apply status filter
    if (filter === 'active' && task.completed) return false;
    if (filter === 'completed' && !task.completed) return false;
    
    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return task.title.toLowerCase().includes(query) || 
             task.priority?.toLowerCase().includes(query);
    }
    
    return true;
  });

  // Stats calculations
  const stats = {
    total: tasks.length,
    active: tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length,
    get percentage() {
      return this.total > 0 ? Math.round((this.completed / this.total) * 100) : 0;
    }
  };

  // Toast notification handler
  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
  };

  // Task action handlers with feedback
  const handleToggle = (id, completed) => {
    toggleTask(id, completed);
     showToast(
    newState ? "Task completed ✓" : "Task reactivated",
    "success"
  );
  };

  const handleRemove = (id) => {
    removeTask(id);
    showToast('Task deleted', 'info');
  };

  const handleAddTask = (title) => {
    addTask(title);
    showToast('Task created ✨', 'success');
  };

  const handleUpdateTask = (id, updates) => {
    updateTask(id, updates);
    showToast('Task updated', 'success');
  };


  const clearCompleted = () => {
    const completedIds = tasks.filter(t => t.completed).map(t => t.id);
    completedIds.forEach(id => removeTask(id));
    showToast(`Cleared ${completedIds.length} task${completedIds.length !== 1 ? 's' : ''}`, 'info');
  };

  const toggleViewMode = () => {
    setIsCompact(prev => !prev);
    showToast(isCompact ? 'Expanded view' : 'Compact view', 'info');
  };

  // Filter configuration
  const filters = [
    { id: 'all', label: 'All', count: stats.total, icon: '◫' },
    { id: 'active', label: 'Active', count: stats.active, icon: '◦' },
    { id: 'completed', label: 'Done', count: stats.completed, icon: '✓' }
  ];

  return (
    <div className="min-h-screen flex flex-col  items-center py-6 px-3 bg-black">
      
      {/* Toast Notification System */}
      {toast.show && (
        <div 
          ref={toastRef}
          className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-xl shadow-2xl shadow-cyan-900/50 
            transform transition-all duration-300 animate-slide-in flex items-center gap-2.5
            ${toast.type === 'success' 
              ? 'bg-linear-to-r from-emerald-600 to-emerald-700 text-white' 
              : 'bg-cyan-800 text-cyan border border-white'}`}
          role="status"
          aria-live="polite"
        >
          <span className="text-lg" aria-hidden="true">
            {toast.type === 'success' ? '✓' : '•'}
          </span>
          <span className="text-base font-medium">{toast.message}</span>
        </div>
      )}

      <div className={`w-full border-white ring-2 ring-cyan-50 rounded-3xl p-5 transition-all duration-300 ${isCompact ? 'max-w-xl' : 'max-w-2xl'}`}>
        
        {/* Compact Header */}
        <header className="flex items-center justify-between mb-5 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-full bg-linear-to-br from-cyan-600 to-cyan-700 
              flex items-center justify-center shadow-lg shadow-cyan-900/40 border border-white">
              {/* <span className="text-white font-bold text-base"> */}
                <img src="../DoTask.jpg" alt="Do Task Logo" className='w-12 h-12 rounded-full' />
              {/* </span> */}
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">DoTask</h1>
              <p className="text-base font-semibold text-white -mt-0.5">Focus. Execute. Complete.</p>
            </div>
          </div>
          
          {/* View Toggle & Search */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleViewMode}
              className="p-2 text-white hover:text-white hover:bg-cyan-800 rounded-lg 
                transition-all focus:outline-none focus:ring-2 focus:ring-cyan-500"
              aria-label={isCompact ? 'Expand view' : 'Compact view'}
              title="Toggle view (V)"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isCompact 
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-5v4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5v-4m0 4h-4m4 0l-5-5" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                }
              </svg>
            </button>
            
            {/* Search Input */}
            <div className="relative">
              <input
                id="task-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                className="w-28 lg:w-36 px-3 py-1.5 pl-8 text-base bg-cyan-800/60 border border-white 
                  rounded-lg text-white placeholder-cyan-500 focus:outline-none focus:ring-2 
                  focus:ring-cyan-500 focus:border-transparent transition-all"
                aria-label="Search tasks"
              />
              <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white" 
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-white
                    hover:text-white transition"
                  aria-label="Clear search"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Task Creation Form */}
        <TaskForm onSubmit={handleAddTask} loading={loading} />

        {/* Error Display */}
        {error && (
          <div className="bg-red-500/10 border border-white text-red-300 px-4 py-2.5 
            rounded-xl mb-4 text-base flex items-center gap-2 animate-fade-in" role="alert">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </div>
        )}

        {/* Progress Stats Bar */}
        {stats.total > 0 && (
          <div className="bg-cyan-800/50 rounded-xl p-3.5 mb-4 border border-white/50 
            animate-fade-in-up" role="region" aria-label="Task progress">
            <div className="flex justify-between items-center mb-2.5">
              <span className="text-base font-medium text-white">
                {stats.active} pending
              </span>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-white">{stats.percentage}%</span>
                <span className="text-base text-white">complete</span>
              </div>
            </div>
            <div className="w-full bg-cyan-700/50 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-linear-to-r from-cyan-400 to-cyan-300 h-1.5 rounded-full 
                  transition-all duration-500 ease-out shadow-sm"
                style={{ width: `${stats.percentage}%` }}
                role="progressbar"
                aria-valuenow={stats.percentage}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <nav className="flex gap-1.5 mb-4 pb-1 overflow-x-auto scrollbar-hide" 
          role="tablist" aria-label="Filter tasks">
          {filters.map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-base font-semibold 
                transition-all duration-200 whitespace-nowrap focus:outline-none 
                focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-cyan-950
                ${filter === f.id 
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/30' 
                  : 'bg-cyan-800/40 text-white hover:bg-cyan-700/50 hover:text-white border border-white/50'
                }`}
              role="tab"
              aria-selected={filter === f.id}
              aria-controls={`filter-${f.id}`}
            >
              <span className="opacity-80">{f.icon}</span>
              {f.label}
              {f.count > 0 && (
                <span className={`px-1.5 py-0.5 text-[10px] rounded-full font-bold ${
                  filter === f.id 
                    ? 'bg-white/20 text-white' 
                    : 'bg-cyan-700 text-white'
                }`}>
                  {f.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Clear Completed Button */}
        {stats.completed > 0 && (
          <button
            onClick={clearCompleted}
            className="w-full mb-4 px-4 py-2.5 text-base font-medium text-white 
              bg-cyan-800/40 border border-dashed border-white rounded-xl 
              hover:border-white hover:bg-cyan-700/40 hover:text-white
              transition-all duration-200 flex items-center justify-center gap-2 group"
            aria-label={`Clear ${stats.completed} completed tasks`}
          >
            <svg className="w-3.5 h-3.5 transform group-hover:rotate-12 transition-transform" 
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            Clear {stats.completed} completed
          </button>
        )}

        {/* Task List Container */}
        <div 
          ref={listRef}
          className={`space-y-2.5 overflow-y-auto pr-1.5 custom-scrollbar transition-all duration-300 ${
            isCompact ? 'max-h-[55vh]' : 'max-h-[65vh]'
          }`}
          role="list"
          aria-label="Task list"
        >
          {loading ? (
            // Skeleton Loading State
            [...Array(3)].map((_, i) => (
              <div key={i} className="bg-cyan-800/40 rounded-xl p-4 border border-white/50 animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded-full bg-cyan-700" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3.5 bg-cyan-700 rounded w-4/5" />
                    <div className="h-2.5 bg-cyan-700/60 rounded w-1/3" />
                  </div>
                </div>
              </div>
            ))
          ) : filteredTasks.length === 0 ? (
            // Empty State
            <div className="text-center py-10 animate-fade-in" role="status">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full 
                bg-cyan-800/60 border border-white text-2xl mb-3">
                {filter === 'completed' ? '🏆' : filter === 'active' ? '🎯' : '✨'}
              </div>
              <p className="text-white text-base font-medium">
                {searchQuery 
                  ? 'No matching tasks found'
                  : filter === 'completed' 
                    ? 'No completed tasks yet' 
                    : filter === 'active' 
                      ? 'All caught up! 🙌' 
                      : 'Create your first task'}
              </p>
              {!searchQuery && filter === 'all' && (
                <p className="text-white text-base mt-1">Use the form above to get started</p>
              )}
            </div>
          ) : (
            // Task Items with Staggered Animation
            filteredTasks.map((task, index) => (
              <div
                key={task.id}
                className="animate-slide-up"
                style={{ animationDelay: `${Math.min(index * 40, 200)}ms` }}
                role="listitem"
              >
                <TaskItem 
                  task={task} 
                  onToggle={handleToggle}
                  onDelete={handleRemove}
                  onUpdate={handleUpdateTask}
                />
              </div>
            ))
          )}
        </div>
      </div>

      {/* Global Animation & Utility Styles */}
      <style>{`
        @keyframes slide-in {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slide-up {
          from { transform: translateY(12px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-slide-in { animation: slide-in 0.25s ease-out forwards; }
        .animate-slide-up { animation: slide-up 0.35s ease-out forwards; }
        .animate-fade-in { animation: fade-in 0.4s ease-out forwards; }
        .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
        
        /* Hide scrollbar for filter tabs but keep functionality */
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        
        /* Professional dark scrollbar */
        .custom-scrollbar::-webkit-scrollbar { width: 5px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { 
          background: #334155; 
          border-radius: 3px;
          border: 1px solid #0f172a;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #475569; }
        
        /* Focus visibility for accessibility */
        :focus-visible {
          outline: 2px solid #64748b;
          outline-offset: 2px;
        }
        
        /* Smooth scrolling */
        html { scroll-behavior: smooth; }
        
        /* Prevent text selection on interactive elements */
        button, [role="button"] { user-select: none; -webkit-user-select: none; }
      `}</style>
    </div>
  );
}