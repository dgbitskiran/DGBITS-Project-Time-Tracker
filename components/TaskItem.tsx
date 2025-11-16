import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Task, Member, TaskStatus, TaskPriority } from '../types';
import Icon from './Icon';
import { ICONS } from '../constants';
import { formatMinutesToHoursAndMinutes, parseTimeInputToMinutes } from '../utils';
import Confetti from './Confetti';

interface TaskItemProps {
  task: Task;
  allTasks: Task[];
  member?: Member;
  members: Member[];
  onUpdateStatus: (taskId: string, status: TaskStatus) => void;
  onLogTime: (taskId: string, minutes: number) => void;
  onViewDetails: (task: Task) => void;
  onAddSubtask: (parentTask: Task) => void;
  isSubtask?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
  onDragEnd?: () => void;
  isHidden?: boolean;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, allTasks, member, members, onUpdateStatus, onLogTime, onViewDetails, onAddSubtask, isSubtask = false, onDragStart, onDragEnd, isHidden }) => {
  const [isLoggingTime, setIsLoggingTime] = useState(false);
  const [logTimeString, setLogTimeString] = useState('30m');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isJustCompleted, setIsJustCompleted] = useState(false);

  const prevStatusRef = useRef<TaskStatus | undefined>(undefined);

  useEffect(() => {
    const prevStatus = prevStatusRef.current;
    if (prevStatus !== TaskStatus.Done && task.status === TaskStatus.Done) {
      setIsJustCompleted(true);
      const timer = setTimeout(() => {
        setIsJustCompleted(false);
      }, 1500); // Animation duration matches CSS
      return () => clearTimeout(timer);
    }
    prevStatusRef.current = task.status;
  }, [task.status]);


  const subtasks = useMemo(() => allTasks.filter(t => t.parentId === task.id), [allTasks, task.id]);
  const completedSubtasks = useMemo(() => subtasks.filter(st => st.status === TaskStatus.Done).length, [subtasks]);
  const subtaskProgress = subtasks.length > 0 ? (completedSubtasks / subtasks.length) * 100 : 0;

  const handleLogTimeSubmit = () => {
    const totalMinutes = parseTimeInputToMinutes(logTimeString);
    if (totalMinutes > 0) {
      onLogTime(task.id, totalMinutes);
    }
    setIsLoggingTime(false);
    setLogTimeString('30m');
  };
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = task.dueDate ? new Date(task.dueDate + 'T00:00:00') : null;
  const isOverdue = dueDate && dueDate < today && task.status !== TaskStatus.Done;

  const statusColors: Record<TaskStatus, string> = {
    [TaskStatus.ToDo]: 'bg-gray-500',
    [TaskStatus.InProgress]: 'bg-blue-500',
    [TaskStatus.Done]: 'bg-green-500',
  }

  const priorityClasses: Record<TaskPriority, { bg: string, text: string, icon: string, border: string }> = {
    [TaskPriority.High]: { bg: 'bg-red-500/10', text: 'text-red-400', icon: ICONS.ARROW_UP, border: 'border-l-red-400' },
    [TaskPriority.Medium]: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', icon: ICONS.MINUS, border: 'border-l-yellow-400' },
    [TaskPriority.Low]: { bg: 'bg-green-500/10', text: 'text-green-400', icon: ICONS.ARROW_DOWN, border: 'border-l-green-400' },
  };

  const statusTagClasses: Record<TaskStatus, { bg: string; text: string; }> = {
    [TaskStatus.ToDo]: { bg: 'bg-gray-500/20', text: 'text-gray-300' },
    [TaskStatus.InProgress]: { bg: 'bg-blue-500/20', text: 'text-blue-300' },
    [TaskStatus.Done]: { bg: 'bg-green-500/20', text: 'text-green-300' },
  };

  const completionAnimationClass = isJustCompleted ? 'animate-pulse-green' : '';

  return (
    <div 
      draggable={!isSubtask}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      className={`relative transition-all duration-300 ${isSubtask ? 'ml-4' : ''} ${isHidden ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}
    >
      {isJustCompleted && <Confetti />}
      {isJustCompleted && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
          <Icon path={ICONS.CHECK} className="w-16 h-16 text-green-400 animate-pop-and-fade" />
        </div>
      )}
      <div className={`bg-gray-800 rounded-lg p-4 border-l-4 space-y-3 border ${isOverdue ? 'border-red-400/50' : 'border-gray-700'} ${priorityClasses[task.priority].border} ${!isSubtask ? 'cursor-grab' : ''} ${completionAnimationClass}`}>
        <p className={`font-semibold text-gray-200 transition-colors duration-300 ${task.status === TaskStatus.Done ? 'line-through text-gray-500' : ''}`}>{task.title}</p>
        
        <div className="flex items-center flex-wrap gap-x-3 gap-y-2 text-xs text-gray-400">
          <span className={`inline-block px-2 py-0.5 rounded-full font-medium ${statusTagClasses[task.status].bg} ${statusTagClasses[task.status].text}`}>
            {task.status}
          </span>
          <span className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full ${priorityClasses[task.priority].bg} ${priorityClasses[task.priority].text}`}>
            <Icon path={priorityClasses[task.priority].icon} className="w-3 h-3" />
            <span>{task.priority}</span>
          </span>
          {task.dueDate && dueDate && (
            <div className="flex items-center gap-1.5">
              <Icon path={ICONS.CALENDAR} className="w-4 h-4" />
              <span className={isOverdue ? 'text-red-400 font-semibold' : ''}>
                {dueDate.toLocaleDateString()}
              </span>
            </div>
          )}
          {task.attachments && task.attachments.length > 0 && (
            <div className="flex items-center gap-1.5">
              <Icon path={ICONS.PAPERCLIP} className="w-4 h-4" />
              <span>{task.attachments.length}</span>
            </div>
          )}
        </div>

        {task.labels && task.labels.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
                {task.labels.slice(0, 2).map(label => (
                    <span key={label} className="bg-teal-500/20 text-teal-300 text-xs font-medium px-2 py-0.5 rounded-full">{label}</span>
                ))}
                {task.labels.length > 2 && (
                    <span className="bg-gray-600 text-gray-300 text-xs font-medium px-2 py-0.5 rounded-full">+{task.labels.length - 2}</span>
                )}
            </div>
        )}

        <div className="flex justify-between items-center pt-2 border-t border-gray-700/50">
          <div className="flex items-center gap-2">
            {member ? (
              <img src={member.avatarUrl} alt={`${member.firstName} ${member.lastName}`} className="w-6 h-6 rounded-full" />
            ) : (
               <div className="w-6 h-6 rounded-full bg-gray-600 flex items-center justify-center">
                  <Icon path={ICONS.USER} className="w-4 h-4 text-gray-400"/>
              </div>
            )}
             <div className="flex items-center gap-2 text-sm text-gray-400">
              <Icon path={ICONS.CLOCK} className="w-4 h-4"/>
              <span>
                {formatMinutesToHoursAndMinutes(task.timeLogged)}
                {task.estimatedTime && task.estimatedTime > 0 ? ` / ${formatMinutesToHoursAndMinutes(task.estimatedTime)}` : ''}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
              <button onClick={() => onViewDetails(task)} className="text-gray-400 hover:text-white transition-colors">
                  <Icon path={ICONS.INFO} className="w-5 h-5" />
              </button>
              <select
                value={task.status}
                onChange={(e) => onUpdateStatus(task.id, e.target.value as TaskStatus)}
                className={`text-xs text-white rounded-full px-2 py-0.5 border-none outline-none focus:ring-2 focus:ring-indigo-500 ${statusColors[task.status]}`}
                style={{ WebkitAppearance: 'none', appearance: 'none', backgroundPosition: 'right 0.5rem center', backgroundRepeat: 'no-repeat', backgroundSize: '0.75em', backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23ffffff' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, paddingRight: '1.5rem' }}
              >
                {Object.values(TaskStatus).map(s => <option key={s} value={s} className="bg-gray-700 text-white">{s}</option>)}
              </select>
          </div>
        </div>

        {subtasks.length > 0 && (
          <div className="pt-2 border-t border-gray-700/50">
            <button onClick={() => setIsExpanded(!isExpanded)} className="flex items-center gap-2 text-xs text-indigo-400 hover:text-indigo-300 w-full text-left">
              <Icon path={ICONS.SUBTASK} className="w-4 h-4 flex-shrink-0" />
              <div className="flex-grow flex items-center gap-2">
                <span className="flex-shrink-0">{completedSubtasks}/{subtasks.length} Subtasks</span>
                <div className="w-full bg-gray-600 rounded-full h-1.5">
                    <div
                        className="bg-indigo-500 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${subtaskProgress}%` }}
                    ></div>
                </div>
              </div>
              <Icon path={ICONS.ARROW_DOWN} className={`w-4 h-4 ml-auto transition-transform flex-shrink-0 ${isExpanded ? 'rotate-180' : ''}`} />
            </button>
          </div>
        )}

        {isLoggingTime && (
            <div className="flex items-center gap-2 pt-2">
                <input 
                    type="text" 
                    value={logTimeString} 
                    onChange={e => setLogTimeString(e.target.value)} 
                    className="flex-grow bg-gray-700 text-white rounded px-2 py-1 text-sm"
                    placeholder="e.g., 1h 30m or 90m"
                    autoFocus
                />
                <button onClick={handleLogTimeSubmit} className="bg-indigo-600 hover:bg-indigo-700 text-white px-2 py-1 rounded text-sm">Save</button>
                <button onClick={() => setIsLoggingTime(false)} className="bg-gray-600 hover:bg-gray-500 text-white px-2 py-1 rounded text-sm">Cancel</button>
            </div>
        )}
        
        {!isSubtask && (
          <div className="flex items-stretch gap-2 mt-2 text-xs">
            {!isLoggingTime && task.status !== TaskStatus.Done && (
              <button onClick={() => setIsLoggingTime(true)} className="flex-1 text-center py-1.5 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors">
                  Log Time
              </button>
            )}
             <button onClick={() => onAddSubtask(task)} className="flex-1 text-center py-1.5 bg-gray-700 hover:bg-gray-600 rounded-md transition-colors flex items-center justify-center gap-1.5">
                <Icon path={ICONS.PLUS} className="w-3 h-3" /> Add Subtask
              </button>
          </div>
        )}

      </div>
      
      {isExpanded && subtasks.length > 0 && (
        <div className="pt-3 space-y-3">
          {subtasks.map(subtask => (
            <TaskItem
              key={subtask.id}
              task={subtask}
              allTasks={allTasks}
              members={members}
              member={members.find(m => m.id === subtask.assignedTo)}
              onUpdateStatus={onUpdateStatus}
              onLogTime={onLogTime}
              onViewDetails={onViewDetails}
              onAddSubtask={onAddSubtask}
              isSubtask={true}
            />
          ))}
        </div>
      )}

    </div>
  );
};

export default TaskItem;