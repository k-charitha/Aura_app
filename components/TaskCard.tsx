
import React from 'react';
import { Task, Priority } from '../types';

interface TaskCardProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

const priorityColors: Record<Priority, string> = {
  [Priority.Low]: 'bg-gray-500',
  [Priority.Medium]: 'bg-blue-500',
  [Priority.High]: 'bg-orange-500',
  [Priority.Critical]: 'bg-red-500'
};

const TaskCard: React.FC<TaskCardProps> = ({ task, onToggle, onDelete }) => {
  return (
    <div className={`group relative bg-[#1C1C1E] p-4 rounded-2xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] border border-white/5 mb-3`}>
      <div className="flex items-center gap-4">
        <button 
          onClick={() => onToggle(task.id)}
          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
            task.completed 
              ? 'bg-blue-500 border-blue-500' 
              : 'border-white/20 hover:border-blue-500'
          }`}
        >
          {task.completed && (
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
        
        <div className="flex-1 min-w-0">
          <h3 className={`text-[17px] font-medium transition-all ${task.completed ? 'text-white/40 line-through' : 'text-white'}`}>
            {task.title}
          </h3>
          <div className="flex items-center gap-2 mt-1">
            <span className={`w-1.5 h-1.5 rounded-full ${priorityColors[task.priority]}`} />
            <span className="text-[12px] text-white/50 uppercase tracking-wider font-semibold">
              {task.category}
            </span>
            <span className="text-[12px] text-white/30">•</span>
            <span className="text-[12px] text-white/40 italic">
              {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          </div>
        </div>

        <button 
          onClick={() => onDelete(task.id)}
          className="opacity-0 group-hover:opacity-100 p-2 text-white/30 hover:text-red-500 transition-all"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
