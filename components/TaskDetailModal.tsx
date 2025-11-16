import React, { useState, useMemo, useRef } from 'react';
import { Task, Member, Activity, TaskStatus, TaskPriority, SortOption, Comment } from '../types';
import Icon from './Icon';
import { ICONS } from '../constants';
import { formatMinutesToHoursAndMinutes } from '../utils';

interface TaskDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task;
  member?: Member;
  activities: Activity[];
  comments: Comment[];
  members: Member[];
  allTasks: Task[];
  onViewTaskDetails?: (task: Task) => void;
  onUpdateTaskDependencies: (taskId: string, dependencyIds: string[]) => void;
  onAddComment: (taskId: string, memberId: string, text: string) => void;
  onDeleteRequest: (taskId: string) => void;
  onEditRequest: (task: Task) => void;
  zIndex?: number;
  currentUser: Member | null;
}

const priorityClasses: Record<TaskPriority, { bg: string, text: string, icon: string, border: string }> = {
    [TaskPriority.High]: { bg: 'bg-red-500/10', text: 'text-red-400', icon: ICONS.ARROW_UP, border: 'border-red-500/20' },
    [TaskPriority.Medium]: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', icon: ICONS.MINUS, border: 'border-yellow-500/20' },
    [TaskPriority.Low]: { bg: 'bg-green-500/10', text: 'text-green-400', icon: ICONS.ARROW_DOWN, border: 'border-green-500/20' },
};

const statusClasses: Record<TaskStatus, { bg: string, text: string, border: string }> = {
    [TaskStatus.ToDo]: { bg: 'bg-gray-500/10', text: 'text-gray-400', border: 'border-gray-500/20' },
    [TaskStatus.InProgress]: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
    [TaskStatus.Done]: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/20' },
};

const SubtaskListItem: React.FC<{ subtask: Task; member?: Member; onClick?: () => void; onScrollToParentDescription: () => void; }> = ({ subtask, member, onClick, onScrollToParentDescription }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dueDate = subtask.dueDate ? new Date(subtask.dueDate + 'T00:00:00') : null;
    const isOverdue = dueDate && dueDate < today && subtask.status !== TaskStatus.Done;

    const clickableClasses = onClick ? 'cursor-pointer hover:bg-gray-800/50' : '';
    const clickableTitleClasses = onClick ? 'hover:underline' : '';
    const memberName = member ? `${member.firstName} ${member.lastName}` : 'Unassigned';

    return (
        <div 
            className={`w-full bg-gray-900/50 p-3 rounded-lg border border-gray-700/50 flex items-center justify-between gap-4 transition-colors ${clickableClasses}`}
            onClick={onClick ? () => onClick() : undefined}
        >
            <div className="flex-grow">
                <p className={`text-white font-medium ${clickableTitleClasses}`}>{subtask.title}</p>
                 <div className="flex items-center flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400 mt-1">
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full ${statusClasses[subtask.status].bg} ${statusClasses[subtask.status].text}`}>
                        {subtask.status}
                    </span>
                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full ${priorityClasses[subtask.priority].bg} ${priorityClasses[subtask.priority].text}`}>
                        <Icon path={priorityClasses[subtask.priority].icon} className="w-3 h-3" />
                        <span>{subtask.priority}</span>
                    </span>
                    {dueDate && (
                         <div className={`flex items-center gap-1.5 ${isOverdue ? 'text-red-400 font-semibold' : ''}`}>
                             <Icon path={ICONS.CALENDAR} className="w-4 h-4" />
                             <span>{dueDate.toLocaleDateString()}</span>
                         </div>
                    )}
                </div>
            </div>
            <div className="flex-shrink-0 flex items-center gap-2">
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onScrollToParentDescription();
                    }}
                    className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-white transition-colors"
                    title="View parent task description"
                >
                    <Icon path={ICONS.DOCUMENT_TEXT} className="w-5 h-5" />
                </button>
                {member ? (
                    <img src={member.avatarUrl} alt={memberName} title={memberName} className="w-8 h-8 rounded-full" />
                ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center" title="Unassigned">
                        <Icon path={ICONS.USER} className="w-4 h-4 text-gray-400"/>
                    </div>
                )}
            </div>
        </div>
    )
};


