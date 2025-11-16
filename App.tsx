

import React, { useState, useMemo } from 'react';
import { Project, Task, Member, Milestone, Activity, TaskStatus, TaskPriority, MemberRole, Comment, SystemRole } from './types';
import Header from './components/Header';
import ProjectCard from './components/ProjectCard';
import ProjectDetail from './components/ProjectDetail';
import CreateProjectModal from './components/CreateProjectModal';
import ActivityFeed from './components/ActivityFeed';
import { suggestTasksForProject, suggestProjectDescription } from './services/geminiService';
import { formatMinutesToHoursAndMinutes } from './utils';
import Login from './components/Login';
import Signup from './components/Signup';
import ProfilePage from './components/ProfilePage';
import MemberManagementPage from './components/MemberManagementPage';


// Mock Data
const initialMembers: Member[] = [
    { id: 'm1', firstName: 'Alice', lastName: 'Johnson', phone: '123-456-7890', avatarUrl: 'https://i.pravatar.cc/150?u=m1', role: MemberRole.ProjectManager, systemRole: SystemRole.Admin, email: 'admin@example.com', password: 'password' },
    { id: 'm2', firstName: 'Bob', lastName: 'Williams', phone: '123-456-7891', avatarUrl: 'https://i.pravatar.cc/150?u=m2', role: MemberRole.FrontendDeveloper, systemRole: SystemRole.Member, email: 'bob@example.com', password: 'password' },
    { id: 'm3', firstName: 'Charlie', lastName: 'Brown', phone: '123-456-7892', avatarUrl: 'https://i.pravatar.cc/150?u=m3', role: MemberRole.BackendDeveloper, systemRole: SystemRole.Member, email: 'charlie@example.com', password: 'password' },
    { id: 'm4', firstName: 'Diana', lastName: 'Miller', phone: '123-456-7893', avatarUrl: 'https://i.pravatar.cc/150?u=m4', role: MemberRole.UIUXDesigner, systemRole: SystemRole.Member, email: 'diana@example.com', password: 'password' },
];

const initialProjects: Project[] = [
    { id: 'p1', name: 'E-commerce Platform', description: 'Build a full-featured e-commerce website with a modern tech stack.' },
    { id: 'p2', name: 'Mobile Banking App', description: 'Develop a secure and user-friendly mobile banking application for iOS and Android.' },
];

const initialTasks: Task[] = [
    { id: 't1', projectId: 'p1', title: 'Setup project structure', description: 'Initialize repository, setup build tools.', assignedTo: 'm2', status: TaskStatus.Done, timeLogged: 8 * 60, priority: TaskPriority.High, dueDate: '2024-07-10', estimatedTime: 10 * 60, labels: ['setup', 'devops'], attachments: ['https://example.com/project-spec.pdf'] },
    { id: 't2', projectId: 'p1', title: 'Design product page UI', description: 'Create mockups and prototypes for the product detail page.', assignedTo: 'm4', status: TaskStatus.InProgress, timeLogged: 12 * 60, priority: TaskPriority.High, dueDate: '2024-07-25', estimatedTime: 20 * 60, labels: ['ui', 'design'] },
    { id: 't2-sub1', projectId: 'p1', parentId: 't2', title: 'Define color palette', description: '', assignedTo: 'm4', status: TaskStatus.Done, timeLogged: 2 * 60, priority: TaskPriority.Medium, estimatedTime: 2 * 60 },
    { id: 't2-sub2', projectId: 'p1', parentId: 't2', title: 'Create component library', description: '', assignedTo: 'm4', status: TaskStatus.InProgress, timeLogged: 6 * 60, priority: TaskPriority.High, estimatedTime: 12 * 60 },
    { id: 't3', projectId: 'p1', title: 'Develop authentication API', description: 'Implement user registration and login endpoints.', assignedTo: 'm3', status: TaskStatus.ToDo, timeLogged: 0, priority: TaskPriority.Medium, dueDate: '2024-08-01', estimatedTime: 16 * 60, dependencyIds: ['t6'], labels: ['backend', 'security'] },
    { id: 't4', projectId: 'p2', title: 'Research security standards', description: 'Investigate best practices for financial app security.', assignedTo: 'm1', status: TaskStatus.Done, timeLogged: 16 * 60, priority: TaskPriority.Medium, estimatedTime: 16 * 60 },
    { id: 't5', projectId: 'p2', title: 'Create app wireframes', description: 'Low-fidelity wireframes for all major screens.', assignedTo: 'm4', status: TaskStatus.InProgress, timeLogged: 20 * 60, priority: TaskPriority.High, dueDate: '2024-07-30', estimatedTime: 24 * 60, labels: ['ux', 'wireframes'] },
    { id: 't6', projectId: 'p1', title: 'Setup database schema', description: 'Define the data models and relationships.', assignedTo: 'm3', status: TaskStatus.ToDo, timeLogged: 0, priority: TaskPriority.High, dueDate: '2024-07-28', estimatedTime: 8 * 60, dependencyIds: ['t1'] },
];

