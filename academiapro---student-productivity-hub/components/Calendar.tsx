
import * as React from 'react';
import { Task, TaskCategory, AcademicClass } from '../types';
import { THEME_PALETTE } from '../constants';

interface CalendarProps {
  tasks: Task[];
  classes: AcademicClass[];
}

const Calendar: React.FC<CalendarProps> = ({ tasks, classes }) => {
  const [currentDate, setCurrentDate] = React.useState(new Date());
  const [selectedTask, setSelectedTask] = React.useState<Task | null>(null);

  const getDatesInRange = (startStr: string, endStr: string): Date[] => {
    const start = new Date(startStr);
    const end = new Date(endStr);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return [];
    const dates: Date[] = [];
    let current = new Date(start);
    while (current <= end) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return dates;
  };

  const parseDatesForMonth = (task: Task, viewYear: number, viewMonth: number): { date: Date; isStart: boolean; isEnd: boolean }[] => {
    const dateStr = task.dueDate;
    if (!dateStr) return [];

    const lower = dateStr.toLowerCase();
    const weekdays = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const matchedDay = weekdays.findIndex(d => lower.includes(d));

    if (matchedDay !== -1) {
      const result: { date: Date; isStart: boolean; isEnd: boolean }[] = [];
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        const testDate = new Date(viewYear, viewMonth, d);
        if (testDate.getDay() === matchedDay) {
          result.push({ date: testDate, isStart: true, isEnd: true });
        }
      }
      return result;
    }

    if (dateStr.includes(' to ')) {
      const [startS, endS] = dateStr.split(' to ');
      const range = getDatesInRange(startS, endS);
      return range
        .filter(d => d.getMonth() === viewMonth && d.getFullYear() === viewYear)
        .map(d => {
          const isStart = d.toISOString().split('T')[0] === new Date(startS).toISOString().split('T')[0];
          const isEnd = d.toISOString().split('T')[0] === new Date(endS).toISOString().split('T')[0];
          return { date: d, isStart, isEnd };
        });
    }

    const date = new Date(dateStr);
    if (!isNaN(date.getTime()) && date.getMonth() === viewMonth && date.getFullYear() === viewYear) {
      return [{ date, isStart: true, isEnd: true }];
    }

    return [];
  };

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const totalDays = daysInMonth(year, month);
  const startOffset = firstDayOfMonth(year, month);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const goToToday = () => setCurrentDate(new Date());

  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  // Map of events per day with range metadata and STABLE SORTING
  const eventsByDate = React.useMemo(() => {
    const map: Record<number, { task: Task; isStart: boolean; isEnd: boolean }[]> = {};
    
    // 1. Process all tasks and group by date
    tasks.forEach(task => {
      const occurrences = parseDatesForMonth(task, year, month);
      occurrences.forEach(({ date, isStart, isEnd }) => {
        const dayKey = date.getDate();
        if (!map[dayKey]) map[dayKey] = [];
        map[dayKey].push({ task, isStart, isEnd });
      });
    });

    // 2. APPLY STABLE SORTING: Multi-day events first, then by ID.
    // This ensures Task A is ALWAYS at the same index relative to Task B across different days.
    Object.keys(map).forEach(day => {
      const dayKey = parseInt(day);
      map[dayKey].sort((a, b) => {
        const aIsSpanning = a.task.dueDate.includes(' to ');
        const bIsSpanning = b.task.dueDate.includes(' to ');
        
        // Spanning events always go on top
        if (aIsSpanning && !bIsSpanning) return -1;
        if (!aIsSpanning && bIsSpanning) return 1;
        
        // If both are spanning or both are single-day, use ID for absolute stability
        return a.task.id.localeCompare(b.task.id);
      });
    });

    return map;
  }, [tasks, month, year]);

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <>
      <div className="max-w-7xl mx-auto py-12 px-8">
        <div className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter mb-1">Calendar</h1>
            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.3em]">Master Schedule</p>
          </div>
          
          <div className="flex items-center space-x-2 bg-white p-1 rounded-2xl border border-slate-100 shadow-sm">
            <button onClick={prevMonth} className="p-2.5 hover:bg-slate-50 rounded-xl transition-all text-slate-400 hover:text-slate-900">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 19l-7-7 7-7"/></svg>
            </button>
            
            <div className="px-6 text-center min-w-[160px]">
              <span className="text-xs font-black text-slate-900 uppercase tracking-widest">{monthName} {year}</span>
            </div>

            <button onClick={nextMonth} className="p-2.5 hover:bg-slate-50 rounded-xl transition-all text-slate-400 hover:text-slate-900">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7"/></svg>
            </button>
            
            <div className="h-5 w-[1px] bg-slate-100 mx-2"></div>
            
            <button onClick={goToToday} className="px-5 py-2 text-[10px] font-black uppercase tracking-widest text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
              Now
            </button>
          </div>
        </div>

        <div className="bg-white rounded-[3rem] overflow-hidden shadow-2xl border border-slate-100">
          <div className="grid grid-cols-7 border-b border-slate-50">
            {weekDays.map(day => (
              <div key={day} className="py-5 text-center text-[9px] font-black text-slate-400 uppercase tracking-[0.25em]">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 auto-rows-[minmax(140px,_1fr)]">
            {Array.from({ length: startOffset }).map((_, i) => (
              <div key={`offset-${i}`} className="border-r border-b border-slate-50 bg-slate-50/[0.15]"></div>
            ))}

            {Array.from({ length: totalDays }).map((_, i) => {
              const dayNum = i + 1;
              const currentDateObj = new Date(year, month, dayNum);
              const dayOfWeek = currentDateObj.getDay();
              const isToday = dayNum === new Date().getDate() && month === new Date().getMonth() && year === new Date().getFullYear();
              const dayEvents = eventsByDate[dayNum] || [];

              return (
                <div key={dayNum} className="relative pt-3 pb-2 border-r border-b border-slate-50 hover:bg-slate-50/50 transition-colors flex flex-col min-h-[140px] overflow-visible">
                  <div className="flex justify-between items-center mb-4 px-4 z-0">
                    <span className={`text-[10px] font-black ${isToday ? 'text-white bg-blue-600 w-6 h-6 flex items-center justify-center rounded-full shadow-lg shadow-blue-500/30' : 'text-slate-400 opacity-60'}`}>
                      {dayNum}
                    </span>
                  </div>

                  <div className="flex-1 space-y-1.5 pb-1">
                    {dayEvents.map((occurrence, idx) => {
                      const { task, isStart, isEnd } = occurrence;
                      const cls = classes.find(c => c.code === task.classId);
                      const theme = THEME_PALETTE.find(t => t.class === cls?.customColor) || THEME_PALETTE[0];
                      
                      const isWeekStart = dayOfWeek === 0;
                      const isWeekEnd = dayOfWeek === 6;
                      const isSpanning = task.dueDate.includes(' to ');
                      
                      const roundedLeft = isStart ? 'rounded-l-xl ml-2' : '';
                      const roundedRight = isEnd ? 'rounded-r-xl mr-2' : '';
                      const borderLeft = isStart ? 'border-l' : '';
                      const borderRight = isEnd ? 'border-r' : '';

                      // Multi-day events get higher Z-Index to always stay on top
                      const zIndex = isSpanning ? 'z-30' : 'z-20';

                      // Negative margins extend the bar past the cell border for a continuous look
                      const continuityClasses = `
                        ${!isStart ? '-ml-[1px] w-[calc(100%+2px)]' : 'w-[calc(100%-8px)]'} 
                        ${!isEnd ? '-mr-[1px]' : ''}
                      `;

                      return (
                        <div 
                          key={`${task.id}-${idx}`}
                          onClick={() => setSelectedTask(task)}
                          className={`
                            relative h-7 flex items-center px-3 text-[9px] font-bold cursor-pointer transition-all border-y border-transparent hover:brightness-95 group shadow-sm
                            ${zIndex} ${theme.light} ${theme.text} ${task.completed ? 'opacity-30 line-through' : ''}
                            ${roundedLeft} ${roundedRight} ${borderLeft} ${borderRight}
                            ${continuityClasses}
                          `}
                        >
                          <span className={`truncate w-full ${isStart || isWeekStart ? 'opacity-100' : 'opacity-0'}`}>
                            {isStart || isWeekStart ? (
                              <>
                                <span className="opacity-50 mr-1 font-black">{task.classId}</span>
                                {task.title}
                              </>
                            ) : ''}
                          </span>
                          
                          {!isStart && !isWeekStart && (
                             <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-white/20 flex items-center px-3 pointer-events-none">
                                <span className="truncate opacity-60">{task.title} (Cont.)</span>
                             </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {Array.from({ length: (7 - ((startOffset + totalDays) % 7)) % 7 }).map((_, i) => (
              <div key={`end-offset-${i}`} className="border-r border-b border-slate-50 bg-slate-50/[0.15]"></div>
            ))}
          </div>
        </div>
      </div>

      {selectedTask && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setSelectedTask(null)}></div>
          <div className="relative w-full max-w-sm bg-white rounded-[2.5rem] p-8 shadow-2xl animate-fade-in border border-slate-100 text-center">
            <div className="inline-flex items-center px-2 py-0.5 rounded-md text-[8px] font-black uppercase tracking-widest bg-blue-50 text-blue-600 mb-4">
              {selectedTask.category}
            </div>
            
            <h2 className="text-2xl font-black text-slate-900 tracking-tight leading-tight mb-1">
              {selectedTask.title}
            </h2>
            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mb-6">
              {selectedTask.classId} • {selectedTask.type}
            </p>

            <div className="grid grid-cols-1 gap-3 mb-6">
              <div className="bg-slate-50/50 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Timeline</p>
                  <p className="text-xs font-black text-slate-900">{selectedTask.dueDate}</p>
                </div>
                {selectedTask.time && (
                  <div className="text-right">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Clock</p>
                    <p className="text-xs font-black text-slate-900">{selectedTask.time}</p>
                  </div>
                )}
              </div>
            </div>

            {selectedTask.description && (
              <div className="mb-8 px-4 text-left">
                <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-2 text-center">Description</p>
                <div className="bg-slate-50/30 p-4 rounded-2xl border border-slate-50">
                  <p className="text-xs font-medium text-slate-600 leading-relaxed whitespace-pre-wrap">{selectedTask.description}</p>
                </div>
              </div>
            )}

            <button 
              onClick={() => setSelectedTask(null)}
              className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-800 transition-all active:scale-95 shadow-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Calendar;