const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ isOpen, onClose, task, member, activities, comments, members, allTasks, onViewTaskDetails, onUpdateTaskDependencies, onAddComment, onDeleteRequest, onEditRequest, zIndex = 50, currentUser }) => {
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [newDependencyId, setNewDependencyId] = useState<string>('');
  const [newComment, setNewComment] = useState('');
  const descriptionRef = useRef<HTMLParagraphElement>(null);

  const subtasks = useMemo(() => allTasks.filter(t => t.parentId === task.id), [allTasks, task.id]);
  
  const priorityOrder: Record<TaskPriority, number> = {
    [TaskPriority.High]: 3,
    [TaskPriority.Medium]: 2,
    [TaskPriority.Low]: 1,
  };

  const sortedSubtasks = useMemo(() => {
    const tasksToSort = [...subtasks];
    switch (sortBy) {
      case 'dueDate':
        return tasksToSort.sort((a, b) => {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        });
      case 'priority':
        return tasksToSort.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
      case 'timeLogged':
        return tasksToSort.sort((a, b) => b.timeLogged - a.timeLogged);
      case 'default':
      default:
        return tasksToSort.sort((a, b) => a.id.localeCompare(b.id));
    }
  }, [subtasks, sortBy]);
  
  const availableDependencies = useMemo(() => {
    // Filter tasks from the same project that are not this task, not already a dependency, and don't depend on this task (to prevent cycles)
    return allTasks.filter(t => 
        t.projectId === task.projectId && 
        t.id !== task.id &&
        !task.dependencyIds?.includes(t.id) &&
        !t.dependencyIds?.includes(task.id)
    );
  }, [allTasks, task]);

  const handleAddDependency = () => {
    if (newDependencyId && !task.dependencyIds?.includes(newDependencyId)) {
        const newDeps = [...(task.dependencyIds || []), newDependencyId];
        onUpdateTaskDependencies(task.id, newDeps);
        setNewDependencyId('');
    }
  };
  
  const handleRemoveDependency = (dependencyId: string) => {
      const newDeps = (task.dependencyIds || []).filter(id => id !== dependencyId);
      onUpdateTaskDependencies(task.id, newDeps);
  };

  const handleScrollToDescription = () => {
    if (descriptionRef.current) {
        descriptionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        descriptionRef.current.classList.add('bg-indigo-900/30');
        setTimeout(() => {
            descriptionRef.current?.classList.remove('bg-indigo-900/30');
        }, 1500);
    }
  };

  const handleCommentSubmit = () => {
    if (newComment.trim() && currentUser) {
        onAddComment(task.id, currentUser.id, newComment.trim());
        setNewComment('');
    }
  };


  if (!isOpen) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0); // Set to the beginning of today for accurate comparison
  const dueDate = task.dueDate ? new Date(task.dueDate + 'T00:00:00') : null; // Treat date as local
  const isOverdue = dueDate && dueDate < today && task.status !== TaskStatus.Done;

  const DetailItem: React.FC<{ icon: string; label: string; children: React.ReactNode; className?: string, borderClass?: string }> = ({ icon, label, children, className = '', borderClass = '' }) => (
    <div className={`bg-gray-900/50 p-3 rounded-lg border ${borderClass}`}>
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-1">
        <Icon path={icon} className="w-4 h-4" />
        <span>{label}</span>
      </div>
      <div className={`text-base font-semibold text-white ${className}`}>
        {children}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center" style={{ zIndex }} onClick={onClose}>
      <div className={`bg-gray-800 rounded-lg p-6 w-full max-w-2xl shadow-xl border max-h-[90vh] flex flex-col ${isOverdue ? 'border-red-500/30' : 'border-gray-700'}`} onClick={e => e.stopPropagation()}>
        <div className="flex-shrink-0">
            <div className="flex justify-between items-start mb-4">
                <div className="flex-grow">
                    <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                        {task.title}
                        <button onClick={() => onEditRequest(task)} className="p-1 rounded-full text-gray-400 hover:bg-gray-700 hover:text-indigo-400 transition-colors" title="Edit Task">
                           <Icon path={ICONS.PENCIL} className="w-4 h-4" />
                        </button>
                    </h2>
                    <p ref={descriptionRef} className="text-gray-400 mt-1 p-2 rounded-lg transition-colors duration-1000">{task.description || 'No description provided.'}</p>
                </div>
                <div className="flex-shrink-0 flex items-center gap-2 ml-4">
                    <button onClick={() => onDeleteRequest(task.id)} className="p-2 rounded-full text-gray-400 hover:bg-red-900/50 hover:text-red-400" title="Delete Task">
                        <Icon path={ICONS.TRASH} className="w-5 h-5" />
                    </button>
                    <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-700">
                        <Icon path={ICONS.PLUS} className="w-6 h-6 text-gray-400 transform rotate-45" />
                    </button>
                </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <DetailItem icon={ICONS.FLAG} label="Status" borderClass={statusClasses[task.status].border}>
                    <span className={`px-2 py-1 rounded-full text-sm ${statusClasses[task.status].bg} ${statusClasses[task.status].text}`}>
                        {task.status}
                    </span>
                </DetailItem>
                <DetailItem icon={priorityClasses[task.priority].icon} label="Priority" borderClass={priorityClasses[task.priority].border}>
                     <span className={`px-2 py-1 rounded-full text-sm ${priorityClasses[task.priority].bg} ${priorityClasses[task.priority].text}`}>
                        {task.priority}
                    </span>
                </DetailItem>
                 <DetailItem icon={ICONS.CALENDAR} label="Due Date" borderClass={isOverdue ? 'border-red-500/30' : 'border-gray-700/50'}>
                    <span className={isOverdue ? 'text-red-400 font-semibold' : ''}>
                        {dueDate ? dueDate.toLocaleDateString() : 'Not set'}
                    </span>
                </DetailItem>
                 <DetailItem icon={ICONS.CLOCK} label="Time Logged" borderClass="border-gray-700/50">
                    {formatMinutesToHoursAndMinutes(task.timeLogged)} logged
                    {task.estimatedTime && task.estimatedTime > 0 ? ` / ${formatMinutesToHoursAndMinutes(task.estimatedTime)} est.` : ''}
                </DetailItem>
            </div>

            <div className="mb-6">
                 <DetailItem icon={ICONS.USER} label="Assigned To" borderClass="border-gray-700/50">
                    {member ? (
                        <div className="flex items-center gap-2">
                            <img src={member.avatarUrl} alt={`${member.firstName} ${member.lastName}`} className="w-6 h-6 rounded-full"/>
                            <span>{`${member.firstName} ${member.lastName}`}</span>
                        </div>
                    ) : (
                        'Unassigned'
                    )}
                </DetailItem>
            </div>
        </div>
        
        <div className="flex-grow overflow-y-auto pr-2 -mr-2 space-y-6">
            {task.labels && task.labels.length > 0 && (
                <div>
                    <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                        <Icon path={ICONS.TAG} className="w-5 h-5"/>
                        Labels
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {task.labels.map((label, index) => (
                            <span key={index} className="bg-teal-500/20 text-teal-300 text-xs font-medium px-2.5 py-1 rounded-full">
                                {label}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {task.attachments && task.attachments.length > 0 && (
                <div>
                    <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                        <Icon path={ICONS.PAPERCLIP} className="w-5 h-5"/>
                        Attachments
                    </h3>
                    <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700/50 space-y-2">
                       {task.attachments.map((url, index) => {
                           const filename = url.substring(url.lastIndexOf('/') + 1);
                           return (
                               <a 
                                   href={url} 
                                   target="_blank" 
                                   rel="noopener noreferrer" 
                                   key={index}
                                   className="flex items-center gap-3 p-2 bg-gray-800 rounded-md hover:bg-gray-700 transition-colors"
                                >
                                   <Icon path={ICONS.DOCUMENT} className="w-5 h-5 text-gray-400 flex-shrink-0" />
                                   <span className="text-sm text-indigo-400 hover:underline truncate" title={url}>{filename || url}</span>
                               </a>
                           )
                       })}
                    </div>
                </div>
            )}

            {subtasks.length > 0 && (
                <div>
                    <div className="flex justify-between items-center mb-3">
                        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                            <Icon path={ICONS.SUBTASK} className="w-5 h-5"/>
                            Subtasks ({subtasks.length})
                        </h3>
                        <div className="flex items-center gap-2">
                            <label htmlFor="sort-subtasks" className="text-sm font-medium text-gray-400">Sort by:</label>
                            <select
                                id="sort-subtasks"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as SortOption)}
                                className="bg-gray-700 text-white text-sm rounded-md px-2 py-1 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                            >
                                <option value="default">Default</option>
                                <option value="dueDate">Due Date</option>
                                <option value="priority">Priority</option>
                                <option value="timeLogged">Time Logged</option>
                            </select>
                        </div>
                    </div>
                    <div className="space-y-2">
                        {sortedSubtasks.map(subtask => {
                            const subtaskMember = members.find(m => m.id === subtask.assignedTo);
                            return <SubtaskListItem 
                                key={subtask.id} 
                                subtask={subtask} 
                                member={subtaskMember} 
                                onClick={onViewTaskDetails ? () => onViewTaskDetails(subtask) : undefined} 
                                onScrollToParentDescription={handleScrollToDescription}
                            />;
                        })}
                    </div>
                </div>
            )}
            
            <div>
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <Icon path={ICONS.LINK} className="w-5 h-5"/>
                    Dependencies
                </h3>
                <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700/50 space-y-3">
                    {(task.dependencyIds && task.dependencyIds.length > 0) ? (
                        task.dependencyIds.map(depId => {
                            const depTask = allTasks.find(t => t.id === depId);
                            if (!depTask) return null;
                            
                            const depDueDate = depTask.dueDate ? new Date(depTask.dueDate + 'T00:00:00') : null;
                            const isDepOverdue = depDueDate && depDueDate < today && depTask.status !== TaskStatus.Done;

                            return (
                                <div key={depId} className="flex items-center justify-between bg-gray-800 p-2 rounded-md">
                                    <div className="flex items-center gap-2 flex-grow truncate">
                                        {isDepOverdue && <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0" title="Overdue"></div>}
                                        <button onClick={() => onViewTaskDetails?.(depTask)} className="text-sm text-gray-200 hover:underline text-left truncate" title={depTask.title}>
                                            {depTask.title}
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-3 flex-shrink-0">
                                        {depDueDate && (
                                            <span className={`text-xs font-medium ${isDepOverdue ? 'text-red-400' : 'text-gray-400'}`}>
                                                {depDueDate.toLocaleDateString()}
                                            </span>
                                        )}
                                        <span className={`text-xs px-2 py-0.5 rounded-full ${statusClasses[depTask.status].bg} ${statusClasses[depTask.status].text}`}>{depTask.status}</span>
                                        <button onClick={() => handleRemoveDependency(depId)} className="text-gray-500 hover:text-red-400">
                                            <Icon path={ICONS.PLUS} className="w-4 h-4 transform rotate-45"/>
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p className="text-sm text-gray-500 italic">This task has no dependencies.</p>
                    )}

                    <div className="flex items-center gap-2 pt-3 border-t border-gray-700">
                        <select
                            value={newDependencyId}
                            onChange={e => setNewDependencyId(e.target.value)}
                            className="flex-grow bg-gray-700 text-white text-sm rounded-md px-2 py-1.5 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                        >
                            <option value="">Select a task to add...</option>
                            {availableDependencies.map(dep => (
                                <option key={dep.id} value={dep.id}>{dep.title}</option>
                            ))}
                        </select>
                        <button onClick={handleAddDependency} disabled={!newDependencyId} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-semibold text-sm disabled:bg-gray-600 disabled:cursor-not-allowed">
                            Add
                        </button>
                    </div>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <Icon path={ICONS.CHAT_BUBBLE} className="w-5 h-5"/>
                    Comments
                </h3>
                <div className="bg-gray-900/50 p-3 rounded-lg border border-gray-700/50">
                    <div className="space-y-4 max-h-48 overflow-y-auto pr-2">
                        {comments.length > 0 ? comments
                            .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
                            .map(comment => {
                                const commentMember = members.find(m => m.id === comment.memberId);
                                if (!commentMember) return null;
                                const memberName = `${commentMember.firstName} ${commentMember.lastName}`;
                                return (
                                    <div key={comment.id} className="flex gap-3">
                                        <img src={commentMember.avatarUrl} alt={memberName} className="w-8 h-8 rounded-full flex-shrink-0"/>
                                        <div className="flex-grow">
                                            <div className="flex items-baseline gap-2">
                                                <span className="font-semibold text-white text-sm">{memberName}</span>
                                                <span className="text-xs text-gray-500">{new Date(comment.timestamp).toLocaleString()}</span>
                                            </div>
                                            <p className="text-sm text-gray-300 bg-gray-700/50 p-2 rounded-lg mt-1">{comment.text}</p>
                                        </div>
                                    </div>
                                );
                            }) : (
                            <p className="text-sm text-gray-500 italic text-center py-4">No comments on this task yet.</p>
                        )}
                    </div>
                    {currentUser && (
                        <div className="flex items-start gap-3 pt-4 mt-4 border-t border-gray-700">
                            <img src={currentUser.avatarUrl} alt={`${currentUser.firstName} ${currentUser.lastName}`} className="w-8 h-8 rounded-full flex-shrink-0" />
                            <div className="flex-grow">
                                <textarea
                                    value={newComment}
                                    onChange={e => setNewComment(e.target.value)}
                                    placeholder={`Commenting as ${currentUser.firstName}...`}
                                    rows={2}
                                    className="w-full bg-gray-700 text-white text-sm rounded-md p-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
                                />
                                <div className="text-right mt-2">
                                    <button
                                        onClick={handleCommentSubmit}
                                        disabled={!newComment.trim()}
                                        className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-semibold text-sm disabled:bg-gray-600 disabled:cursor-not-allowed"
                                    >
                                        Post Comment
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        
            <div>
                <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                    <Icon path={ICONS.CHART_BAR} className="w-5 h-5"/>
                    Activity History
                </h3>
                <div className="space-y-4 border-l-2 border-gray-700 pl-4">
                    {activities.length > 0 ? activities.map(activity => {
                        const activityMember = members.find(m => m.id === activity.memberId);
                        if (!activityMember) return null;
                        const memberName = `${activityMember.firstName} ${activityMember.lastName}`;
                        
                        return (
                            <div key={activity.id} className="flex gap-4 relative">
                                <img src={activityMember.avatarUrl} alt={memberName} className="w-8 h-8 rounded-full absolute -left-[1.05rem] top-0 bg-gray-800 border-2 border-gray-700"/>
                                <div className="pl-2">
                                    {activity.change ? (
                                        <>
                                            <p className="text-sm text-gray-300">
                                                <span className="font-semibold text-white">{memberName}</span>
                                                {' '}updated the{' '}
                                                <span className="font-semibold text-gray-200">{activity.change.field}</span>.
                                            </p>
                                            <div className="text-sm text-gray-400 mt-1 flex items-center gap-2">
                                                <span className="bg-gray-700 text-gray-300 px-2 py-0.5 rounded text-xs">{activity.change.from || 'nothing'}</span>
                                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-gray-500">
                                                    <path fillRule="evenodd" d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z" clipRule="evenodd" />
                                                </svg>
                                                <span className="bg-indigo-600/30 text-indigo-300 px-2 py-0.5 rounded text-xs">{activity.change.to || 'nothing'}</span>
                                            </div>
                                        </>
                                    ) : (
                                        <p className="text-sm text-gray-300">
                                            <span className="font-semibold text-white">{memberName}</span>
                                            {' '}{activity.action}{' '}
                                            <span className="font-semibold text-white">"{activity.details}"</span>
                                        </p>
                                    )}
                                    <p className="text-xs text-gray-500 mt-1">
                                        {new Date(activity.timestamp).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        )
                    }) : (
                        <p className="text-sm text-gray-500 italic">No activity recorded for this task yet.</p>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailModal;