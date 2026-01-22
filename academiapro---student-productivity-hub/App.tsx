
import * as React from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Calendar from './components/Calendar';
import Timer from './components/Timer';
import Login from './components/Login';
import Classes from './components/Classes';
import Grades from './components/Grades';
import { Task, ViewType, TaskCategory, AcademicClass, ClassGradePolicy } from './types';

const INITIAL_CLASSES: AcademicClass[] = [
  { id: 'c1', name: 'Introductory Physics', code: 'PHYS 211', professor: 'Dr. Smith', officeHours: 'Mon/Wed 2-4 PM', credits: 4, location: 'Loomis 141', customColor: 'bg-blue-600' },
  { id: 'c2', name: 'Calculus III', code: 'MATH 241', professor: 'Gauss', officeHours: 'Tue/Thu 10-11 AM', credits: 4, location: 'Altgeld Hall', customColor: 'bg-rose-600' },
  { id: 'c3', name: 'Intro to Computing', code: 'ECE 120', professor: 'Dr. Hopper', officeHours: 'Fri 1-3 PM', credits: 4, location: 'ECEB 1015', customColor: 'bg-emerald-600' },
];

const INITIAL_TASKS: Task[] = [
  { 
    id: '1', 
    type: 'Exam', 
    title: 'Midterm 1', 
    classId: 'PHYS 211', 
    dueDate: '2026-02-16 to 2026-02-20', 
    time: 'During lab', 
    priority: 'High', 
    recurrence: 'None', 
    location: 'Lab Room', 
    extra: 'Units 1–6', 
    completed: false, 
    category: TaskCategory.EXAM 
  },
  { 
    id: '2', 
    type: 'Quiz', 
    title: 'Quiz 6', 
    classId: 'PHYS 211', 
    dueDate: '2026-03-09', 
    time: 'Discussion', 
    priority: 'Medium', 
    recurrence: 'None', 
    location: 'Discussion Room', 
    extra: 'No quiz during exam week', 
    completed: false, 
    category: TaskCategory.QUIZ 
  },
  { 
    id: '3', 
    type: 'Homework', 
    title: 'Weekly Problem Set', 
    classId: 'MATH 241', 
    dueDate: 'Every Monday', 
    time: '11:59 PM', 
    priority: 'Low', 
    recurrence: 'Weekly', 
    location: 'Online', 
    extra: 'Repeats throughout term', 
    completed: false, 
    category: TaskCategory.ASSIGNMENT 
  },
];

