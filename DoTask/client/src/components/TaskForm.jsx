import { useState, useEffect, useRef } from 'react';

/**
 * DoTask - Professional Task Input Component
 * A polished, accessible task creation form with dark cyan theme
 */
export default function TaskForm({ onSubmit, loading }) {
  const [title, setTitle] = useState('');
  const [formError, setFormError] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [showClear, setShowClear] = useState(false);
  const [justSubmitted, setJustSubmitted] = useState(false);
  
  const inputRef = useRef(null);
  const formRef = useRef(null);

  // Constants
  const MAX_CHARS = 100;
  const MIN_CHARS = 2;
  const SUGGESTIONS = [
    { icon: '📅', text: 'Schedule meeting' },
    { icon: '🛒', text: 'Buy groceries' },
    { icon: '💡', text: 'Brainstorm ideas' }
  ];

  // Auto-focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Toggle clear button visibility
  useEffect(() => {
    setShowClear(title.trim().length > 0 && !loading);
  }, [title, loading]);

  // Reset submission animation state
  useEffect(() => {
    if (justSubmitted) {
      const timer = setTimeout(() => setJustSubmitted(false), 600);
      return () => clearTimeout(timer);
    }
  }, [justSubmitted]);

  // Keyboard shortcuts: Escape to clear, Enter handled by form
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && title && !loading) {
        e.preventDefault();
        handleClear();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [title, loading]);

  // Validation and submission handler
  const handleSubmit = (e) => {
    e.preventDefault();
    
    const trimmedTitle = title.trim();
    
    if (trimmedTitle.length < MIN_CHARS) {
      setFormError(`Minimum ${MIN_CHARS} characters required`);
      triggerShakeAnimation();
      inputRef.current?.focus();
      return;
    }

    setFormError('');
    onSubmit(trimmedTitle);
    resetForm();
    setJustSubmitted(true);
  };

  // Clear input and reset states
  const handleClear = () => {
    setTitle('');
    setFormError('');
    inputRef.current?.focus();
  };

  // Reset form to initial state
  const resetForm = () => {
    setTitle('');
    setFormError('');
    inputRef.current?.focus();
  };

  // Trigger visual feedback for validation errors
  const triggerShakeAnimation = () => {
    formRef.current?.classList.add('animate-shake');
    setTimeout(() => formRef.current?.classList.remove('animate-shake'), 300);
  };

  // Character count calculations
  const charCount = title.length;
  const charProgress = Math.min((charCount / MAX_CHARS) * 100, 100);
  const isNearLimit = charCount > MAX_CHARS * 0.8;
  const isOverLimit = charCount >= MAX_CHARS;
  const isDisabled = loading || title.trim().length < MIN_CHARS || isOverLimit;

  return (
    <>
      <form
        ref={formRef}
        onSubmit={handleSubmit}
        className={`relative mb-10 transition-all duration-300 ${
          justSubmitted ? 'animate-success-pop' : ''
        }`}
        role="form"
        aria-label="Create new task"
      >

        {/* Success Feedback */}
        {justSubmitted && (
          <div 
            className="absolute -top-6 text-white left-1/2 -translate-x-1/2 flex gap-1.5 pointer-events-none z-10"
            aria-hidden="true"
          >
            {['✓', '★', '◆'].map((symbol, i) => (
              <span
                key={i}
                className="text-white text-base animate-float-up"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                {symbol}
              </span>
            ))}
          </div>
        )}

        {/* Input Container */}
        <div
          className={`relative flex items-center gap-3 p-2 rounded-2xl transition-all duration-300 border ${
            isFocused
              ? 'bg-cyan-800/80 border-white shadow-lg shadow-cyan-900/40 ring-1 ring-cyan-400/50'
              : 'bg-cyan-800/50 border-white hover:border-white shadow-md'
          } ${formError ? 'border-red-500 ring-1 ring-red-500/30' : ''}`}
        >
          {/* Accent Indicator */}
          <div
            className={`w-1 rounded-full transition-all duration-300 ${
              formError
                ? 'bg-red-500'
                : isFocused
                ? 'bg-linear-to-b from-cyan-300 to-cyan-500'
                : 'bg-cyan-600'
            }`}
          />

          {/* Text Input */}
          <input
            ref={inputRef}
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setFormError('');
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="Add a new task..."
            className={`flex-1 px-3 py-3 bg-transparent border-none focus:outline-none text-white placeholder-cyan-400 text-base font-medium transition-colors ${
              loading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            disabled={loading}
            maxLength={MAX_CHARS}
            aria-label="Task title"
            aria-invalid={!!formError}
            aria-describedby={formError ? 'task-error' : undefined}
          />

          {/* Clear Button */}
          {showClear && (
            <button
              type="button"
              onClick={handleClear}
              className="p-2 text-white hover:text-white hover:bg-cyan-700/50 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-cyan-900"
              aria-label="Clear input"
              title="Clear (Esc)"
            >
              <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isDisabled}
            className={`relative px-5 py-3 font-semibold rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-400 focus:ring-offset-cyan-900 ${
              isDisabled
                ? 'bg-cyan-700 text-white cursor-not-allowed'
                : 'bg-linear-to-r from-cyan-500 to-cyan-600 text-white hover:from-cyan-400 hover:to-cyan-500 active:scale-[0.98] shadow-lg shadow-cyan-900/30 hover:shadow-cyan-900/50'
            }`}
            aria-busy={loading}
          >
            {/* Button Content */}
            <span className={`flex items-center gap-2 transition-opacity duration-200 ${
              loading ? 'opacity-0' : 'opacity-100'
            }`}>
              <span className="hidden sm:inline">Add</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </span>
            
            {/* Loading State */}
            {loading && (
              <span className="absolute inset-0 flex items-center justify-center">
                <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </span>
            )}

            {/* Success State */}
            {justSubmitted && !loading && (
              <span className="absolute inset-0 flex items-center justify-center animate-checkmark">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              </span>
            )}
          </button>
        </div>

        {/* Status Bar: Error / Character Count */}
        <div className="flex items-center justify-between mt-3 px-1">
          <div className="flex items-center gap-2 min-h-5">
            {formError ? (
              <span 
                id="task-error"
                className="text-red-400 text-base font-medium flex items-center gap-1.5 animate-fade-in"
                role="alert"
              >
                <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {formError}
              </span>
            ) : (
              <span className={`text-sm font-medium transition-colors ${
                isNearLimit ? 'text-amber-400' : 'text-white'
              }`}>
                {charCount} / {MAX_CHARS}
              </span>
            )}
          </div>
          
          {/* Character Progress Indicator */}
          <div className="w-28 h-1.5 bg-cyan-400/50 rounded-full overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-300 ${
                isOverLimit 
                  ? 'bg-red-500' 
                  : isNearLimit 
                    ? 'bg-linear-to-r from-amber-400 to-orange-400' 
                    : 'bg-linear-to-r from-cyan-400 to-cyan-300'
              }`}
              style={{ width: `${charProgress}%` }}
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Quick Suggestions */}
        {!title && !loading && (
          <div className="flex flex-wrap gap-2 mt-5 animate-fade-in">
            <span className="text-base text-white mr-2 self-center">Try:</span>
            {SUGGESTIONS.map((suggestion, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setTitle(suggestion.text);
                  inputRef.current?.focus();
                }}
                className="px-3.5 py-1.5 text-sm font-medium text-white bg-cyan-700/60 hover:bg-cyan-600 border border-white hover:border-white rounded-full transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-cyan-900"
              >
                <span className="mr-1.5">{suggestion.icon}</span>
                {suggestion.text}
              </button>
            ))}
          </div>
        )}

        {/* Keyboard Shortcuts Hint */}
        <div className="absolute -bottom-8 right-0 text-sm text-white hidden sm:flex items-center gap-2">
          <kbd className="px-2 py-0.5 bg-cyan-700/50 rounded border border-white font-mono text-white">↵</kbd>
          <span className="text-white">add</span>
          <span className="text-white">•</span>
          <kbd className="px-2 py-0.5 bg-cyan-700/50 rounded border border-white font-mono text-white">Esc</kbd>
          <span className="text-white">clear</span>
        </div>
      </form>

      {/* Professional Animation Styles */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-3px); }
          75% { transform: translateX(3px); }
        }
        @keyframes success-pop {
          0% { transform: scale(1); }
          40% { transform: scale(1.015); }
          100% { transform: scale(1); }
        }
        @keyframes float-up {
          0% { opacity: 1; transform: translateY(0) scale(1); }
          100% { opacity: 0; transform: translateY(-16px) scale(1.1); }
        }
        @keyframes checkmark {
          0% { transform: scale(0); opacity: 0; }
          60% { transform: scale(1.15); }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-shake { animation: shake 0.25s ease-in-out; }
        .animate-success-pop { animation: success-pop 0.35s ease-out; }
        .animate-float-up { animation: float-up 0.5s ease-out forwards; }
        .animate-checkmark { animation: checkmark 0.25s ease-out forwards; }
        .animate-fade-in { animation: fade-in 0.25s ease-out forwards; }
        
        /* Custom scrollbar for dark theme */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #0f172a;
        }
        ::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #475569;
        }
      `}</style>
    </>
  );
}