
import * as React from 'react';
import { Task, TaskCategory, AcademicClass, ViewType } from '../types';
import { THEME_PALETTE, getCountdown } from '../constants';

interface DashboardProps {
  tasks: Task[];
  classes: AcademicClass[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<Task, 'id' | 'completed'>) => void;
  setView: (view: ViewType) => void;
  timerState: {
    timeLeft: number;
    isTimerActive: boolean;
    toggleTimer: () => void;
    resetTimer: () => void;
  };
}

const Dashboard: React.FC<DashboardProps> = ({ tasks, classes, onToggleTask, onAddTask, setView, timerState }) => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [preselectedClass, setPreselectedClass] = React.useState<string>('OTHERS');

  const openNewTaskModal = (classCode?: string) => {
    setPreselectedClass(classCode || 'OTHERS');
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const classId = formData.get('classId') as string;
    const category = formData.get('category') as TaskCategory;
    
    const taskData = {
      title: formData.get('title') as string,
      classId: classId,
      type: category,
      category: category,
      dueDate: formData.get('dueDate') as string,
      time: formData.get('time') as string || '',
      priority: (formData.get('priority') as 'High' | 'Medium' | 'Low') || 'Medium',
      description: '',
    };
    onAddTask(taskData);
    setIsModalOpen(false);
  };

  const getNextMilestone = (classCode: string, categories: TaskCategory[]) => {
    const relevantTasks = tasks
      .filter(t => t.classId === classCode && !t.completed && categories.includes(t.category))
      .sort((a, b) => {
        const dateA = new Date(a.dueDate.split(' to ')[0]);
        const dateB = new Date(b.dueDate.split(' to ')[0]);
        return dateA.getTime() - dateB.getTime();
      });
    return relevantTasks[0] || null;
  };

  const renderCountdown = (days: number | null) => {
    if (days === null) return null;
    const colorClass = days <= 3 ? 'text-rose-600 bg-rose-50' : 'text-slate-500 bg-slate-100';
    return (
      <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-tight ${colorClass}`}>
        {days === 0 ? 'Today' : `${days}d`}
      </span>
    );
  };

  const today = new Date().toISOString().split('T')[0];

  const { timeLeft, isTimerActive, toggleTimer, resetTimer } = timerState;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <>
      <div className="max-w-7xl mx-auto py-12 px-8 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="flex-1">
            <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-3 italic">Workspace</h1>
            <div className="flex flex-wrap items-center gap-6">
              <p className="text-slate-400 font-bold text-[11px] uppercase tracking-[0.4em] flex items-center shrink-0">
                <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                Strategic Intelligence Hub
              </p>
              
              {/* Mini Timer Widget */}
              <div className="flex items-center space-x-3 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm glass-glossy">
                <div className="flex items-center space-x-2 mr-1">
                  <div className={`w-1.5 h-1.5 rounded-full ${isTimerActive ? 'bg-blue-500 animate-pulse' : 'bg-slate-300'}`}></div>
                  <span className="text-[13px] font-black text-slate-800 tracking-tighter w-10">
                    {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
                  </span>
                </div>
                <div className="flex items-center space-x-1 border-l border-slate-100 pl-3">
                  <button 
                    onClick={toggleTimer} 
                    className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors"
                    title={isTimerActive ? "Pause" : "Start"}
                  >
                    {isTimerActive ? (
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>
                    ) : (
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                    )}
                  </button>
                  <button 
                    onClick={resetTimer} 
                    className="p-1.5 text-slate-300 hover:text-rose-500 transition-colors"
                    title="Reset"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => setView('classes')}
              className="bg-white border border-slate-200 text-slate-900 px-6 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 active:scale-95 transition-all shadow-sm flex items-center group shrink-0"
            >
              <svg className="w-4 h-4 mr-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Edit Classes
            </button>
            <button 
              onClick={() => openNewTaskModal()}
              className="bg-blue-600 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-700 active:scale-95 transition-all shadow-xl flex items-center group shrink-0"
            >
              <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M12 4v16m8-8H4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Add Todo
            </button>
          </div>
        </div>

        {/* Units Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {classes.map((cls) => {
            const theme = THEME_PALETTE.find(t => t.class === cls.customColor) || THEME_PALETTE[0];
            const nextExam = getNextMilestone(cls.code, [TaskCategory.EXAM, TaskCategory.QUIZ]);
            const nextAssignment = getNextMilestone(cls.code, [TaskCategory.ASSIGNMENT, TaskCategory.PROJECT, TaskCategory.LAB]);
            
            const examDays = nextExam ? getCountdown(nextExam.dueDate) : null;
            const assignDays = nextAssignment ? getCountdown(nextAssignment.dueDate) : null;

            return (
              <div key={cls.id} className="relative bg-white rounded-[3.5rem] p-10 border border-slate-100 shadow-xl hover:shadow-2xl transition-all overflow-hidden group">
                <button 
                  onClick={() => openNewTaskModal(cls.code)}
                  className="absolute top-8 right-8 w-8 h-8 flex items-center justify-center rounded-full border border-slate-100 text-slate-300 hover:text-blue-500 hover:border-blue-200 hover:bg-blue-50/50 transition-all duration-300 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0 z-10"
                  title="Quick Add Task"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path d="M12 7v10m5-5H7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>

                <div className="flex justify-between items-start mb-12">
                  <div className="space-y-1">
                    <h3 className={`text-5xl font-black ${theme.text} tracking-tighter leading-none mb-2 uppercase`}>{cls.code}</h3>
                    <div className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] flex items-center">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2"></span>
                      Active Unit
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className={`p-6 rounded-[2.5rem] border transition-all ${nextExam ? 'bg-rose-50/20 border-rose-100' : 'bg-slate-50/40 border-dashed border-slate-100'}`}>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Next Exam</span>
                      {renderCountdown(examDays)}
                    </div>
                    {nextExam ? (
                      <div>
                        <p className="text-sm font-black text-slate-900 mb-1 truncate">{nextExam.title}</p>
                        <p className="text-[10px] font-bold text-slate-400">{nextExam.dueDate}</p>
                      </div>
                    ) : (
                      <p className="text-[10px] font-black text-slate-300 uppercase italic">Cleared</p>
                    )}
                  </div>

                  <div className={`p-6 rounded-[2.5rem] border transition-all ${nextAssignment ? 'bg-blue-50/20 border-blue-100' : 'bg-slate-50/40 border-dashed border-slate-100'}`}>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Next Assignment</span>
                      {renderCountdown(assignDays)}
                    </div>
                    {nextAssignment ? (
                      <div>
                        <p className="text-sm font-black text-slate-900 mb-1 truncate">{nextAssignment.title}</p>
                        <p className="text-[10px] font-bold text-slate-400">{nextAssignment.dueDate}</p>
                      </div>
                    ) : (
                      <p className="text-[10px] font-black text-slate-300 uppercase italic">Cleared</p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          <div className="relative bg-slate-50/50 rounded-[3.5rem] p-10 border border-slate-200 border-dashed flex flex-col justify-between group">
            <button 
              onClick={() => openNewTaskModal('OTHERS')}
              className="absolute top-8 right-8 w-8 h-8 rounded-full border border-slate-200 text-slate-300 hover:text-slate-900 hover:bg-white transition-all duration-300 opacity-0 group-hover:opacity-100 flex items-center justify-center z-10"
              title="Quick Add Personal"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M12 7v10m5-5H7" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            <div className="relative">
              <h3 className="text-5xl font-black text-slate-900 tracking-tighter leading-none mb-2 uppercase">Others</h3>
              <div className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] flex items-center mb-10">
                <span className="w-1.5 h-1.5 bg-slate-400 rounded-full mr-2"></span>
                Personal Ledger
              </div>
              
              <div className="space-y-3">
                {tasks.filter(t => t.classId === 'OTHERS' && !t.completed).slice(0, 3).map(task => (
                  <div key={task.id} className="flex items-center space-x-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm group/task">
                    <button 
                      onClick={() => onToggleTask(task.id)}
                      className="w-5 h-5 border-2 border-slate-200 rounded-lg flex items-center justify-center hover:border-blue-500 transition-colors shrink-0"
                    >
                      {task.completed && <div className="w-2.5 h-2.5 bg-blue-500 rounded-sm"></div>}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-slate-700 truncate">{task.title}</p>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">{task.dueDate}</p>
                    </div>
                  </div>
                ))}
                {tasks.filter(t => t.classId === 'OTHERS' && !t.completed).length === 0 && (
                  <p className="text-[10px] font-black text-slate-300 uppercase italic">No general tasks pending.</p>
                )}
              </div>
            </div>
            
            <button 
              onClick={() => openNewTaskModal('OTHERS')}
              className="mt-8 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors flex items-center"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
              Manage General
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          <form 
            onSubmit={handleSubmit}
            className="relative w-full max-w-md bg-white rounded-[3.5rem] p-10 animate-fade-in shadow-2xl border border-slate-100"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase">Add Todo</h2>
              <button type="button" onClick={() => setIsModalOpen(false)} className="p-2 text-slate-300 hover:text-slate-900 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
            
            <div className="space-y-6">
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Title</label>
                  <input required name="title" autoFocus placeholder="What needs to be done?" className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm text-slate-900 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all outline-none" />
               </div>
               
               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Class Assignment</label>
                     <select 
                       name="classId" 
                       defaultValue={preselectedClass}
                       className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-[10px] uppercase tracking-widest focus:bg-white transition-all outline-none cursor-pointer"
                     >
                       {classes.map(c => <option key={c.id} value={c.code}>{c.code}</option>)}
                       <option value="OTHERS">Others</option>
                     </select>
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                     <select 
                       name="category" 
                       className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-[10px] uppercase tracking-widest focus:bg-white transition-all outline-none cursor-pointer"
                     >
                       <option value={TaskCategory.ASSIGNMENT}>Assignment</option>
                       <option value={TaskCategory.PROJECT}>Project</option>
                       <option value={TaskCategory.EVENT}>Event</option>
                       <option value={TaskCategory.OTHER}>Other</option>
                       <option value={TaskCategory.EXAM}>Exam</option>
                       <option value={TaskCategory.QUIZ}>Quiz</option>
                     </select>
                  </div>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Deadline</label>
                     <div className="relative group">
                        <input 
                          required 
                          type="date" 
                          name="dueDate" 
                          defaultValue={today}
                          className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-sm text-slate-900 focus:bg-white transition-all outline-none cursor-pointer appearance-none" 
                        />
                        <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-300">
                           <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                        </div>
                     </div>
                  </div>
                  <div className="space-y-2">
                     <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Priority</label>
                     <select name="priority" className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl font-black text-[10px] uppercase tracking-widest focus:bg-white transition-all outline-none cursor-pointer">
                       <option value="High">High</option>
                       <option value="Medium" selected>Medium</option>
                       <option value="Low">Low</option>
                     </select>
                  </div>
               </div>
            </div>

            <button type="submit" className="w-full mt-10 bg-blue-600 text-white py-5 rounded-[2rem] font-black uppercase tracking-widest text-[10px] hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/20 active:scale-95">
              Sync to Terminal
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default Dashboard;
