import { useState, useEffect, useRef } from 'react';

export default function TaskItem({ task, onToggle, onDelete, onUpdate }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  
  const itemRef = useRef(null);
  const editInputRef = useRef(null);

  // Constants for consistency
  const PRIORITIES = {
    high: { label: 'High', color: 'bg-red-500/20 text-red-300 border-red-500/30', dot: 'bg-red-400' },
    medium: { label: 'Medium', color: 'bg-amber-500/20 text-amber-300 border-amber-500/30', dot: 'bg-amber-400' },
    low: { label: 'Low', color: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', dot: 'bg-emerald-400' }
  };

  // Close actions menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (itemRef.current && !itemRef.current.contains(e.target)) {
        setShowActions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus edit input when entering edit mode
  useEffect(() => {
    if (isEditing && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [isEditing]);



  // Keyboard shortcuts handler
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Skip if typing in an input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      
      if (e.key === 'Delete' && isHovered && !isEditing) {
        e.preventDefault();
        handleDelete();
      }
      if (e.key === ' ' && isHovered && !isEditing) {
        e.preventDefault();
        onToggle(task.id, !task.completed);
      }
      if (e.key === 'e' && isHovered && !isEditing) {
        e.preventDefault();
        handleStartEdit();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isHovered, isEditing, task]);

  // Delete with animation
  const handleDelete = () => {
    setIsDeleting(true);
    setShowActions(false);
    setTimeout(() => {
      onDelete(task.id);
    }, 280);
  };

  // Start inline editing
  const handleStartEdit = () => {
    setEditTitle(task.title);
    setIsEditing(true);
    setShowActions(false);
  };

  // Save edited title
 const handleSaveEdit = () => {
  const trimmed = editTitle.trim();
  if (trimmed && trimmed !== task.title && onUpdate) {
    onUpdate(task.id, { title: trimmed });
  }
  setIsEditing(false);
};

  // Cancel editing
  const cancelEdit = () => {
    setEditTitle(task.title);
    setIsEditing(false);
  };

  // Format relative time display
  const formatRelativeTime = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Check if task is overdue
  const isOverdue = task.dueDate && !task.completed 
    ? new Date(task.dueDate) < new Date() 
    : false;

  // Get priority styling
  const priorityStyle = task.priority ? PRIORITIES[task.priority] : null;

  return (
    <div
      ref={itemRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => { setIsHovered(false); setShowActions(false); }}
      className={`group relative mb-3 rounded-2xl border transition-all duration-300 ${
        isDeleting 
          ? 'opacity-0 scale-95 -translate-x-4 pointer-events-none' 
          : task.completed
            ? 'bg-cyan-500/20 text-white border-text-white/40 hover:shadow-lg hover:shadow-cyan-50' 
            : 'bg-cyan-800/60 border-white hover:border-white hover:shadow-lg hover:shadow-cyan-900/40'
      } ${isHovered ? 'ring-1 ring-cyan-500/40' : ''}`}
      role="listitem"
      aria-label={`Task: ${task.title}${task.completed ? ' (completed)' : ''}`}
    >
      {/* Priority Accent Bar */}
      {!task.completed && task.priority && (
        <div className={`absolute left-0 top-3 bottom-3 w-1 rounded-r-full ${priorityStyle?.dot}`} />
      )}

      {/* Completed Status Bar */}
      {task.completed && (
        <div className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-emerald-500/60" />
      )}

      <div className="flex items-start justify-between p-4 pl-6">
        {/* Left Section: Checkbox + Content */}
        <div className="flex items-start gap-3 flex-1 min-w-0">
          
          {/* Animated Checkbox */}
          <button
            // onClick={() => onToggle(task.id, !task.completed)}
            onClick={() => onToggle(task.id, task.completed)}
            className={`relative mt-1 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-cyan-900 ${
              task.completed 
                ? 'bg-linear-to-br from-emerald-500 to-emerald-600 border-emerald-500 shadow-lg shadow-emerald-900/30' 
                : 'border-white hover:border-white hover:bg-cyan-700/50'
            }`}
            aria-label={task.completed ? 'Mark as incomplete' : 'Mark as complete'}
            aria-checked={task.completed}
            role="checkbox"
          >
            {task.completed && (
              <svg className="w-4 h-4 text-white animate-checkmark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
              </svg>
            )}
            {/* Click ripple */}
            <span className="absolute inset-0 rounded-full bg-cyan-400/20 scale-0 transition-transform active:scale-150" />
          </button>

          {/* Task Content Area */}
          <div className="flex-1 min-w-0">
            {isEditing ? (
              // Inline Edit Mode
              <div className="flex items-center gap-2">
                <input
                  ref={editInputRef}
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onBlur={handleSaveEdit}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveEdit();
                    if (e.key === 'Escape') cancelEdit();
                  }}
                  className="flex-1 px-3 py-1.5 text-white bg-cyan-700 border border-white rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400 text-base font-medium placeholder-cyan-400"
                  placeholder="Task title..."
                  aria-label="Edit task title"
                  maxLength={100}
                />
                <div className="flex gap-1">
                  <button 
                    onClick={handleSaveEdit}
                    className="p-1.5 text-white hover:bg-emerald-500/20 rounded-lg transition"
                    aria-label="Save changes"
                    title="Save (Enter)"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </button>
                  <button 
                    onClick={cancelEdit}
                    className="p-1.5 text-white hover:bg-cyan-700 rounded-lg transition"
                    aria-label="Cancel editing"
                    title="Cancel (Esc)"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            ) : (
              // View Mode
              <>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className={`font-medium transition-colors ${
                    task.completed 
                      ? 'line-through text-white' 
                      : 'text-cyan-100 group-hover:text-cyan-50'
                  }`}>
                    {task.title}
                  </span>
                  
                  {/* Priority Badge */}
                  {priorityStyle && !task.completed && (
                    <span className={`px-2 py-0.5 text-base font-semibold rounded-full border ${priorityStyle.color}`}>
                      {priorityStyle.label}
                    </span>
                  )}
                  
                  {/* Completed Badge */}
                  {task.completed && (
                    <span className="px-2 py-0.5 text-base font-semibold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Completed
                    </span>
                  )}
                </div>
                
                {/* Metadata: Created & Due Dates */}
                {(task.createdAt || task.dueDate) && (
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-base">
                    {task.createdAt && (
                      <span className="flex items-center gap-1.5 text-cyan-50">
                        <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {formatRelativeTime(task.createdAt)}
                      </span>
                    )}
                    
                    {task.dueDate && !task.completed && (
                      <span className={`flex items-center gap-1.5 ${
                        isOverdue ? 'text-red-400 font-medium' : 'text-cyan-50'
                      }`}>
                        <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className={isOverdue ? 'animate-pulse' : ''}>
                          Due {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </span>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right Section: Action Buttons */}
        <div className="flex items-center gap-1 ml-3">
          
          {/* Actions Menu Toggle */}
          <button
            onClick={() => setShowActions(!showActions)}
            className={`p-2 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-cyan-900 ${
              showActions || isHovered
                ? 'text-white bg-cyan-700/60 hover:bg-cyan-600' 
                : 'text-white hover:text-black-300 hover:bg-cyan-700/30'
            }`}
            aria-label="Task actions"
            aria-expanded={showActions}
            title="More actions"
          >
            <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
            </svg>
          </button>

          {/* Actions Dropdown Menu */}
          {showActions && (
            <div 
              className="absolute right-14 top-2 w-44 bg-cyan-800 rounded-xl shadow-xl shadow-cyan-900/50 border border-white py-1 z-20 animate-dropdown"
              role="menu"
            >
              <button
                onClick={handleStartEdit}
                className="w-full px-4 py-2.5 text-left text-base text-white hover:bg-cyan-700 flex items-center gap-2.5 transition rounded-lg mx-1"
                role="menuitem"
              >
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit
                <kbd className="ml-auto text-base text-white bg-cyan-700 px-1.5 py-0.5 rounded">E</kbd>
              </button>
              
              <button
                onClick={() => {
                  // onToggle(task.id, !task.completed);
                  onToggle(task.id, task.completed);
                  setShowActions(false);
                }}
                className="w-full px-4 py-2.5 text-left text-base text-white hover:bg-cyan-700 flex items-center gap-2.5 transition rounded-lg mx-1"
                role="menuitem"
              >
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {task.completed ? 'Mark Active' : 'Mark Done'}
              </button>
              
              <div className="my-1 border-t border-white" />
              
              <button
                onClick={handleDelete}
                className="w-full px-4 py-2.5 text-left text-base text-red-400 hover:bg-red-500/20 flex items-center gap-2.5 transition rounded-lg mx-1"
                role="menuitem"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete
                <kbd className="ml-auto text-base text-white bg-cyan-700 px-1.5 py-0.5 rounded">Del</kbd>
              </button>
            </div>
          )}

          {/* Quick Delete Button (Hover Reveal) */}
          <button
            onClick={handleDelete}
            className={`p-2 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:ring-offset-2 focus:ring-offset-cyan-900 ${
              isHovered 
                ? 'text-red-400 hover:text-red-300 hover:bg-red-500/20 scale-100' 
                : 'text-transparent hover:text-red-400 scale-90 pointer-events-none'
            }`}
            aria-label="Delete task"
            title="Delete (Del)"
          >
            <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Completion Celebration Effect */}
      {task.completed && isHovered && !isDeleting && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl" aria-hidden="true">
          {['✨', '✓', '★'].map((symbol, i) => (
            <span
              key={i}
              className="absolute text-base text-emerald-400/80 animate-float-up"
              style={{
                left: `${25 + i * 25}%`,
                animationDelay: `${i * 120}ms`,
                animationDuration: `${0.7 + i * 0.15}s`
              }}
            >
              {symbol}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}