const App: React.FC = () => {
  const [isLoggedIn, setIsLoggedIn] = React.useState<boolean>(() => {
    return localStorage.getItem('academiapro_logged_in') === 'true';
  });
  
  const [tasks, setTasks] = React.useState<Task[]>(() => {
    const saved = localStorage.getItem('academiapro_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [classes, setClasses] = React.useState<AcademicClass[]>(() => {
    const saved = localStorage.getItem('academiapro_classes');
    return saved ? JSON.parse(saved) : INITIAL_CLASSES;
  });

  const [gradePolicies, setGradePolicies] = React.useState<ClassGradePolicy[]>(() => {
    const saved = localStorage.getItem('academiapro_grades');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentView, setCurrentView] = React.useState<ViewType>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(false);

  // Global Timer State
  const [timeLeft, setTimeLeft] = React.useState(60 * 60);
  const [isTimerActive, setIsTimerActive] = React.useState(false);
  const timerRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (isTimerActive && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsTimerActive(false);
      if (timerRef.current) clearInterval(timerRef.current);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimerActive, timeLeft]);

  const toggleTimer = () => setIsTimerActive(!isTimerActive);
  const resetTimer = () => {
    setIsTimerActive(false);
    setTimeLeft(60 * 60);
  };

  // Persistence
  React.useEffect(() => {
    localStorage.setItem('academiapro_tasks', JSON.stringify(tasks));
  }, [tasks]);

  React.useEffect(() => {
    localStorage.setItem('academiapro_classes', JSON.stringify(classes));
  }, [classes]);

  React.useEffect(() => {
    localStorage.setItem('academiapro_grades', JSON.stringify(gradePolicies));
  }, [gradePolicies]);

  React.useEffect(() => {
    localStorage.setItem('academiapro_logged_in', isLoggedIn.toString());
  }, [isLoggedIn]);

  const handleLogin = () => setIsLoggedIn(true);
  const handleLogout = () => setIsLoggedIn(false);

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const addTask = (taskData: any) => {
    const newTask: Task = {
      ...taskData,
      id: Math.random().toString(36).substr(2, 9),
      completed: false,
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const addClass = (classData: Omit<AcademicClass, 'id'>) => {
    const newClass: AcademicClass = {
      ...classData,
      id: Math.random().toString(36).substr(2, 9)
    };
    setClasses(prev => [...prev, newClass]);
  };

  const updateClass = (updatedClass: AcademicClass) => {
    setClasses(prev => prev.map(c => c.id === updatedClass.id ? updatedClass : c));
  };

  const deleteClass = (id: string) => {
    setClasses(prev => prev.filter(c => c.id !== id));
    setGradePolicies(prev => prev.filter(p => p.classId !== id));
    const classCode = classes.find(cl => cl.id === id)?.code;
    if (classCode) {
      setTasks(prev => prev.filter(t => t.classId !== classCode));
    }
  };

  const handleSyncClassTasks = (classCode: string, newClassTasks: Task[]) => {
    setTasks(prev => {
      const otherTasks = prev.filter(t => t.classId !== classCode);
      return [...otherTasks, ...newClassTasks];
    });
  };

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-transparent overflow-hidden">
      <Sidebar 
        currentView={currentView} 
        setView={setCurrentView} 
        isOpen={isSidebarOpen}
        toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-20 flex items-center justify-between px-6 lg:px-12 bg-white/50 border-b border-slate-100 shrink-0 z-30">
          <div className="flex items-center space-x-6 lg:hidden">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-3 -ml-3 text-slate-400 hover:text-slate-900 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <span className="font-black text-slate-900 tracking-tighter text-xl italic">A.</span>
          </div>

          <div className="hidden lg:block text-slate-400 font-bold tracking-[0.2em] text-[10px] uppercase">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </div>

          <div className="flex items-center space-x-10">
            <button className="p-2 text-slate-300 hover:text-slate-900 transition-all relative">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-blue-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="flex items-center space-x-4 group cursor-pointer">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-slate-900 tracking-tight leading-none mb-1">Alex Johnson</p>
                <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Operator</p>
              </div>
              <div className="w-10 h-10 rounded-2xl overflow-hidden shadow-xl border border-slate-100 group-hover:scale-105 transition-all">
                <img src="https://picsum.photos/seed/student/200/200" alt="Profile" className="w-full h-full object-cover" />
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto relative bg-slate-50/20">
          <div key={currentView} className="h-full">
            {currentView === 'dashboard' && (
              <Dashboard 
                tasks={tasks} 
                classes={classes} 
                onToggleTask={toggleTask} 
                onAddTask={addTask} 
                setView={setCurrentView}
                timerState={{ timeLeft, isTimerActive, toggleTimer, resetTimer }}
              />
            )}
            {currentView === 'classes' && (
              <Classes 
                classes={classes} 
                tasks={tasks}
                onAddClass={addClass} 
                onUpdateClass={updateClass} 
                onDeleteClass={deleteClass} 
                onSyncClassTasks={handleSyncClassTasks}
                setView={setCurrentView}
              />
            )}
            {currentView === 'grades' && (
              <Grades
                classes={classes}
                policies={gradePolicies}
                onUpdatePolicies={setGradePolicies}
              />
            )}
            {currentView === 'calendar' && (
              <Calendar tasks={tasks} classes={classes} />
            )}
            {currentView === 'timer' && (
              <Timer timeLeft={timeLeft} isActive={isTimerActive} toggleTimer={toggleTimer} resetTimer={resetTimer} />
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
