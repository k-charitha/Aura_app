
import React, { useState, useEffect, useCallback } from 'react';
import { Task, Priority, Category } from './types';
import TaskCard from './components/TaskCard';
import Analytics from './components/Analytics';
import { parseTaskAI, generateDailyPlan } from './services/geminiService';

const STORAGE_KEY = 'aura_tasks_v1';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });
  const [activeTab, setActiveTab] = useState<'today' | 'analytics' | 'settings'>('today');
  const [isAdding, setIsAdding] = useState(false);
  const [input, setInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [dailyPlan, setDailyPlan] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const addTask = async () => {
    if (!input.trim()) return;
    setAiLoading(true);
    
    try {
      const parsed = await parseTaskAI(input);
      const newTask: Task = {
        id: Math.random().toString(36).substr(2, 9),
        title: parsed.title || input,
        description: parsed.description,
        priority: parsed.priority || Priority.Medium,
        category: parsed.category || Category.Work,
        dueDate: parsed.dueDate || new Date().toISOString(),
        completed: false,
        createdAt: Date.now()
      };
      setTasks(prev => [newTask, ...prev]);
      setInput('');
      setIsAdding(false);
    } catch (e) {
      console.error(e);
    } finally {
      setAiLoading(false);
    }
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const generatePlan = async () => {
    if (tasks.length === 0) return;
    setAiLoading(true);
    const plan = await generateDailyPlan(tasks);
    setDailyPlan(plan);
    setAiLoading(false);
  };

  const uncompletedTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);

  return (
    <div className="max-w-md mx-auto min-h-screen flex flex-col relative overflow-hidden bg-black text-white">
      {/* Header */}
      <header className="sticky top-0 z-20 ios-blur bg-black/70 px-6 py-8 flex justify-between items-end border-b border-white/5">
        <div>
          <p className="text-white/50 text-[13px] font-semibold uppercase tracking-tighter">
            {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="text-3xl font-bold mt-1">Aura</h1>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white active:scale-90 transition-transform shadow-lg shadow-blue-500/20"
        >
          <svg className={`w-6 h-6 transition-transform duration-300 ${isAdding ? 'rotate-45' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-6 py-6 pb-24 overflow-y-auto hide-scrollbar">
        {isAdding && (
          <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="bg-[#1C1C1E] p-4 rounded-2xl border border-blue-500/30">
              <input 
                autoFocus
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTask()}
                placeholder="Ex: 'Meeting with marketing tomorrow high priority'"
                className="w-full bg-transparent border-none focus:ring-0 text-lg placeholder:text-white/20 mb-3"
              />
              <div className="flex justify-between items-center">
                <span className="text-[11px] text-white/30 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  AI will auto-categorize
                </span>
                <button 
                  disabled={aiLoading}
                  onClick={addTask}
                  className={`px-4 py-1.5 rounded-full bg-blue-500 font-semibold text-sm transition-all ${aiLoading ? 'opacity-50' : 'hover:bg-blue-600 active:scale-95'}`}
                >
                  {aiLoading ? 'Parsing...' : 'Add'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'today' && (
          <div className="animate-in fade-in duration-500">
            {/* Daily AI Insight Section */}
            {uncompletedTasks.length > 0 && (
              <div className="mb-8 p-5 bg-gradient-to-br from-blue-600/10 to-purple-600/10 rounded-2xl border border-white/5">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="text-sm font-bold text-blue-400 uppercase tracking-wider">Coach Aura</h4>
                  <button 
                    onClick={generatePlan}
                    className="text-[11px] bg-white/5 px-2 py-1 rounded-md hover:bg-white/10 transition-colors"
                  >
                    Refresh Plan
                  </button>
                </div>
                {dailyPlan ? (
                  <p className="text-white/80 text-[15px] leading-relaxed italic">
                    "{dailyPlan}"
                  </p>
                ) : (
                  <button 
                    onClick={generatePlan}
                    className="w-full py-4 text-white/40 text-sm border-2 border-dashed border-white/5 rounded-xl hover:bg-white/5 transition-all"
                  >
                    Generate your smart daily plan
                  </button>
                )}
              </div>
            )}

            <section className="mb-10">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                Priority Flow
                <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full font-normal text-white/60">
                  {uncompletedTasks.length}
                </span>
              </h2>
              {uncompletedTasks.length === 0 ? (
                <div className="text-center py-12 opacity-30">
                  <svg className="w-16 h-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M5 13l4 4L19 7" />
                  </svg>
                  <p>Day clear. Deep breath.</p>
                </div>
              ) : (
                uncompletedTasks
                  .sort((a, b) => b.createdAt - a.createdAt)
                  .map(task => (
                    <TaskCard key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
                  ))
              )}
            </section>

            {completedTasks.length > 0 && (
              <section className="opacity-60">
                <h2 className="text-lg font-bold mb-4">Completed</h2>
                {completedTasks.map(task => (
                  <TaskCard key={task.id} task={task} onToggle={toggleTask} onDelete={deleteTask} />
                ))}
              </section>
            )}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="animate-in slide-in-from-right-4 duration-300">
            <Analytics tasks={tasks} />
            <div className="bg-[#1C1C1E] p-6 rounded-2xl border border-white/5">
              <h3 className="text-lg font-bold mb-4">Category Distribution</h3>
              <div className="space-y-4">
                {Object.values(Category).map(cat => {
                  const count = tasks.filter(t => t.category === cat).length;
                  const percent = tasks.length > 0 ? (count / tasks.length) * 100 : 0;
                  return (
                    <div key={cat}>
                      <div className="flex justify-between text-xs mb-1 font-semibold text-white/60 uppercase">
                        <span>{cat}</span>
                        <span>{count} tasks</span>
                      </div>
                      <div className="h-1.5 bg-black rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full transition-all duration-1000" 
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="animate-in slide-in-from-right-4 duration-300 space-y-4">
            <div className="bg-[#1C1C1E] p-5 rounded-2xl border border-white/5">
              <h3 className="font-bold mb-4">Account</h3>
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500" />
                <div>
                  <p className="font-semibold">Professional User</p>
                  <p className="text-sm text-white/40">Tier: Pro Flow</p>
                </div>
              </div>
            </div>
            <div className="bg-[#1C1C1E] p-2 rounded-2xl border border-white/5">
              <button className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-xl transition-colors">Sync Calendar</button>
              <button className="w-full text-left px-4 py-3 hover:bg-white/5 rounded-xl transition-colors">Integrations</button>
              <button 
                className="w-full text-left px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-xl transition-colors"
                onClick={() => { if(confirm('Clear all tasks?')) setTasks([]); }}
              >
                Clear All Data
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 w-full max-w-md ios-blur bg-black/60 border-t border-white/10 px-6 py-4 flex justify-around items-center z-20">
        <NavButton 
          active={activeTab === 'today'} 
          onClick={() => setActiveTab('today')}
          label="Focus"
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
        />
        <NavButton 
          active={activeTab === 'analytics'} 
          onClick={() => setActiveTab('analytics')}
          label="Pulse"
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>}
        />
        <NavButton 
          active={activeTab === 'settings'} 
          onClick={() => setActiveTab('settings')}
          label="Aura"
          icon={<svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
        />
      </nav>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean, onClick: () => void, icon: React.ReactNode, label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all duration-300 ${active ? 'text-blue-500 scale-110' : 'text-white/30 hover:text-white/60'}`}
  >
    {icon}
    <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
  </button>
);

export default App;
