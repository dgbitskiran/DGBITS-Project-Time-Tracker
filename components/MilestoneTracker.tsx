
import React from 'react';
import { Milestone, Member, SystemRole } from '../types';
import Icon from './Icon';
import { ICONS } from '../constants';

interface MilestoneTrackerProps {
  milestones: Milestone[];
  onToggleComplete: (milestoneId: string) => void;
  onDeleteRequest: (milestoneId: string) => void;
  currentUser: Member | null;
}

const MilestoneTracker: React.FC<MilestoneTrackerProps> = ({ milestones, onToggleComplete, onDeleteRequest, currentUser }) => {
  const sortedMilestones = [...milestones].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  const isAdmin = currentUser?.systemRole === SystemRole.Admin;

  return (
    <div className="space-y-8 relative pl-4 border-l-2 border-gray-700">
      {sortedMilestones.map((milestone, index) => (
        <div key={milestone.id} className="relative group">
          <div className={`absolute -left-[2.1rem] top-1.5 w-8 h-8 rounded-full flex items-center justify-center ${milestone.completed ? 'bg-green-500' : 'bg-gray-600 border-4 border-gray-800'}`}>
            {milestone.completed && <Icon path={ICONS.CHECK} className="w-5 h-5 text-white" />}
          </div>
          <div className="ml-8">
            <div className="flex items-center justify-between">
              <h4 className={`font-semibold ${milestone.completed ? 'text-gray-400 line-through' : 'text-white'}`}>{milestone.title}</h4>
              {isAdmin && (
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => onToggleComplete(milestone.id)}
                    className={`text-sm px-3 py-1 rounded-full ${milestone.completed ? 'bg-gray-700 hover:bg-gray-600' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                  >
                    {milestone.completed ? 'Mark as Incomplete' : 'Mark as Complete'}
                  </button>
                  <button
                      onClick={() => onDeleteRequest(milestone.id)}
                      className="p-2 bg-gray-700 hover:bg-red-600 rounded-full text-gray-300 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete Milestone"
                  >
                      <Icon path={ICONS.TRASH} className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
            <p className="text-sm text-gray-400 mt-1">
              Due: {new Date(milestone.dueDate).toLocaleDateString()}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MilestoneTracker;