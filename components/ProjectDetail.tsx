import React, { useState, useMemo, useEffect } from 'react';
import { Project, Task, Milestone, Member, TaskStatus, TaskPriority, Activity, SortOption, MemberRole, Comment, SystemRole } from '../types';
import Icon from './Icon';
import TaskItem from './TaskItem';
import MilestoneTracker from './MilestoneTracker';
import TeamMembers from './TeamMembers';
import CreateTaskModal from './CreateTaskModal';
import CreateMilestoneModal from './CreateMilestoneModal';
import CreateEditMemberModal from './CreateEditMemberModal';
import TaskDetailModal from './TaskDetailModal';
import SuggestTasksModal from './SuggestTasksModal';
import ConfirmationModal from './ConfirmationModal';
import { ICONS } from '../constants';

type MemberData = Omit<Member, 'id'>;

interface ProjectDetailProps {
  project: Project;
  tasks: Task[];
  milestones: Milestone[];
  members: Member[];
  projectMembers: Member[];
  activities: Activity[];
  comments: Comment[];
  onBack: () => void;
  onAddTask: (projectId: string, title: string, description: string, assignedTo: string | null, priority: TaskPriority, dueDate?: string, parentId?: string, estimatedTimeInHours?: number, labels?: string[], attachments?: string[]) => void;
  onUpdateTask: (taskId: string, updates: Partial<Omit<Task, 'id' | 'projectId'>>) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onLogTime: (taskId: string, minutes: number) => void;
  onAddMilestone: (projectId: string, title: string, dueDate: string) => void;
  onToggleMilestone: (milestoneId: string) => void;
  onSuggestTasks: (project: Project, existingTasks: Task[], customPrompt: string) => void;
  onUpdateTaskDependencies: (taskId: string, dependencyIds: string[]) => void;
  onAddMember: (data: MemberData) => void;
  onUpdateMember: (memberId: string, data: Partial<MemberData>) => void;
  onDeleteMember: (memberId: string) => void;
  onAddComment: (taskId: string, memberId: string, text: string) => void;
  onDeleteTask: (taskId: string) => void;
  onDeleteMilestone: (milestoneId: string) => void;
  onDeleteProject: (projectId: string) => void;
  isAiLoading: boolean;
  currentUser: Member | null;
}

type Tab = 'tasks' | 'milestones' | 'team';

interface ConfirmationState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