const initialMilestones: Milestone[] = [
    { id: 'ms1', projectId: 'p1', title: 'Alpha Release', dueDate: '2024-08-15', completed: false },
    { id: 'ms2', projectId: 'p1', title: 'Beta Release', dueDate: '2024-09-30', completed: false },
    { id: 'ms3', projectId: 'p2', title: 'Prototype Ready', dueDate: '2024-08-20', completed: true },
];

const initialActivities: Activity[] = [
    { id: 'a1', memberId: 'm1', taskId: 't4', projectId: 'p2', timestamp: new Date(Date.now() - 86400000).toISOString(), action: 'updated', details: 'Research security standards', change: { field: 'Status', from: TaskStatus.InProgress, to: TaskStatus.Done } },
    { id: 'a2', memberId: 'm2', taskId: 't1', projectId: 'p1', timestamp: new Date(Date.now() - 172800000).toISOString(), action: 'updated', details: 'Setup project structure', change: { field: 'Status', from: TaskStatus.InProgress, to: TaskStatus.Done } },
    { id: 'a3', memberId: 'm4', taskId: 't5', projectId: 'p2', timestamp: new Date(Date.now() - 3600000).toISOString(), action: 'logged 4h on', details: 'Create app wireframes' },
    { id: 'a4', memberId: 'm1', taskId: 't2', projectId: 'p1', timestamp: new Date(Date.now() - 3 * 86400000).toISOString(), action: 'updated', details: 'Design product page UI', change: { field: 'Due Date', from: '2024-07-20', to: '2024-07-25' } },
    { id: 'a5', memberId: 'm1', taskId: 't3', projectId: 'p1', timestamp: new Date(Date.now() - 2 * 86400000).toISOString(), action: 'updated', details: 'Develop authentication API', change: { field: 'Assignee', from: 'Unassigned', to: 'Charlie Brown' } },
];

const initialComments: Comment[] = [
    { id: 'c1', taskId: 't2', memberId: 'm2', timestamp: new Date(Date.now() - 2 * 3600000).toISOString(), text: 'This design looks great, but can we try a version with a darker background?' },
    { id: 'c2', taskId: 't2', memberId: 'm4', timestamp: new Date(Date.now() - 1 * 3600000).toISOString(), text: 'Good point! I\'ll mock that up now.' },
];

type AuthView = 'login' | 'signup';
type AppView = 'dashboard' | 'profile' | 'members';

