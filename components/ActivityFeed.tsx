import React from 'react';
import { Activity, Member, Task, Project } from '../types';
import Icon from './Icon';
import { ICONS } from '../constants';

interface ActivityFeedProps {
  activities: Activity[];
  members: Member[];
  tasks: Task[];
  projects: Project[];
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({ activities, members, tasks, projects }) => {
  
  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 h-full">
      <h3 className="text-xl font-bold mb-4 text-white flex items-center gap-2">
        <Icon path={ICONS.CHART_BAR} className="w-5 h-5"/>
        Activity Feed
      </h3>
      <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
        {activities.map(activity => {
          const member = members.find(m => m.id === activity.memberId);
          const project = projects.find(p => p.id === activity.projectId);

          if (!member || !project) return null;
          
          const memberName = `${member.firstName} ${member.lastName}`;

          return (
            <div key={activity.id} className="flex gap-3">
              <img src={member.avatarUrl} alt={memberName} className="w-10 h-10 rounded-full mt-1"/>
              <div>
                <p className="text-sm text-gray-300">
                  <span className="font-semibold text-white">{memberName}</span>
                  {' '}{activity.action}{' '}
                  <span className="font-semibold text-white">"{activity.details}"</span>
                </p>
                <p className="text-xs text-gray-400">
                  in project <span className="font-medium text-indigo-400">{project.name}</span>
                </p>
                 <p className="text-xs text-gray-500 mt-1">
                    {new Date(activity.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ActivityFeed;
