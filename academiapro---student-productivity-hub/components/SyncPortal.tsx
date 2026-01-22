
import * as React from 'react';
import { Task, TaskCategory, AcademicClass } from '../types';

interface SyncPortalProps {
  tasks: Task[];
  classes: AcademicClass[];
  onSync: (newTasks: Task[], newClasses: AcademicClass[]) => void;
}

const SyncPortal: React.FC<SyncPortalProps> = ({ tasks, classes, onSync }) => {
  const [dragActive, setDragActive] = React.useState(false);
  const [syncStatus, setSyncStatus] = React.useState<'idle' | 'success' | 'error'>('idle');

  const generateManifest = () => {
    let content = `# ACADEMIAPRO ACADEMIC MANIFEST\n`;
    content += `# 10-Field Format: TYPE | TITLE | CLASS/CODE | DATE_OR_RANGE | TIME | PRIORITY | RECURRENCE | LOCATION | EXTRA | DESCRIPTION\n`;
    content += `# Range Support: Use "YYYY-MM-DD to YYYY-MM-DD" in the DATE field for spans.\n\n`;

    // Classes Section
    content += `[CLASS]\n`;
    if (classes.length === 0) {
      content += `# Example: Class | Organic Chemistry | CHEM 232 | - | Mon 10am | - | - | Lab 4 | 3 Credits | Advanced study of carbon compounds\n`;
    } else {
      classes.forEach(c => {
        content += `Class | ${c.name || ''} | ${c.code} | - | ${c.officeHours || '-'} | - | - | ${c.location || '-'} | ${c.credits || '0'} Credits | ${c.description || '-'}\n`;
      });
    }
    content += `\n`;

    // Tasks Sections
    const taskCategories = Object.values(TaskCategory);
    taskCategories.forEach(category => {
      const catTasks = tasks.filter(t => t.category === category);
      content += `[${category.toUpperCase()}]\n`;
      if (catTasks.length === 0) {
        content += `# Example: ${category} | Sample | COURSE 101 | 2026-01-01 to 2026-01-05 | 10am | Med | None | Room 1 | Note | Detailed instructions\n`;
      } else {
        catTasks.forEach(t => {
          content += `${t.type} | ${t.title} | ${t.classId} | ${t.dueDate} | ${t.time || ''} | ${t.priority} | ${t.recurrence || 'None'} | ${t.location || ''} | ${t.extra || ''} | ${t.description || ''}\n`;
        });
      }
      content += `\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AcademiaPro_Backup_${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const parseManifest = (text: string) => {
    const lines = text.split('\n');
    const newTasks: Task[] = [];
    const newClasses: AcademicClass[] = [];
    let currentMode: 'task' | 'class' = 'task';
    // Fix: Using TaskCategory.OTHER as default instead of non-existent TaskCategory.GENERAL
    let currentCategory: TaskCategory = TaskCategory.OTHER;

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;

      if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
        const header = trimmed.substring(1, trimmed.length - 1).toUpperCase();
        if (header === 'CLASS') {
          currentMode = 'class';
        } else {
          currentMode = 'task';
          const found = Object.values(TaskCategory).find(c => c.toUpperCase().replace('_', '') === header.replace('_', ''));
          if (found) currentCategory = found;
        }
        return;
      }

      const parts = trimmed.split('|').map(p => p.trim());
      if (parts.length >= 4) {
        const [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10] = parts;
        
        if (currentMode === 'class') {
          newClasses.push({
            id: Math.random().toString(36).substr(2, 9),
            name: p2 || 'Unnamed Class',
            code: p3 || 'UNKNOWN',
            officeHours: p5 !== '-' ? p5 : '',
            credits: p9?.replace(' Credits', '') || '0',
            location: p8 !== '-' ? p8 : '',
            description: p10 !== '-' ? p10 : '',
          });
        } else {
          newTasks.push({
            id: Math.random().toString(36).substr(2, 9),
            type: p1 || currentCategory,
            title: p2 || 'Untitled',
            classId: p3 || 'GENERAL',
            dueDate: p4 || '',
            time: p5 || '',
            priority: (p6 as any) || 'Medium',
            recurrence: p7 || 'None',
            location: p8 || '',
            extra: p9 || '',
            description: p10 || '',
            completed: false,
            category: currentCategory
          });
        }
      }
    });

    if (newTasks.length > 0 || newClasses.length > 0) {
      onSync(newTasks, newClasses);
      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 3000);
    } else {
      setSyncStatus('error');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => parseManifest(event.target?.result as string);
      reader.readAsText(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-8">
      <div className="mb-20 animate-fade-in text-center lg:text-left">
        <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-6">Bulk Management</h1>
        <p className="text-slate-600 font-medium text-xl max-w-2xl">
          Backup your entire workspace or import syllabus data in bulk. This is a secondary tool for power users.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        <div className="glass-glossy rounded-[4rem] p-12 flex flex-col justify-between animate-fade-in shadow-xl">
          <div>
            <div className="w-20 h-20 bg-blue-100 rounded-3xl flex items-center justify-center mb-10 shadow-inner text-blue-600">
              <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <h3 className="text-3xl font-black text-slate-900 mb-6 tracking-tight">Export Blueprint</h3>
            <p className="text-slate-500 font-bold text-base leading-relaxed mb-10 opacity-80">
              Snapshot your current academic profile into a structured 10-field text manifest for local storage. Supports multi-day durations.
            </p>
          </div>
          <button 
            onClick={generateManifest}
            className="glass-button text-white px-10 py-6 rounded-[2.5rem] font-black uppercase tracking-widest text-xs hover:scale-105 transition-all shadow-xl"
          >
            Create Snapshot
          </button>
        </div>

        <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
          <label 
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              const file = e.dataTransfer.files?.[0];
              if (file) {
                const reader = new FileReader();
                reader.onload = (event) => parseManifest(event.target?.result as string);
                reader.readAsText(file);
              }
            }}
            className={`
              relative flex flex-col items-center justify-center h-full min-h-[450px] border-4 border-dashed rounded-[4rem] transition-all cursor-pointer group
              ${dragActive ? 'bg-blue-50 border-blue-400 scale-[1.02]' : 'bg-white/40 border-slate-200/50 glass-glossy'}
              ${syncStatus === 'success' ? 'border-emerald-400 bg-emerald-50' : ''}
            `}
          >
            <input type="file" accept=".txt" className="hidden" onChange={handleFileUpload} />
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-8 transition-all group-hover:scale-110 shadow-2xl
              ${syncStatus === 'success' ? 'bg-emerald-500' : 'bg-blue-600'}
            `}>
               {syncStatus === 'success' ? (
                 <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"/></svg>
               ) : (
                 <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
               )}
            </div>
            <div className="text-center px-10">
              <h3 className="text-3xl font-black text-slate-900 mb-3 tracking-tight">
                {syncStatus === 'success' ? 'Data Restored' : 'Restore Hub'}
              </h3>
              <p className="text-slate-500 font-bold text-sm uppercase tracking-widest opacity-60">Upload your academic manifest</p>
            </div>
          </label>
        </div>
      </div>
    </div>
  );
};

export default SyncPortal;