const App: React.FC = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [currentUser, setCurrentUser] = useState<Member | null>(null);
    const [authView, setAuthView] = useState<AuthView>('login');
    const [projects, setProjects] = useState<Project[]>(initialProjects);
    const [tasks, setTasks] = useState<Task[]>(initialTasks);
    const [members, setMembers] = useState<Member[]>(initialMembers);
    const [milestones, setMilestones] = useState<Milestone[]>(initialMilestones);
    const [activities, setActivities] = useState<Activity[]>(initialActivities);
    const [comments, setComments] = useState<Comment[]>(initialComments);

    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [isProjectModalOpen, setProjectModalOpen] = useState(false);
    
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [isDescriptionLoading, setIsDescriptionLoading] = useState(false);
    const [currentView, setCurrentView] = useState<AppView>('dashboard');

    const projectTasks = useMemo(() => tasks.filter(t => t.projectId === selectedProject?.id), [tasks, selectedProject]);
    const projectMilestones = useMemo(() => milestones.filter(m => m.projectId === selectedProject?.id), [milestones, selectedProject]);
    const projectMembers = useMemo(() => {
        if (!selectedProject) return [];
        const memberIdsInProject = new Set(tasks.filter(t => t.projectId === selectedProject.id).map(t => t.assignedTo));
        return members.filter(m => memberIdsInProject.has(m.id));
    }, [tasks, members, selectedProject]);

    const visibleProjects = useMemo(() => {
        if (!currentUser) return [];
        if (currentUser.systemRole === SystemRole.Admin) {
            return projects;
        }
        const memberProjectIds = new Set(
            tasks.filter(t => t.assignedTo === currentUser.id).map(t => t.projectId)
        );
        return projects.filter(p => memberProjectIds.has(p.id));
    }, [projects, tasks, currentUser]);

    const addActivity = (activity: Omit<Activity, 'id' | 'timestamp'>) => {
        const newActivity: Activity = {
            ...activity,
            id: `a${Date.now()}`,
            timestamp: new Date().toISOString()
        };
        setActivities(prev => [newActivity, ...prev]);
    };

    const handleLogin = (email: string, password: string): boolean => {
      const user = members.find(m => m.email === email && m.password === password);
      if (user) {
        setIsAuthenticated(true);
        setCurrentUser(user);
        return true;
      }
      return false;
    };
    
    const handleLogout = () => {
        setIsAuthenticated(false);
        setCurrentUser(null);
        setSelectedProject(null); // Go back to project list on logout
        setAuthView('login'); // Reset to login view
        setCurrentView('dashboard');
    };

    const handleSignup = (firstName: string, lastName: string, email: string, phone: string, password: string): boolean => {
        if (members.some(m => m.email === email)) {
            console.error("Signup failed: email already exists.");
            return false;
        }

        const newMember: Member = {
            id: `m${Date.now()}`,
            firstName,
            lastName,
            email,
            phone,
            password,
            role: MemberRole.FrontendDeveloper, // A sensible default
            systemRole: SystemRole.Member,
            avatarUrl: `https://i.pravatar.cc/150?u=m${Date.now()}`,
        };
        setMembers(prev => [...prev, newMember]);
        setAuthView('login'); // Switch to login after successful signup
        return true;
    };

    const handleCreateProject = (name: string, description: string) => {
        const newProject: Project = {
            id: `p${Date.now()}`,
            name,
            description,
        };
        setProjects(prev => [...prev, newProject]);
        setProjectModalOpen(false);
    };
    
    const handleDeleteProject = (projectId: string) => {
        setProjects(prev => prev.filter(p => p.id !== projectId));
        setTasks(prev => prev.filter(t => t.projectId !== projectId));
        setMilestones(prev => prev.filter(m => m.projectId !== projectId));
        setActivities(prev => prev.filter(a => a.projectId !== projectId));
        // Comments are linked to tasks, so they get implicitly removed.
        setSelectedProject(null); // Go back to dashboard
    };

    const handleAddTask = (projectId: string, title: string, description: string, assignedTo: string | null, priority: TaskPriority, dueDate?: string, parentId?: string, estimatedTimeInHours?: number, labels?: string[], attachments?: string[]) => {
        if (!currentUser) return;
        const newTask: Task = {
            id: `t${Date.now()}`,
            projectId,
            title,
            description,
            assignedTo,
            status: TaskStatus.ToDo,
            timeLogged: 0,
            priority,
            dueDate,
            parentId,
            estimatedTime: estimatedTimeInHours ? Math.round(estimatedTimeInHours * 60) : undefined,
            labels,
            attachments,
        };
        setTasks(prev => [...prev, newTask]);
        const actionVerb = parentId ? 'created subtask' : 'created task';
        addActivity({ memberId: currentUser.id, projectId, taskId: newTask.id, action: actionVerb, details: title });
        if(assignedTo) {
          const member = members.find(m => m.id === assignedTo);
          const memberName = member ? `${member.firstName} ${member.lastName}` : 'Unknown';
          addActivity({ 
              memberId: currentUser.id, 
              projectId, 
              taskId: newTask.id, 
              action: 'updated', 
              details: title,
              change: {
                  field: 'Assignee',
                  from: 'Unassigned',
                  to: memberName
              }
          });
        }
    };

    const handleUpdateTask = (taskId: string, updates: Partial<Omit<Task, 'id' | 'projectId'>>) => {
        if (!currentUser) return;

        const oldTask = tasks.find(t => t.id === taskId);
        if (!oldTask) return;

        // Ensure parentId is not accidentally set to the task's own id
        if (updates.parentId && updates.parentId === taskId) {
            console.error("A task cannot be its own parent.");
            return;
        }

        const newTask = { ...oldTask, ...updates };
        setTasks(prev => prev.map(t => t.id === taskId ? newTask : t));

        // Helper to get member name for logs
        const getMemberName = (memberId: string | null) => {
            if (!memberId) return 'Unassigned';
            const member = members.find(m => m.id === memberId);
            return member ? `${member.firstName} ${member.lastName}` : 'Unknown';
        };

        // Check for changes and add to activity feed
        if (oldTask.title !== newTask.title && newTask.title) {
            addActivity({ memberId: currentUser.id, projectId: newTask.projectId, taskId: newTask.id, action: 'renamed task', details: `from "${oldTask.title}" to "${newTask.title}"` });
        }
        if (oldTask.assignedTo !== newTask.assignedTo) {
            addActivity({ memberId: currentUser.id, projectId: newTask.projectId, taskId: newTask.id, action: 'updated', details: newTask.title, change: { field: 'Assignee', from: getMemberName(oldTask.assignedTo), to: getMemberName(newTask.assignedTo) } });
        }
        if (oldTask.priority !== newTask.priority && newTask.priority) {
            addActivity({ memberId: currentUser.id, projectId: newTask.projectId, taskId: newTask.id, action: 'updated', details: newTask.title, change: { field: 'Priority', from: oldTask.priority, to: newTask.priority } });
        }
        if (oldTask.dueDate !== newTask.dueDate) {
            addActivity({ memberId: currentUser.id, projectId: newTask.projectId, taskId: newTask.id, action: 'updated', details: newTask.title, change: { field: 'Due Date', from: oldTask.dueDate || 'none', to: newTask.dueDate || 'none' } });
        }
        if (oldTask.estimatedTime !== newTask.estimatedTime) {
            addActivity({ memberId: currentUser.id, projectId: newTask.projectId, taskId: newTask.id, action: 'updated', details: newTask.title, change: { field: 'Estimated Time', from: formatMinutesToHoursAndMinutes(oldTask.estimatedTime || 0), to: formatMinutesToHoursAndMinutes(newTask.estimatedTime || 0) } });
        }
    };


    const handleUpdateTaskStatus = (taskId: string, status: TaskStatus) => {
        if (!currentUser) return;
        let taskBeforeUpdate: Task | undefined;
        setTasks(prev => {
            taskBeforeUpdate = prev.find(t => t.id === taskId);
            return prev.map(t => {
                if (t.id === taskId) {
                    return { ...t, status };
                }
                return t;
            });
        });

        if (taskBeforeUpdate && taskBeforeUpdate.status !== status) {
            addActivity({ 
                memberId: currentUser.id, 
                projectId: taskBeforeUpdate.projectId,
                taskId: taskBeforeUpdate.id, 
                action: 'updated', 
                details: taskBeforeUpdate.title,
                change: {
                    field: 'Status',
                    from: taskBeforeUpdate.status,
                    to: status
                }
            });
        }
    };
    
    const handleLogTime = (taskId: string, minutes: number) => {
        if (!currentUser) return;
        let updatedTask: Task | undefined;
        setTasks(prev => prev.map(t => {
            if (t.id === taskId) {
                updatedTask = { ...t, timeLogged: t.timeLogged + minutes };
                return updatedTask;
            }
            return t;
        }));
        if (updatedTask) {
             addActivity({ 
                memberId: currentUser.id, 
                projectId: updatedTask.projectId,
                taskId: updatedTask.id, 
                action: `logged ${formatMinutesToHoursAndMinutes(minutes)} on`, 
                details: updatedTask.title 
            });
        }
    };
    
    const handleUpdateTaskDependencies = (taskId: string, dependencyIds: string[]) => {
        setTasks(prevTasks => 
            prevTasks.map(task => 
                task.id === taskId ? { ...task, dependencyIds } : task
            )
        );
    };

    const handleDeleteTask = (taskId: string) => {
        if (!currentUser) return;
        const taskToDelete = tasks.find(t => t.id === taskId);
        if (!taskToDelete) return;

        // Find all subtasks to delete as well
        const subtaskIds = tasks.filter(t => t.parentId === taskId).map(t => t.id);
        const allIdsToDelete = new Set([taskId, ...subtaskIds]);
        
        setTasks(prev => prev.filter(t => !allIdsToDelete.has(t.id)));

        // Remove this task from any other task's dependency list
        setTasks(prev => prev.map(t => ({
            ...t,
            dependencyIds: t.dependencyIds?.filter(depId => depId !== taskId)
        })));

        addActivity({
            memberId: currentUser.id,
            projectId: taskToDelete.projectId,
            taskId: taskToDelete.id,
            action: 'deleted task',
            details: taskToDelete.title
        });
    };

    const handleAddMilestone = (projectId: string, title: string, dueDate: string) => {
        const newMilestone: Milestone = {
            id: `ms${Date.now()}`,
            projectId,
            title,
            dueDate,
            completed: false,
        };
        setMilestones(prev => [...prev, newMilestone]);
    };
    
    const handleToggleMilestone = (milestoneId: string) => {
        setMilestones(prev => prev.map(m => m.id === milestoneId ? { ...m, completed: !m.completed } : m));
    };

    const handleDeleteMilestone = (milestoneId: string) => {
        if (!currentUser) return;
        const milestoneToDelete = milestones.find(m => m.id === milestoneId);
        if (!milestoneToDelete) return;
        setMilestones(prev => prev.filter(m => m.id !== milestoneId));
        addActivity({
            memberId: currentUser.id,
            projectId: milestoneToDelete.projectId,
            taskId: '', // Not tied to a specific task
            action: 'deleted milestone',
            details: milestoneToDelete.title
        });
    };

    const handleSuggestTasks = async (project: Project, existingTasks: Task[], customPrompt: string) => {
        setIsAiLoading(true);
        try {
            const suggested = await suggestTasksForProject(project, existingTasks, customPrompt);
            suggested.forEach(task => {
                handleAddTask(project.id, task.title, task.description, null, TaskPriority.Medium);
            });
        } catch (error) {
            console.error("Failed to get suggestions from Gemini:", error);
            alert("Could not get AI-powered task suggestions. Please check your API key and try again.");
        } finally {
            setIsAiLoading(false);
        }
    };
    
    const handleSuggestDescription = async (title: string): Promise<string> => {
        setIsDescriptionLoading(true);
        try {
            const description = await suggestProjectDescription(title);
            return description;
        } catch (error) {
            console.error("Failed to get description suggestion from Gemini:", error);
            alert("Could not get AI-powered description suggestion. Please check your API key and try again.");
            return "";
        } finally {
            setIsDescriptionLoading(false);
        }
    };

    const handleAddMember = (data: Omit<Member, 'id' | 'avatarUrl'> & { avatarUrl?: string }): void => {
        if (members.some(m => m.email === data.email)) {
          throw new Error("A member with this email already exists.");
        }
        const newMember: Member = {
            ...data,
            id: `m${Date.now()}`,
            avatarUrl: data.avatarUrl || `https://i.pravatar.cc/150?u=m${Date.now()}`,
        };
        setMembers(prev => [...prev, newMember]);
    };

    const handleUpdateMember = (memberId: string, data: Partial<Omit<Member, 'id' | 'password'>>) => {
        setMembers(prev => prev.map(m => {
            if (m.id === memberId) {
                return { ...m, ...data };
            }
            return m;
        }));
    };


    const handleDeleteMember = (memberId: string) => {
        // Prevent deleting the main admin for this demo
        if (memberId === 'm1') {
            alert("Cannot delete the main admin account.");
            return;
        }
        const memberToDelete = members.find(m => m.id === memberId);
        if (!memberToDelete) return;

        setTasks(prev => prev.map(t => t.assignedTo === memberId ? { ...t, assignedTo: null } : t));
        setMembers(prev => prev.filter(m => m.id !== memberId));
        // Note: For simplicity, not adding to activity feed, could be added.
    };

    const handleAddComment = (taskId: string, memberId: string, text: string) => {
        const newComment: Comment = {
            id: `c${Date.now()}`,
            taskId,
            memberId,
            text,
            timestamp: new Date().toISOString(),
        };
        setComments(prev => [...prev, newComment]);
    };

    const handleUpdateProfile = (firstName: string, lastName: string, role: MemberRole, avatarUrl: string, phone: string) => {
        if (!currentUser) return;
    
        const updatedUser = { 
            ...currentUser, 
            firstName,
            lastName,
            role, 
            avatarUrl: avatarUrl || currentUser.avatarUrl,
            phone,
        };
    
        setMembers(prevMembers =>
            prevMembers.map(m => (m.id === currentUser.id ? updatedUser : m))
        );
    
        setCurrentUser(updatedUser);
        setCurrentView('dashboard'); // Go back to dashboard after saving
    };


    const handleBackToDashboard = () => {
        setSelectedProject(null);
        setCurrentView('dashboard');
    };

    const DashboardContent = () => (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-3">
                <h2 className="text-2xl font-bold mb-4 text-gray-200">Projects</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {visibleProjects.map(p => (
                        <ProjectCard
                            key={p.id}
                            project={p}
                            tasks={tasks.filter(t => t.projectId === p.id)}
                            members={members}
                            onClick={() => setSelectedProject(p)}
                        />
                    ))}
                </div>
            </div>
            <div className="md:col-span-1">
                 <ActivityFeed activities={activities} members={members} tasks={tasks} projects={projects} />
            </div>
        </div>
    );
    
    const renderMainContent = () => {
        if (currentView === 'profile' && currentUser) {
            return (
                <ProfilePage
                    currentUser={currentUser}
                    onUpdateProfile={handleUpdateProfile}
                    onBack={handleBackToDashboard}
                />
            );
        }
        
        if (currentView === 'members' && currentUser?.systemRole === SystemRole.Admin) {
            return (
                <MemberManagementPage
                    allMembers={members}
                    onAddMember={handleAddMember}
                    onUpdateMember={handleUpdateMember}
                    onDeleteMember={handleDeleteMember}
                />
            );
        }
    
        if (selectedProject) {
            return (
                 <ProjectDetail
                    project={selectedProject}
                    tasks={projectTasks}
                    milestones={projectMilestones}
                    members={members}
                    projectMembers={projectMembers}
                    activities={activities.filter(a => a.projectId === selectedProject.id)}
                    comments={comments}
                    onBack={handleBackToDashboard}
                    onAddTask={handleAddTask}
                    onUpdateTask={handleUpdateTask}
                    onUpdateTaskStatus={handleUpdateTaskStatus}
                    onLogTime={handleLogTime}
                    onAddMilestone={handleAddMilestone}
                    onToggleMilestone={handleToggleMilestone}
                    onSuggestTasks={handleSuggestTasks}
                    onUpdateTaskDependencies={handleUpdateTaskDependencies}
                    onAddMember={handleAddMember}
                    onUpdateMember={handleUpdateMember}
                    onDeleteMember={handleDeleteMember}
                    onAddComment={handleAddComment}
                    onDeleteTask={handleDeleteTask}
                    onDeleteMilestone={handleDeleteMilestone}
                    onDeleteProject={handleDeleteProject}
                    isAiLoading={isAiLoading}
                    currentUser={currentUser}
                />
            );
        }
    
        return <DashboardContent />;
    };


    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
            {!isAuthenticated ? (
                authView === 'login' ? (
                    <Login onLogin={handleLogin} onSwitchToSignup={() => setAuthView('signup')} />
                ) : (
                    <Signup onSignup={handleSignup} onSwitchToLogin={() => setAuthView('login')} />
                )
            ) : (
                <div className="p-4 sm:p-6 lg:p-8">
                    <Header
                        onNewProjectClick={() => setProjectModalOpen(true)}
                        onLogout={handleLogout}
                        currentUser={currentUser}
                        onProfileClick={() => setCurrentView('profile')}
                        onMembersClick={() => setCurrentView('members')}
                    />
                    <main className="mt-8">
                       {renderMainContent()}
                    </main>
                    <CreateProjectModal
                        isOpen={isProjectModalOpen}
                        onClose={() => setProjectModalOpen(false)}
                        onSubmit={handleCreateProject}
                        onSuggestDescription={handleSuggestDescription}
                        isSuggestionLoading={isDescriptionLoading}
                    />
                </div>
            )}
        </div>
    );
};

export default App;