const ProjectDetail: React.FC<ProjectDetailProps> = ({
  project, tasks, milestones, members, projectMembers, activities, comments, onBack, onAddTask, onUpdateTask, onUpdateTaskStatus, onLogTime, onAddMilestone, onToggleMilestone, onSuggestTasks, onUpdateTaskDependencies, onAddMember, onUpdateMember, onDeleteMember, onAddComment, onDeleteTask, onDeleteMilestone, onDeleteProject, isAiLoading, currentUser
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('tasks');
  const [isTaskModalOpen, setTaskModalOpen] = useState(false);
  const [isMilestoneModalOpen, setMilestoneModalOpen] = useState(false);
  const [isMemberModalOpen, setMemberModalOpen] = useState(false);
  const [isSuggestModalOpen, setSuggestModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('default');
  const [viewingTasks, setViewingTasks] = useState<Task[]>([]); // Stack of tasks being viewed
  const [addingSubtaskTo, setAddingSubtaskTo] = useState<Task | null>(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [estimatedTimeFilter, setEstimatedTimeFilter] = useState('all');
  const [subtaskFilter, setSubtaskFilter] = useState('all');
  
  // Drag and Drop State
  const [draggedOverColumn, setDraggedOverColumn] = useState<TaskStatus | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  
  // Confirmation Modal State
  const [confirmationState, setConfirmationState] = useState<ConfirmationState>({ isOpen: false, title: '', message: '', onConfirm: () => {} });

  const isAdmin = currentUser?.systemRole === SystemRole.Admin;

  useEffect(() => {
    if (!isAdmin && (activeTab === 'milestones' || activeTab === 'team')) {
        setActiveTab('tasks');
    }
  }, [isAdmin, activeTab]);

  const priorityOrder: Record<TaskPriority, number> = {
    [TaskPriority.High]: 3,
    [TaskPriority.Medium]: 2,
    [TaskPriority.Low]: 1,
  };
  
  const parentTasks = useMemo(() => {
    const allParentTasks = tasks.filter(t => !t.parentId);

    // Pre-calculate subtasks for each parent for efficiency
    const subtasksByParent = tasks.reduce((acc, task) => {
        if (task.parentId) {
            if (!acc[task.parentId]) {
                acc[task.parentId] = [];
            }
            acc[task.parentId].push(task);
        }
        return acc;
    }, {} as Record<string, Task[]>);

    return allParentTasks.filter(parent => {
        // Search Filter
        if (searchFilter) {
            const lowercasedFilter = searchFilter.toLowerCase();
            const parentMatches = parent.title.toLowerCase().includes(lowercasedFilter) || parent.description.toLowerCase().includes(lowercasedFilter);
            const subtaskMatches = (subtasksByParent[parent.id] || []).some(subtask => 
                subtask.title.toLowerCase().includes(lowercasedFilter) || subtask.description.toLowerCase().includes(lowercasedFilter)
            );
            if (!parentMatches && !subtaskMatches) return false;
        }

        // Assignee Filter
        if (assigneeFilter !== 'all') {
            const filterValue = assigneeFilter === 'unassigned' ? null : assigneeFilter;
            const parentMatches = parent.assignedTo === filterValue;
            const subtaskMatches = (subtasksByParent[parent.id] || []).some(subtask => subtask.assignedTo === filterValue);
            if (!parentMatches && !subtaskMatches) return false;
        }

        // Estimated Time Filter (applies only to parent task)
        if (estimatedTimeFilter !== 'all') {
            const est = parent.estimatedTime; // in minutes
            if (est === undefined || est === null) return false;

            switch (estimatedTimeFilter) {
                case '0-2': if (!(est >= 0 && est <= 120)) return false; break;
                case '2-8': if (!(est > 120 && est <= 480)) return false; break;
                case '8+': if (!(est > 480)) return false; break;
                default: break;
            }
        }

        // Subtask Filter
        if (subtaskFilter === 'hasSubtasks') {
            if (!subtasksByParent[parent.id] || subtasksByParent[parent.id].length === 0) {
                return false;
            }
        }

        // If all filters pass, include the task
        return true;
    });
  }, [tasks, searchFilter, assigneeFilter, estimatedTimeFilter, subtaskFilter]);


  const sortTasks = (tasksToSort: Task[]): Task[] => {
    switch (sortBy) {
      case 'dueDate':
        return [...tasksToSort].sort((a, b) => {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        });
      case 'priority':
        return [...tasksToSort].sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
      case 'timeLogged':
        return [...tasksToSort].sort((a, b) => b.timeLogged - a.timeLogged);
      case 'default':
      default:
        // Default sort might be by creation date (using ID as a proxy)
        return [...tasksToSort].sort((a, b) => a.id.localeCompare(b.id));
    }
  };
  
  const tasksToDo = sortTasks(parentTasks.filter(t => t.status === TaskStatus.ToDo));
  const tasksInProgress = sortTasks(parentTasks.filter(t => t.status === TaskStatus.InProgress));
  const tasksDone = sortTasks(parentTasks.filter(t => t.status === TaskStatus.Done));
  
  const handleOpenTaskModal = (parentTask: Task | null = null) => {
    setAddingSubtaskTo(parentTask);
    setEditingTask(null);
    setTaskModalOpen(true);
  };
  
  const handleOpenEditTaskModal = (task: Task) => {
    setAddingSubtaskTo(null);
    setEditingTask(task);
    setTaskModalOpen(true);
  };
  
  const handleCloseTaskModal = () => {
    setAddingSubtaskTo(null);
    setEditingTask(null);
    setTaskModalOpen(false);
  };

  const handleTaskSubmit = (title: string, description: string, assignedTo: string | null, priority: TaskPriority, dueDate: string, estimatedTimeInHours: number, labels: string[], attachments: string[]) => {
    if (editingTask) {
        onUpdateTask(editingTask.id, {
            title,
            description,
            assignedTo,
            priority,
            dueDate: dueDate || undefined,
            estimatedTime: estimatedTimeInHours > 0 ? Math.round(estimatedTimeInHours * 60) : undefined,
            labels: labels.length > 0 ? labels : undefined,
            attachments: attachments.length > 0 ? attachments : undefined,
        });
    } else {
        onAddTask(project.id, title, description, assignedTo, priority, dueDate || undefined, addingSubtaskTo?.id, estimatedTimeInHours > 0 ? estimatedTimeInHours : undefined, labels, attachments);
    }
    handleCloseTaskModal();
  };


  const handleAddMilestone = (title: string, dueDate: string) => {
    onAddMilestone(project.id, title, dueDate);
    setMilestoneModalOpen(false);
  };
  
  const handleViewTaskDetails = (task: Task) => {
    setViewingTasks(prev => [...prev, task]);
  };

  const handleCloseTopModal = () => {
    setViewingTasks(prev => prev.slice(0, -1));
  };
  
  const handleOpenAddMemberModal = () => {
    setEditingMember(null);
    setMemberModalOpen(true);
  };

  const handleOpenEditMemberModal = (member: Member) => {
    setEditingMember(member);
    setMemberModalOpen(true);
  };

  const handleMemberSubmit = async (data: MemberData) => {
    try {
        if (editingMember) {
            onUpdateMember(editingMember.id, data);
        } else {
            onAddMember(data);
        }
        setMemberModalOpen(false);
        return { success: true };
    } catch (error: any) {
        return { success: false, message: error.message };
    }
  };
  
  const handleSuggestTasksSubmit = (customPrompt: string) => {
    onSuggestTasks(project, tasks, customPrompt);
    setSuggestModalOpen(false);
  };

  const defaultAiPrompt = `Focus on the initial setup and core feature implementation for a project named '${project.name}'.`;

  // Drag and Drop Handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('taskId', taskId);
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => {
        setDraggedTaskId(taskId);
    }, 0);
  };

  const handleDragEnd = () => {
      setDraggedTaskId(null);
      setDraggedOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, newStatus: TaskStatus) => {
      e.preventDefault();
      const taskId = e.dataTransfer.getData('taskId');
      const task = tasks.find(t => t.id === taskId);
      if (task && task.status !== newStatus) {
          onUpdateTaskStatus(taskId, newStatus);
      }
      setDraggedTaskId(null);
      setDraggedOverColumn(null);
  };

  const handleDragOver = (e: React.DragEvent, status: TaskStatus) => {
      e.preventDefault();
      setDraggedOverColumn(status);
  };

  const handleDragLeave = () => {
      setDraggedOverColumn(null);
  };
  
  const closeConfirmation = () => {
    setConfirmationState({ isOpen: false, title: '', message: '', onConfirm: () => {} });
  }

  const handleDeleteProjectRequest = () => {
    setConfirmationState({
        isOpen: true,
        title: `Delete Project: "${project.name}"?`,
        message: 'This will permanently delete the project, including all of its tasks, milestones, and activities. This action cannot be undone.',
        onConfirm: () => {
            onDeleteProject(project.id);
            closeConfirmation();
        }
    });
  };

  const handleDeleteTaskRequest = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    setConfirmationState({
        isOpen: true,
        title: `Delete Task: "${task.title}"?`,
        message: 'This will also delete all its subtasks. This action cannot be undone.',
        onConfirm: () => {
            onDeleteTask(taskId);
            handleCloseTopModal(); // Close the detail view if it's open for this task
            closeConfirmation();
        }
    });
  };

  const handleDeleteMilestoneRequest = (milestoneId: string) => {
    const milestone = milestones.find(m => m.id === milestoneId);
    if (!milestone) return;
    setConfirmationState({
        isOpen: true,
        title: `Delete Milestone: "${milestone.title}"?`,
        message: 'Are you sure you want to delete this milestone? This action cannot be undone.',
        onConfirm: () => {
            onDeleteMilestone(milestoneId);
            closeConfirmation();
        }
    });
  };

  const handleDeleteMemberRequest = (member: Member) => {
      const memberName = `${member.firstName} ${member.lastName}`;
      setConfirmationState({
          isOpen: true,
          title: `Delete Member: ${memberName}?`,
          message: 'Are you sure? This will unassign them from all tasks. This action cannot be undone.',
          onConfirm: () => {
              onDeleteMember(member.id);
              closeConfirmation();
          }
      });
  };


  const TabButton: React.FC<{tabName: Tab, label: string, icon: string}> = ({ tabName, label, icon }) => (
    <button
        onClick={() => setActiveTab(tabName)}
        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
            activeTab === tabName ? 'bg-indigo-600 text-white' : 'text-gray-300 hover:bg-gray-700'
        }`}
    >
        <Icon path={icon} className="w-5 h-5"/>
        {label}
    </button>
  );

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6 pb-6 border-b border-gray-700">
        <div>
          <button onClick={onBack} className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 mb-2">
            <Icon path={ICONS.ARROW_LEFT} className="w-4 h-4"/>
            Back to Projects
          </button>
          <h2 className="text-3xl font-bold text-white">{project.name}</h2>
          <p className="text-gray-400 mt-1">{project.description}</p>
        </div>
        <div className="flex items-center gap-2">
            {isAdmin && (
                <>
                <button
                    onClick={() => setSuggestModalOpen(true)}
                    disabled={isAiLoading}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg shadow-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-600 disabled:cursor-not-allowed"
                >
                    {isAiLoading ? (
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : (
                        <Icon path={ICONS.SPARKLES} className="w-5 h-5" />
                    )}
                    <span>{isAiLoading ? 'Thinking...' : 'Suggest Tasks'}</span>
                </button>
                <button
                    onClick={handleDeleteProjectRequest}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600/80 hover:bg-red-600 text-white font-semibold rounded-lg shadow-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-red-500"
                >
                    <Icon path={ICONS.TRASH} className="w-5 h-5" />
                    <span className="hidden sm:inline">Delete Project</span>
                </button>
                </>
            )}
        </div>
      </div>
      
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
              <div className="flex space-x-2 bg-gray-900 p-1 rounded-lg">
                 <TabButton tabName="tasks" label="Tasks" icon={ICONS.CLIPBOARD} />
                 {isAdmin && (
                    <>
                        <TabButton tabName="milestones" label="Milestones" icon={ICONS.FLAG} />
                        <TabButton tabName="team" label="Team" icon={ICONS.USERS} />
                    </>
                 )}
              </div>
          </div>
          <div className="flex-shrink-0">
            {isAdmin && (
                <>
                    {activeTab === 'tasks' && <button onClick={() => handleOpenTaskModal()} className="flex items-center gap-2 px-3 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 rounded-md"><Icon path={ICONS.PLUS} className="w-4 h-4"/> Add Task</button>}
                    {activeTab === 'milestones' && <button onClick={() => setMilestoneModalOpen(true)} className="flex items-center gap-2 px-3 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 rounded-md"><Icon path={ICONS.PLUS} className="w-4 h-4"/> Add Milestone</button>}
                    {activeTab === 'team' && <button onClick={handleOpenAddMemberModal} className="flex items-center gap-2 px-3 py-2 text-sm bg-indigo-600 hover:bg-indigo-700 rounded-md"><Icon path={ICONS.PLUS} className="w-4 h-4"/> Add Member</button>}
                </>
            )}
          </div>
      </div>

      {activeTab === 'tasks' && (
        <div className="flex flex-col sm:flex-row flex-wrap items-center gap-4 mb-6 p-3 bg-gray-900/50 rounded-lg">
            <div className="relative w-full sm:w-auto sm:flex-grow">
                <Icon path={ICONS.SEARCH} className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                    type="text"
                    placeholder="Search by title or description..."
                    value={searchFilter}
                    onChange={(e) => setSearchFilter(e.target.value)}
                    className="w-full bg-gray-700 text-white text-sm rounded-md pl-9 pr-2 py-1.5 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
            </div>
            <div className="flex items-center gap-2">
                <label htmlFor="filter-status" className="text-sm font-medium text-gray-400">Status:</label>
                <select
                    id="filter-status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-gray-700 text-white text-sm rounded-md px-2 py-1.5 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                    <option value="all">All Statuses</option>
                    <option value={TaskStatus.ToDo}>{TaskStatus.ToDo}</option>
                    <option value={TaskStatus.InProgress}>{TaskStatus.InProgress}</option>
                    <option value={TaskStatus.Done}>{TaskStatus.Done}</option>
                </select>
            </div>
            <div className="flex items-center gap-2">
                <label htmlFor="filter-assignee" className="text-sm font-medium text-gray-400">Assignee:</label>
                <select
                    id="filter-assignee"
                    value={assigneeFilter}
                    onChange={(e) => setAssigneeFilter(e.target.value)}
                    className="bg-gray-700 text-white text-sm rounded-md px-2 py-1.5 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                    <option value="all">All Members</option>
                    <option value="unassigned">Unassigned</option>
                    {projectMembers.map(m => (
                        <option key={m.id} value={m.id}>{`${m.firstName} ${m.lastName}`}</option>
                    ))}
                </select>
            </div>
            <div className="flex items-center gap-2">
                <label htmlFor="filter-time" className="text-sm font-medium text-gray-400">Est. Time:</label>
                <select
                    id="filter-time"
                    value={estimatedTimeFilter}
                    onChange={(e) => setEstimatedTimeFilter(e.target.value)}
                    className="bg-gray-700 text-white text-sm rounded-md px-2 py-1.5 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                    <option value="all">Any</option>
                    <option value="0-2">Short (0-2h)</option>
                    <option value="2-8">Medium (2-8h)</option>
                    <option value="8+">Long (8h+)</option>
                </select>
            </div>
            <div className="flex items-center gap-2">
                <label htmlFor="filter-subtasks" className="text-sm font-medium text-gray-400">Type:</label>
                <select
                    id="filter-subtasks"
                    value={subtaskFilter}
                    onChange={(e) => setSubtaskFilter(e.target.value)}
                    className="bg-gray-700 text-white text-sm rounded-md px-2 py-1.5 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                    <option value="all">All</option>
                    <option value="hasSubtasks">Has Subtasks</option>
                </select>
            </div>
             <div className="flex items-center gap-2">
                <label htmlFor="sort-tasks" className="text-sm font-medium text-gray-400">Sort by:</label>
                <select
                id="sort-tasks"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-gray-700 text-white text-sm rounded-md px-2 py-1.5 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                >
                <option value="default">Default</option>
                <option value="dueDate">Due Date</option>
                <option value="priority">Priority</option>
                <option value="timeLogged">Time Logged</option>
                </select>
            </div>
        </div>
      )}

      <div>
        {activeTab === 'tasks' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(statusFilter === 'all' || statusFilter === TaskStatus.ToDo) && <TaskColumn title="To Do" status={TaskStatus.ToDo} count={tasksToDo.length} tasks={tasksToDo} allTasks={tasks} members={members} onUpdateTaskStatus={onUpdateTaskStatus} onLogTime={onLogTime} onViewDetails={handleViewTaskDetails} onAddSubtask={handleOpenTaskModal} onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave} isDraggedOver={draggedOverColumn === TaskStatus.ToDo} onTaskDragStart={handleDragStart} onTaskDragEnd={handleDragEnd} draggedTaskId={draggedTaskId}/>}
              {(statusFilter === 'all' || statusFilter === TaskStatus.InProgress) && <TaskColumn title="In Progress" status={TaskStatus.InProgress} count={tasksInProgress.length} tasks={tasksInProgress} allTasks={tasks} members={members} onUpdateTaskStatus={onUpdateTaskStatus} onLogTime={onLogTime} onViewDetails={handleViewTaskDetails} onAddSubtask={handleOpenTaskModal} onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave} isDraggedOver={draggedOverColumn === TaskStatus.InProgress} onTaskDragStart={handleDragStart} onTaskDragEnd={handleDragEnd} draggedTaskId={draggedTaskId}/>}
              {(statusFilter === 'all' || statusFilter === TaskStatus.Done) && <TaskColumn title="Done" status={TaskStatus.Done} count={tasksDone.length} tasks={tasksDone} allTasks={tasks} members={members} onUpdateTaskStatus={onUpdateTaskStatus} onLogTime={onLogTime} onViewDetails={handleViewTaskDetails} onAddSubtask={handleOpenTaskModal} onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave} isDraggedOver={draggedOverColumn === TaskStatus.Done} onTaskDragStart={handleDragStart} onTaskDragEnd={handleDragEnd} draggedTaskId={draggedTaskId}/>}
          </div>
        )}
        {activeTab === 'milestones' && <MilestoneTracker milestones={milestones} onToggleComplete={onToggleMilestone} onDeleteRequest={handleDeleteMilestoneRequest} currentUser={currentUser} />}
        {activeTab === 'team' && (
            <TeamMembers 
                members={members} 
                onEdit={handleOpenEditMemberModal}
                onDeleteRequest={handleDeleteMemberRequest}
            />
        )}
      </div>
      
      <CreateTaskModal isOpen={isTaskModalOpen} onClose={handleCloseTaskModal} onSubmit={handleTaskSubmit} members={members} parentTaskName={addingSubtaskTo?.title} taskToEdit={editingTask} />
      <CreateMilestoneModal isOpen={isMilestoneModalOpen} onClose={() => setMilestoneModalOpen(false)} onSubmit={handleAddMilestone} />
      <CreateEditMemberModal isOpen={isMemberModalOpen} onClose={() => setMemberModalOpen(false)} onSubmit={handleMemberSubmit} member={editingMember} />
      <SuggestTasksModal
        isOpen={isSuggestModalOpen}
        onClose={() => setSuggestModalOpen(false)}
        onSubmit={handleSuggestTasksSubmit}
        defaultPrompt={defaultAiPrompt}
      />
      {viewingTasks.map((task, index) => {
        const member = members.find(m => m.id === task.assignedTo);
        
        const relatedTaskIds = [task.id, ...tasks.filter(t => t.parentId === task.id).map(t => t.id)];
        const taskActivities = activities
            .filter(a => relatedTaskIds.includes(a.taskId))
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        
        const taskComments = comments.filter(c => c.taskId === task.id);

        return (
            <TaskDetailModal 
                key={task.id}
                isOpen={true} 
                onClose={handleCloseTopModal}
                task={task}
                member={member}
                activities={taskActivities}
                comments={taskComments}
                members={members}
                allTasks={tasks}
                onViewTaskDetails={handleViewTaskDetails}
                onUpdateTaskDependencies={onUpdateTaskDependencies}
                onAddComment={onAddComment}
                onDeleteRequest={handleDeleteTaskRequest}
                onEditRequest={handleOpenEditTaskModal}
                zIndex={50 + index * 2}
                currentUser={currentUser}
            />
        );
      })}
      <ConfirmationModal
        isOpen={confirmationState.isOpen}
        onClose={closeConfirmation}
        onConfirm={confirmationState.onConfirm}
        title={confirmationState.title}
        message={confirmationState.message}
      />
    </div>
  );
};


interface TaskColumnProps {
    title: string;
    status: TaskStatus;
    count: number;
    tasks: Task[];
    allTasks: Task[];
    members: Member[];
    onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
    onLogTime: (taskId: string, minutes: number) => void;
    onViewDetails: (task: Task) => void;
    onAddSubtask: (parentTask: Task) => void;
    onDrop: (e: React.DragEvent, status: TaskStatus) => void;
    onDragOver: (e: React.DragEvent, status: TaskStatus) => void;
    onDragLeave: () => void;
    isDraggedOver: boolean;
    onTaskDragStart: (e: React.DragEvent, taskId: string) => void;
    onTaskDragEnd: () => void;
    draggedTaskId: string | null;
}

const TaskColumn: React.FC<TaskColumnProps> = ({ title, status, count, tasks, allTasks, members, onUpdateTaskStatus, onLogTime, onViewDetails, onAddSubtask, onDrop, onDragOver, onDragLeave, isDraggedOver, onTaskDragStart, onTaskDragEnd, draggedTaskId }) => {
    return (
        <div 
            onDrop={(e) => onDrop(e, status)}
            onDragOver={(e) => onDragOver(e, status)}
            onDragLeave={onDragLeave}
            className={`bg-gray-900/50 rounded-lg p-4 h-full min-h-[200px] transition-colors duration-300 ${isDraggedOver ? 'bg-indigo-900/50' : ''}`}
        >
            <h3 className="font-semibold text-white mb-4 flex items-center gap-2">
                {title} <span className="text-sm bg-gray-700 text-gray-300 rounded-full px-2 py-0.5">{count}</span>
            </h3>
            <div className="space-y-4">
                {tasks.map(task => (
                    <TaskItem 
                        key={task.id} 
                        task={task}
                        allTasks={allTasks}
                        members={members}
                        member={members.find(m => m.id === task.assignedTo)}
                        onUpdateStatus={onUpdateTaskStatus}
                        onLogTime={onLogTime}
                        onViewDetails={onViewDetails}
                        onAddSubtask={onAddSubtask}
                        onDragStart={(e) => onTaskDragStart(e, task.id)}
                        onDragEnd={onTaskDragEnd}
                        isHidden={draggedTaskId === task.id}
                    />
                ))}
            </div>
        </div>
    );
};

export default ProjectDetail;