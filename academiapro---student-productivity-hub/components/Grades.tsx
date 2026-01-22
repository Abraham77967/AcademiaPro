
import * as React from 'react';
import { AcademicClass, ClassGradePolicy, GradingCategory, GradeEntry } from '../types';
import { THEME_PALETTE } from '../constants';

interface GradesProps {
  classes: AcademicClass[];
  policies: ClassGradePolicy[];
  onUpdatePolicies: (policies: ClassGradePolicy[]) => void;
}

const pctToGPA = (pct: number): { gpa: number; letter: string } => {
  if (pct >= 93) return { gpa: 4.0, letter: 'A' };
  if (pct >= 90) return { gpa: 3.7, letter: 'A-' };
  if (pct >= 87) return { gpa: 3.3, letter: 'B+' };
  if (pct >= 83) return { gpa: 3.0, letter: 'B' };
  if (pct >= 80) return { gpa: 2.7, letter: 'B-' };
  if (pct >= 77) return { gpa: 2.3, letter: 'C+' };
  if (pct >= 73) return { gpa: 2.0, letter: 'C' };
  if (pct >= 70) return { gpa: 1.7, letter: 'C-' };
  if (pct >= 67) return { gpa: 1.3, letter: 'D+' };
  if (pct >= 65) return { gpa: 1.0, letter: 'D' };
  return { gpa: 0.0, letter: 'F' };
};

