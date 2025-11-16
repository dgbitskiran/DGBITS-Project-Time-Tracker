import React from 'react';
import { Project, Task, Member, TaskStatus } from '../types';
import Icon from './Icon';
import { ICONS } from '../constants';

interface ProjectCardProps {
  project: Project;
  tasks: Task[];
  members: Member[];
  onClick: () => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, tasks, members, onClick }) => {
  const completedTasks = tasks.filter(t => t.status === TaskStatus.Done).length;
  const progress = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  const projectMembers = React.useMemo(() => {
    const memberIds = new Set(tasks.map(t => t.assignedTo).filter(Boolean));
    return members.filter(m => memberIds.has(m.id));
  }, [tasks, members]);

  return (
    <div
      onClick={onClick}
      className="bg-gray-800 rounded-xl shadow-lg p-6 hover:bg-gray-700 transition-all duration-300 cursor-pointer border border-gray-700 hover:border-indigo-500 flex flex-col justify-between h-full"
    >
      <div>
        <h3 className="text-xl font-bold text-white mb-2">{project.name}</h3>
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">{project.description}</p>
      </div>
      
      <div>
        <div className="flex justify-between items-center mb-2 text-sm text-gray-400">
          <span>Progress</span>
          <span className="font-semibold text-white">{progress}%</span>
        </div>
        <div className="w-full bg-gray-600 rounded-full h-2.5">
          <div
            className="bg-indigo-500 h-2.5 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="flex justify-between items-center mt-6">
          <div className="flex items-center -space-x-2">
            {projectMembers.slice(0, 4).map(member => {
              const memberName = `${member.firstName} ${member.lastName}`;
              return (
              <img
                key={member.id}
                src={member.avatarUrl}
                alt={memberName}
                className="w-8 h-8 rounded-full border-2 border-gray-800"
                title={memberName}
              />
            )})}
            {projectMembers.length > 4 && (
              <div className="w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center text-xs font-semibold border-2 border-gray-800">
                +{projectMembers.length - 4}
              </div>
            )}
          </div>
          <div className="flex items-center gap-4 text-sm text-gray-400">
            <div className="flex items-center gap-1.5">
                <Icon path={ICONS.CLIPBOARD} className="w-4 h-4" />
                <span>{tasks.length}</span>
            </div>
            <div className="flex items-center gap-1.5">
                <Icon path={ICONS.USERS} className="w-4 h-4" />
                <span>{projectMembers.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
