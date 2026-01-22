
import * as React from 'react';

interface TimerProps {
  timeLeft: number;
  isActive: boolean;
  toggleTimer: () => void;
  resetTimer: () => void;
}

const Timer: React.FC<TimerProps> = ({ timeLeft, isActive, toggleTimer, resetTimer }) => {
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = ((60 * 60 - timeLeft) / (60 * 60)) * 100;

  return (
    <div className="max-w-7xl mx-auto py-12 px-8 flex flex-col items-center">
      <div className="text-center mb-16 animate-fade-in">
        <h1 className="text-5xl font-black text-slate-900 tracking-tighter mb-4">Focus Engine</h1>
        <p className="text-slate-600 font-medium text-xl">Engage in uninterrupted deep work sessions.</p>
      </div>

      <div className="glass-glossy p-12 sm:p-20 rounded-[5rem] flex flex-col items-center shadow-2xl animate-fade-in" style={{ animationDelay: '0.1s' }}>
        <div className="relative w-72 h-72 sm:w-96 sm:h-96 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-white/30 shadow-[inset_0_0_20px_rgba(255,255,255,0.4)]"></div>
          
          <svg className="w-full h-full transform -rotate-90 drop-shadow-2xl">
            <circle
              cx="50%"
              cy="50%"
              r="46%"
              className="stroke-white/20 fill-none"
              strokeWidth="10"
            />
            <circle
              cx="50%"
              cy="50%"
              r="46%"
              className="stroke-blue-600 fill-none transition-all duration-300 ease-linear"
              strokeWidth="10"
              strokeDasharray="289%"
              strokeDashoffset={`${289 - (289 * progress) / 100}%`}
              strokeLinecap="round"
            />
          </svg>

          <div className="absolute flex flex-col items-center">
            <span className="text-8xl sm:text-9xl font-black text-slate-900 tracking-tighter leading-none drop-shadow-sm">
              {minutes.toString().padStart(2, '0')}<span className="text-blue-600 opacity-80">:</span>{seconds.toString().padStart(2, '0')}
            </span>
            <span className="text-xs font-black text-slate-400 uppercase tracking-[0.4em] mt-6 ml-2">Remaining</span>
          </div>
        </div>

        <div className="mt-20 flex items-center space-x-10">
          <button 
            onClick={resetTimer}
            className="p-6 rounded-[2rem] bg-white/40 border-2 border-white/60 text-slate-500 hover:text-blue-600 hover:bg-white transition-all active:scale-90 shadow-lg"
            title="Reset"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
          
          <button 
            onClick={toggleTimer}
            className={`
              w-28 h-28 rounded-full flex items-center justify-center shadow-2xl transition-all transform hover:scale-110 active:scale-95 border-4 border-white/40
              ${isActive ? 'glass-button-dark text-white' : 'glass-button text-white'}
            `}
          >
            {isActive ? (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M10 9v6m4-6v6" />
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" className="h-14 w-14 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              </svg>
            )}
          </button>

          <div className="w-20"></div>
        </div>
      </div>

      <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-10 w-full max-w-5xl animate-fade-in" style={{ animationDelay: '0.2s' }}>
         <div className="p-10 glass-glossy rounded-[3rem] text-center hover-lift">
            <h4 className="text-slate-400 text-[10px] font-black uppercase mb-4 tracking-widest">Target</h4>
            <p className="text-3xl font-black text-slate-900 tracking-tighter">60 Minutes</p>
         </div>
         <div className="p-10 glass-glossy rounded-[3rem] text-center hover-lift">
            <h4 className="text-slate-400 text-[10px] font-black uppercase mb-4 tracking-widest">Protocol</h4>
            <p className="text-3xl font-black text-slate-900 tracking-tighter">Deep Flow</p>
         </div>
         <div className="p-10 glass-glossy rounded-[3rem] text-center hover-lift">
            <h4 className="text-slate-400 text-[10px] font-black uppercase mb-4 tracking-widest">State</h4>
            <p className="text-3xl font-black text-slate-900 tracking-tighter">{isActive ? 'Locked' : 'Idle'}</p>
         </div>
      </div>
    </div>
  );
};

export default Timer;
