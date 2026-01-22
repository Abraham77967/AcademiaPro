
import * as React from 'react';
import { AcademicClass, Task, TaskCategory, ViewType } from '../types';
import { THEME_PALETTE } from '../constants';

interface ClassesProps {
  classes: AcademicClass[];
  tasks: Task[];
  onAddClass: (newClass: Omit<AcademicClass, 'id'>) => void;
  onUpdateClass: (updatedClass: AcademicClass) => void;
  onDeleteClass: (id: string) => void;
  onSyncClassTasks: (classCode: string, newTasks: Task[]) => void;
  setView: (view: ViewType) => void;
}

const Classes: React.FC<ClassesProps> = ({ classes, tasks, onAddClass, onUpdateClass, onDeleteClass, onSyncClassTasks, setView }) => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = React.useState(false);
  const [editingClass, setEditingClass] = React.useState<AcademicClass | null>(null);
  const [selectedColor, setSelectedColor] = React.useState(THEME_PALETTE[0].class);
  const [activeClassForImport, setActiveClassForImport] = React.useState<string | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const classData = {
      code: formData.get('code') as string,
      professor: formData.get('professor') as string,
      officeHours: formData.get('officeHours') as string,
      credits: formData.get('credits') as string,
      location: formData.get('location') as string,
      description: formData.get('description') as string,
      customColor: selectedColor,
    };

    if (editingClass) {
      onUpdateClass({ ...classData, id: editingClass.id });
    } else {
      onAddClass(classData);
    }
    
    setIsModalOpen(false);
    setEditingClass(null);
  };

  const openModal = (cls?: AcademicClass) => {
    if (cls) {
      setEditingClass(cls);
      setSelectedColor(cls.customColor || THEME_PALETTE[0].class);
    } else {
      setEditingClass(null);
      setSelectedColor(THEME_PALETTE[0].class);
    }
    setIsModalOpen(true);
  };

  const exportClassManifest = (cls: AcademicClass) => {
    const classTasks = tasks.filter(t => t.classId === cls.code);
    let content = `# ACADEMIAPRO CLASS MANIFEST: ${cls.code}\n`;
    content += `# Professor: ${cls.professor || 'Staff'}\n`;
    content += `# Description: ${cls.description || '-'}\n`;
    content += `# Format: TYPE | TITLE | DATE_OR_WEEKDAY | TIME | PRIORITY | EXTRA | DESCRIPTION\n\n`;

    const categories = [TaskCategory.EXAM, TaskCategory.QUIZ, TaskCategory.ASSIGNMENT];
    categories.forEach(cat => {
      const catTasks = classTasks.filter(t => t.category === cat);
      content += `[${cat.toUpperCase()}]\n`;
      catTasks.forEach(t => {
        content += `${t.type} | ${t.title} | ${t.dueDate} | ${t.time || '-'} | ${t.priority} | ${t.extra || '-'} | ${t.description || '-'}\n`;
      });
      content += `\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${cls.code}_Manifest.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const parseClassManifest = (text: string, classCode: string) => {
    const lines = text.split('\n');
    const newTasks: Task[] = [];
    let currentCategory: TaskCategory = TaskCategory.OTHER;

    lines.forEach(line => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return;

      if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
        const header = trimmed.substring(1, trimmed.length - 1).toUpperCase();
        if (header === 'EXAM') currentCategory = TaskCategory.EXAM;
        else if (header === 'QUIZ') currentCategory = TaskCategory.QUIZ;
        else if (header === 'ASSIGNMENT' || header === 'HOMEWORK') currentCategory = TaskCategory.ASSIGNMENT;
        return;
      }

      const parts = trimmed.split('|').map(p => p.trim());
      if (parts.length >= 3) {
        const [type, title, dueDate, time, priority, extra, description] = parts;
        newTasks.push({
          id: Math.random().toString(36).substr(2, 9),
          type: type || (currentCategory === TaskCategory.ASSIGNMENT ? 'Homework' : currentCategory),
          title: title || 'Untitled',
          classId: classCode,
          dueDate: dueDate || 'TBD',
          time: time !== '-' ? time : '',
          priority: (priority as any) || 'Medium',
          extra: extra !== '-' ? extra : '',
          description: description !== '-' ? description : '',
          completed: false,
          category: currentCategory
        });
      }
    });

    if (newTasks.length > 0) {
      onSyncClassTasks(classCode, newTasks);
      setIsImportModalOpen(false);
      setActiveClassForImport(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeClassForImport) {
      const reader = new FileReader();
      reader.onload = (event) => parseClassManifest(event.target?.result as string, activeClassForImport);
      reader.readAsText(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && activeClassForImport) {
      const reader = new FileReader();
      reader.onload = (event) => parseClassManifest(event.target?.result as string, activeClassForImport);
      reader.readAsText(file);
    }
  };

  return (
    <>
      <div className="max-w-7xl mx-auto py-12 px-8 animate-fade-in">
        <button 
          onClick={() => setView('dashboard')}
          className="flex items-center space-x-2 text-slate-400 hover:text-blue-600 transition-colors mb-10 group"
        >
          <svg className="w-5 h-5 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Back to Workspace</span>
        </button>

        <div className="mb-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-4 italic">Class Catalog</h1>
            <p className="text-slate-500 font-medium text-xl max-w-2xl">
              Configure your academic core. Manage manifests for each unit.
            </p>
          </div>
          <button 
            onClick={() => openModal()}
            className="glass-button text-white px-10 py-5 rounded-[2.5rem] font-black uppercase tracking-widest text-xs hover:scale-105 active:scale-95 transition-all shadow-xl flex items-center"
          >
            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
            Enroll Course
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {classes.map((cls, index) => {
            const theme = THEME_PALETTE.find(t => t.class === cls.customColor) || THEME_PALETTE[0];
            return (
              <div 
                key={cls.id} 
                className={`relative bg-white rounded-[4rem] p-10 hover-lift group shadow-xl border border-slate-100 overflow-hidden`}
              >
                <div className="flex justify-between items-start mb-8">
                  <div className={`w-4 h-4 rounded-full ${theme.class} shadow-lg`}></div>
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => exportClassManifest(cls)}
                      title="Export Manifest"
                      className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-blue-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </button>
                    <button 
                      onClick={() => { setActiveClassForImport(cls.code); setIsImportModalOpen(true); }}
                      title="Import Manifest"
                      className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-blue-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </button>
                    <button 
                      onClick={() => openModal(cls)}
                      className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-900 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" strokeWidth="2"/></svg>
                    </button>
                    <button 
                      onClick={() => onDeleteClass(cls.id)}
                      className="p-2.5 bg-slate-50 rounded-xl text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2"/></svg>
                    </button>
                  </div>
                </div>

                <div className="mb-8">
                  <h3 className={`text-5xl font-black ${theme.text} tracking-tighter leading-none`}>{cls.code}</h3>
                  <p className="text-slate-400 font-bold text-xs mt-3 uppercase tracking-widest italic">Prof. {cls.professor || 'Staff'}</p>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 px-4 bg-slate-50 rounded-2xl">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Office Hours</span>
                      <span className="text-xs font-bold text-slate-800">{cls.officeHours || 'TBD'}</span>
                  </div>
                  <div className="flex items-center justify-between py-3 px-4 bg-slate-50 rounded-2xl">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sector</span>
                      <span className="text-xs font-bold text-slate-800">{cls.location || 'Online'}</span>
                  </div>
                </div>
              </div>
            );
          })}

          {classes.length === 0 && (
            <div className="col-span-full py-48 bg-white rounded-[5rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 text-center shadow-sm">
              <p className="text-3xl font-black text-slate-900 tracking-tighter">Empty Catalog</p>
              <p className="text-base font-bold opacity-60 mt-4 max-w-sm leading-relaxed">No registered courses found. Activate enrollment to begin.</p>
            </div>
          )}
        </div>
      </div>

      {isImportModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md" onClick={() => setIsImportModalOpen(false)}></div>
          <div className="relative w-full max-w-lg bg-white rounded-[3.5rem] p-12 shadow-2xl animate-fade-in border border-slate-100">
            <h2 className="text-3xl font-black text-slate-900 tracking-tighter mb-4">Import Manifest</h2>
            <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.2em] mb-10">Restoring Data for {activeClassForImport}</p>
            
            <div 
              onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`
                border-4 border-dashed rounded-[3rem] p-16 flex flex-col items-center justify-center text-center transition-all cursor-pointer group
                ${dragActive ? 'border-blue-500 bg-blue-50/50 scale-[1.02]' : 'border-slate-100 bg-slate-50/50 hover:bg-white hover:border-blue-200'}
              `}
            >
              <input type="file" ref={fileInputRef} className="hidden" accept=".txt" onChange={handleFileUpload} />
              <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center text-white mb-6 shadow-xl shadow-blue-500/20 group-hover:scale-110 transition-all">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </div>
              <p className="text-slate-900 font-black text-lg tracking-tight mb-2">Drop manifest here</p>
              <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest">or click to browse files</p>
            </div>

            <div className="mt-10 flex justify-center">
              <button 
                onClick={() => setIsImportModalOpen(false)}
                className="text-slate-400 hover:text-slate-900 font-black text-[10px] uppercase tracking-widest transition-colors"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 sm:p-12">
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-md" onClick={() => setIsModalOpen(false)}></div>
          
          <form 
            onSubmit={handleSubmit}
            className="relative w-full max-w-md bg-white rounded-[3rem] p-8 sm:p-12 animate-fade-in shadow-2xl border border-slate-100 flex flex-col max-h-[85vh] overflow-hidden"
          >
            <div className="flex flex-col mb-8">
               <div className="flex items-center justify-between mb-4">
                 <h2 className="text-[10px] font-black text-slate-400 tracking-[0.25em] uppercase">
                   {editingClass ? 'Update Class' : 'Enrollment'}
                 </h2>
                 <div className="flex gap-2">
                   {THEME_PALETTE.map(theme => (
                     <button
                       key={theme.name}
                       type="button"
                       onClick={() => setSelectedColor(theme.class)}
                       className={`w-5 h-5 rounded-full transition-all relative ${theme.class} ${selectedColor === theme.class ? 'scale-125 ring-2 ring-slate-100 shadow-md' : 'opacity-20 hover:opacity-100 hover:scale-110'}`}
                       title={theme.name}
                     >
                       {selectedColor === theme.class && (
                         <div className="absolute inset-0 flex items-center justify-center">
                           <div className="w-1 h-1 bg-white rounded-full"></div>
                         </div>
                       )}
                     </button>
                   ))}
                 </div>
               </div>
               
               <div className="mb-2">
                  <input 
                    required 
                    name="code" 
                    defaultValue={editingClass?.code} 
                    placeholder="E.G. PHYS 211" 
                    className="w-full bg-transparent text-4xl font-black text-slate-900 tracking-tighter focus:outline-none placeholder:text-slate-100 uppercase" 
                  />
                  <div className="w-16 h-1.5 bg-slate-100 mt-4 rounded-full"></div>
               </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <div className="grid grid-cols-2 gap-x-6 gap-y-8 py-2">
                 <div className="flex flex-col space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Instructor</label>
                    <input 
                      name="professor" 
                      defaultValue={editingClass?.professor} 
                      placeholder="Name" 
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-xl font-bold text-sm text-slate-900 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all outline-none" 
                    />
                 </div>
                 <div className="flex flex-col space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Credits</label>
                    <input 
                      name="credits" 
                      type="number" 
                      defaultValue={editingClass?.credits} 
                      placeholder="0" 
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-xl font-bold text-sm text-slate-900 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all outline-none" 
                    />
                 </div>
                 <div className="col-span-2 flex flex-col space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Schedule / Hours</label>
                    <input 
                      name="officeHours" 
                      defaultValue={editingClass?.officeHours} 
                      placeholder="e.g. Mon 2:00 PM" 
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-xl font-bold text-sm text-slate-900 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all outline-none" 
                    />
                 </div>
                 <div className="col-span-2 flex flex-col space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Location</label>
                    <input 
                      name="location" 
                      defaultValue={editingClass?.location} 
                      placeholder="Building or Room" 
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-xl font-bold text-sm text-slate-900 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all outline-none" 
                    />
                 </div>
                 <div className="col-span-2 flex flex-col space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Description</label>
                    <textarea 
                      name="description" 
                      defaultValue={editingClass?.description} 
                      placeholder="Course overview or objectives..." 
                      rows={3}
                      className="w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-xl font-bold text-sm text-slate-900 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all outline-none resize-none" 
                    />
                 </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-8 mt-6 border-t border-slate-50">
               <button 
                 type="button" 
                 onClick={() => setIsModalOpen(false)} 
                 className="text-slate-400 hover:text-slate-900 font-bold text-[10px] uppercase tracking-widest transition-colors"
               >
                 Cancel
               </button>
               <button 
                 type="submit" 
                 className={`
                  px-10 py-4 rounded-2xl font-black uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all text-[10px] text-white
                  ${selectedColor}
                 `}
               >
                 {editingClass ? 'Sync' : 'Enroll'}
               </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default Classes;