const Grades: React.FC<GradesProps> = ({ classes, policies, onUpdatePolicies }) => {
  const [selectedClassId, setSelectedClassId] = React.useState<string>(classes[0]?.id || '');
  const [activeCategoryTab, setActiveCategoryTab] = React.useState<string>('');

  const currentPolicy = policies.find(p => p.classId === selectedClassId) || {
    classId: selectedClassId,
    categories: [],
    entries: []
  };

  const updatePolicy = (newPolicy: ClassGradePolicy) => {
    const exists = policies.some(p => p.classId === selectedClassId);
    if (exists) {
      onUpdatePolicies(policies.map(p => p.classId === selectedClassId ? newPolicy : p));
    } else {
      onUpdatePolicies([...policies, newPolicy]);
    }
  };

  const addCategory = () => {
    const newCat: GradingCategory = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'New Category',
      weight: 10,
      dropLowestCount: 0,
      excludedIndices: [],
    };
    updatePolicy({ ...currentPolicy, categories: [...currentPolicy.categories, newCat] });
    setActiveCategoryTab(newCat.id);
  };

  const addGradeEntry = (categoryId: string) => {
    const cat = currentPolicy.categories.find(c => c.id === categoryId);
    // Count existing entries for naming
    const count = currentPolicy.entries.filter(e => e.categoryId === categoryId).length;
    
    const newEntry: GradeEntry = {
      id: Math.random().toString(36).substr(2, 9),
      categoryId,
      name: `${cat?.name || 'Item'} ${count + 1}`,
      score: 100,
      includeInCalculation: true,
      dateAdded: new Date().toISOString()
    };
    updatePolicy({ ...currentPolicy, entries: [...currentPolicy.entries, newEntry] });
  };

  const calculateCategoryGrade = (cat: GradingCategory, entries: GradeEntry[]) => {
    const relevantEntries = entries.filter(e => e.categoryId === cat.id && e.includeInCalculation);
    if (relevantEntries.length === 0) return null;

    // Use chronological order for index-based protection (1st added, 2nd added...)
    const chronEntries = [...relevantEntries].sort((a, b) => new Date(a.dateAdded).getTime() - new Date(b.dateAdded).getTime());
    
    const indexedEntries = chronEntries.map((e, idx) => ({ ...e, originalIndex: idx + 1 }));
    const protectedEntries = indexedEntries.filter(e => cat.excludedIndices.includes(e.originalIndex));
    const droppableEntries = indexedEntries.filter(e => !cat.excludedIndices.includes(e.originalIndex));

    droppableEntries.sort((a, b) => a.score - b.score);
    const afterDrop = droppableEntries.slice(cat.dropLowestCount);
    
    const finalPool = [...protectedEntries, ...afterDrop];
    if (finalPool.length === 0) return null;

    if (cat.rankedWeights && cat.rankedWeights.length > 0) {
      finalPool.sort((a, b) => b.score - a.score); 
      let totalWeightedScore = 0;
      let totalRankedWeight = 0;

      finalPool.forEach((entry, idx) => {
        const weight = cat.rankedWeights![idx] || cat.rankedWeights![cat.rankedWeights!.length - 1] || 1;
        totalWeightedScore += (entry.score * weight);
        totalRankedWeight += weight;
      });

      return totalWeightedScore / totalRankedWeight;
    }

    const sum = finalPool.reduce((acc, curr) => acc + curr.score, 0);
    return sum / finalPool.length;
  };

  const calculateClassGrade = (classId: string) => {
    const policy = policies.find(p => p.classId === classId);
    if (!policy || policy.categories.length === 0) return null;

    let totalWeightUsed = 0;
    let weightedSum = 0;

    policy.categories.forEach(cat => {
      const avg = calculateCategoryGrade(cat, policy.entries);
      if (avg !== null) {
        weightedSum += (avg * (cat.weight / 100));
        totalWeightUsed += (cat.weight / 100);
      }
    });

    if (totalWeightUsed === 0) return null;
    return weightedSum / totalWeightUsed;
  };

  const calculateCumulativeGPA = () => {
    let totalGradePoints = 0;
    let totalCredits = 0;

    classes.forEach(cls => {
      const avg = calculateClassGrade(cls.id);
      const credits = parseFloat(cls.credits?.toString() || '0');
      
      if (avg !== null && credits > 0) {
        const { gpa } = pctToGPA(avg);
        totalGradePoints += (gpa * credits);
        totalCredits += credits;
      }
    });

    if (totalCredits === 0) return 0;
    return totalGradePoints / totalCredits;
  };

  const currentClassAvg = calculateClassGrade(selectedClassId);
  const cumulativeGPA = calculateCumulativeGPA();

  return (
    <div className="max-w-7xl mx-auto py-12 px-8 animate-fade-in">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between mb-12 gap-8">
        <div className="flex-1">
          <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-3 italic">Academic Matrix</h1>
          <div className="flex flex-wrap items-center gap-4">
             <select 
              value={selectedClassId} 
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="bg-white border border-slate-100 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest outline-none shadow-sm cursor-pointer hover:border-blue-200 transition-all"
             >
              {classes.map(c => <option key={c.id} value={c.id}>{c.code}</option>)}
             </select>
             
             <div className="flex items-center space-x-2 bg-blue-600 text-white px-5 py-3 rounded-2xl shadow-lg shadow-blue-500/20">
                <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Unit Avg:</span>
                <span className="text-xl font-black">{currentClassAvg !== null ? `${currentClassAvg.toFixed(1)}%` : '--'}</span>
             </div>

             <div className="flex items-center space-x-2 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl shadow-slate-900/20">
                <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Cumulative GPA:</span>
                <span className="text-xl font-black">{cumulativeGPA.toFixed(2)}</span>
             </div>
          </div>
        </div>

        <button 
          onClick={addCategory}
          className="bg-white border border-slate-200 text-slate-900 px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-all shadow-sm flex items-center group"
        >
          <svg className="w-4 h-4 mr-3 text-blue-600 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path d="M12 4v16m8-8H4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          New Policy Category
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Policy Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-[3.5rem] p-8 border border-slate-100 shadow-xl glass-glossy">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 px-2 flex items-center">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full mr-2"></span>
              Policy Schema
            </h3>
            <div className="space-y-3">
              {currentPolicy.categories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategoryTab(cat.id)}
                  className={`w-full p-6 rounded-3xl border transition-all text-left flex justify-between items-center group relative overflow-hidden ${activeCategoryTab === cat.id ? 'bg-white border-blue-500 shadow-lg shadow-blue-500/5' : 'bg-slate-50/50 border-transparent hover:border-slate-200'}`}
                >
                  <div className="relative z-10">
                    <p className={`text-sm font-black tracking-tight ${activeCategoryTab === cat.id ? 'text-slate-900' : 'text-slate-700'}`}>{cat.name}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{cat.weight}% Weight</p>
                  </div>
                  <div className={`relative z-10 px-3 py-1.5 rounded-xl text-[11px] font-black transition-all ${activeCategoryTab === cat.id ? 'bg-blue-600 text-white' : 'bg-white text-slate-400 border border-slate-100'}`}>
                    {calculateCategoryGrade(cat, currentPolicy.entries)?.toFixed(0) || '--'}%
                  </div>
                  {activeCategoryTab === cat.id && (
                    <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full -mr-10 -mt-10 blur-xl"></div>
                  )}
                </button>
              ))}
              {currentPolicy.categories.length === 0 && (
                <div className="text-center py-12 px-4">
                   <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <svg className="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                   </div>
                   <p className="text-[10px] font-black text-slate-300 uppercase italic">Add your first grading category to start calculating.</p>
                </div>
              )}
            </div>
          </div>

          {/* GPA Preview Card */}
          <div className="bg-slate-900 rounded-[3.5rem] p-10 text-white shadow-2xl relative overflow-hidden group">
             <div className="relative z-10">
                <h3 className="text-xs font-black text-blue-400 uppercase tracking-widest mb-8">GPA Analysis</h3>
                <div className="space-y-6">
                  {classes.map(cls => {
                    const avg = calculateClassGrade(cls.id);
                    const { letter } = avg !== null ? pctToGPA(avg) : { letter: '--' };
                    return (
                      <div key={cls.id} className="flex items-center justify-between">
                        <span className="text-xs font-black text-slate-400 uppercase">{cls.code}</span>
                        <div className="flex items-center space-x-3">
                           <span className="text-[10px] font-bold text-slate-500">{avg !== null ? `${avg.toFixed(0)}%` : '--'}</span>
                           <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-black ${avg !== null ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-600'}`}>
                              {letter}
                           </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
             </div>
             <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>
          </div>
        </div>

        {/* Category Detail & Grade Entry */}
        <div className="lg:col-span-8 space-y-10">
          {activeCategoryTab ? (
            <div className="animate-fade-in">
              {/* Category Settings */}
              <div className="bg-white rounded-[4rem] p-10 border border-slate-100 shadow-xl mb-10 relative overflow-hidden">
                <div className="flex justify-between items-start mb-10 relative z-10">
                  <div className="flex-1">
                    <input 
                      type="text"
                      className="text-5xl font-black text-slate-900 tracking-tighter w-full bg-transparent focus:outline-none border-b-2 border-transparent focus:border-blue-100 pb-2 transition-all"
                      value={currentPolicy.categories.find(c => c.id === activeCategoryTab)?.name}
                      onChange={(e) => {
                        const cats = currentPolicy.categories.map(c => c.id === activeCategoryTab ? { ...c, name: e.target.value } : c);
                        updatePolicy({ ...currentPolicy, categories: cats });
                      }}
                    />
                    <div className="flex items-center space-x-8 mt-6">
                      <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Impact Weight</span>
                        <div className="flex items-center space-x-2">
                          <input 
                            type="number"
                            className="w-16 text-xl font-black text-blue-600 bg-blue-50/50 rounded-xl px-2 py-1 outline-none text-center"
                            value={currentPolicy.categories.find(c => c.id === activeCategoryTab)?.weight}
                            onChange={(e) => {
                              const cats = currentPolicy.categories.map(c => c.id === activeCategoryTab ? { ...c, weight: parseInt(e.target.value) || 0 } : c);
                              updatePolicy({ ...currentPolicy, categories: cats });
                            }}
                          />
                          <span className="text-lg text-blue-600 font-black">%</span>
                        </div>
                      </div>
                      <div className="flex flex-col border-l border-slate-100 pl-8">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1">Safety Drop</span>
                        <div className="flex items-center space-x-2">
                          <input 
                            type="number"
                            className="w-12 text-xl font-black text-slate-900 bg-slate-50 rounded-xl px-2 py-1 outline-none text-center"
                            value={currentPolicy.categories.find(c => c.id === activeCategoryTab)?.dropLowestCount}
                            onChange={(e) => {
                              const cats = currentPolicy.categories.map(c => c.id === activeCategoryTab ? { ...c, dropLowestCount: parseInt(e.target.value) || 0 } : c);
                              updatePolicy({ ...currentPolicy, categories: cats });
                            }}
                          />
                          <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Units</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      if(confirm("Permanently remove this policy category?")) {
                        updatePolicy({ ...currentPolicy, categories: currentPolicy.categories.filter(c => c.id !== activeCategoryTab) });
                        setActiveCategoryTab('');
                      }
                    }}
                    className="p-3 text-slate-200 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
                  <div className="p-6 bg-slate-50/50 rounded-[2.5rem] border border-slate-100">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center">
                      <svg className="w-3 h-3 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" strokeWidth="3"/></svg>
                      Protected Indices
                    </h4>
                    <p className="text-[10px] font-medium text-slate-500 mb-4 leading-relaxed">Specific items that are never eligible for drop logic.</p>
                    <input 
                      className="w-full bg-white px-5 py-3 rounded-2xl text-xs font-black border border-slate-100 focus:ring-4 focus:ring-blue-50 transition-all outline-none"
                      placeholder="e.g. 1 3 15"
                      value={currentPolicy.categories.find(c => c.id === activeCategoryTab)?.excludedIndices.join(' ')}
                      onChange={(e) => {
                        const indices = e.target.value.split(' ').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
                        const cats = currentPolicy.categories.map(c => c.id === activeCategoryTab ? { ...c, excludedIndices: indices } : c);
                        updatePolicy({ ...currentPolicy, categories: cats });
                      }}
                    />
                  </div>
                  <div className="p-6 bg-slate-50/50 rounded-[2.5rem] border border-slate-100">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center">
                      <svg className="w-3 h-3 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" strokeWidth="3"/></svg>
                      Weighted Scaling
                    </h4>
                    <p className="text-[10px] font-medium text-slate-500 mb-4 leading-relaxed">Dynamic scaling based on achievement rank (highest to lowest).</p>
                    <input 
                      className="w-full bg-white px-5 py-3 rounded-2xl text-xs font-black border border-slate-100 focus:ring-4 focus:ring-blue-50 transition-all outline-none"
                      placeholder="e.g. 25 15 10"
                      value={currentPolicy.categories.find(c => c.id === activeCategoryTab)?.rankedWeights?.join(' ') || ''}
                      onChange={(e) => {
                        const weights = e.target.value.split(' ').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
                        const cats = currentPolicy.categories.map(c => c.id === activeCategoryTab ? { ...c, rankedWeights: weights } : c);
                        updatePolicy({ ...currentPolicy, categories: cats });
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Entries */}
              <div className="bg-white rounded-[4rem] p-10 border border-slate-100 shadow-xl min-h-[400px]">
                <div className="flex justify-between items-center mb-10">
                   <h3 className="text-3xl font-black text-slate-900 tracking-tighter italic">Ledger Entries</h3>
                   <button 
                    onClick={() => addGradeEntry(activeCategoryTab)}
                    className="bg-blue-600 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-500/20"
                   >
                    Log New Score
                   </button>
                </div>

                <div className="space-y-4">
                  {currentPolicy.entries
                    .filter(e => e.categoryId === activeCategoryTab)
                    .sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime())
                    .map((entry) => (
                    <div key={entry.id} className="flex items-center justify-between p-6 bg-slate-50/30 rounded-3xl group border border-transparent hover:border-slate-100 transition-all hover:bg-white">
                      <div className="flex items-center space-x-4 flex-1">
                        <input 
                          className="bg-transparent text-sm font-black text-slate-800 focus:outline-none flex-1 border-b border-transparent focus:border-slate-200 transition-all"
                          value={entry.name}
                          onChange={(e) => {
                            const entries = currentPolicy.entries.map(ent => ent.id === entry.id ? { ...ent, name: e.target.value } : ent);
                            updatePolicy({ ...currentPolicy, entries });
                          }}
                        />
                      </div>
                      <div className="flex items-center space-x-8">
                         <div className="flex items-center space-x-3 bg-white px-4 py-2 rounded-2xl border border-slate-100 shadow-sm">
                           <input 
                            type="number"
                            className="w-14 bg-transparent text-right font-black text-sm text-blue-600 outline-none"
                            value={entry.score}
                            onChange={(e) => {
                              const entries = currentPolicy.entries.map(ent => ent.id === entry.id ? { ...ent, score: parseFloat(e.target.value) || 0 } : ent);
                              updatePolicy({ ...currentPolicy, entries });
                            }}
                           />
                           <span className="text-[10px] font-black text-slate-300">%</span>
                         </div>
                         
                         <label className="flex items-center space-x-3 cursor-pointer select-none">
                           <input 
                            type="checkbox"
                            className="w-5 h-5 rounded-lg border-slate-200 text-blue-600 focus:ring-blue-500 focus:ring-offset-0 cursor-pointer"
                            checked={entry.includeInCalculation}
                            onChange={(e) => {
                              const entries = currentPolicy.entries.map(ent => ent.id === entry.id ? { ...ent, includeInCalculation: e.target.checked } : ent);
                              updatePolicy({ ...currentPolicy, entries });
                            }}
                           />
                           <span className={`text-[10px] font-black uppercase tracking-widest ${entry.includeInCalculation ? 'text-slate-900' : 'text-slate-300 line-through'}`}>
                            {entry.includeInCalculation ? 'Active' : 'Muted'}
                           </span>
                         </label>

                         <button 
                           onClick={() => {
                             const entries = currentPolicy.entries.filter(ent => ent.id !== entry.id);
                             updatePolicy({ ...currentPolicy, entries });
                           }}
                           className="p-2 text-slate-200 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all"
                         >
                           <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                         </button>
                      </div>
                    </div>
                  ))}
                  {currentPolicy.entries.filter(e => e.categoryId === activeCategoryTab).length === 0 && (
                    <div className="text-center py-24 border-4 border-dashed border-slate-50 rounded-[4rem]">
                       <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-8 h-8 text-slate-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                       </div>
                       <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest italic">No data records found for this category.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[600px] flex flex-col items-center justify-center text-center p-12 bg-white/40 rounded-[5rem] border-4 border-dashed border-slate-100/80 glass-glossy">
               <div className="w-32 h-32 bg-blue-50 rounded-[3rem] flex items-center justify-center text-blue-300 mb-10 shadow-inner">
                <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1.07.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
               </div>
               <h3 className="text-4xl font-black text-slate-900 tracking-tighter mb-4 italic">Analysis Pending</h3>
               <p className="text-slate-500 font-bold text-sm uppercase tracking-[0.2em] max-w-sm opacity-60 leading-relaxed">System awaiting category selection. Initialize a policy branch to calculate terminal performance metrics.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Grades;
