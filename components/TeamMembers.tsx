import React from 'react';
import { Member } from '../types';
import Icon from './Icon';
import { ICONS } from '../constants';

interface TeamMembersProps {
  members: Member[];
  onEdit: (member: Member) => void;
  onDeleteRequest: (member: Member) => void;
}

const TeamMembers: React.FC<TeamMembersProps> = ({ members, onEdit, onDeleteRequest }) => {

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {members.map(member => {
        const memberName = `${member.firstName} ${member.lastName}`;
        return (
        <div key={member.id} className="group relative bg-gray-900/50 rounded-lg p-4 flex flex-col items-center text-center transition-all duration-300 hover:bg-gray-700/50 hover:shadow-lg">
          <div className="absolute top-2 right-2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button onClick={() => onEdit(member)} className="p-1.5 bg-gray-600 hover:bg-indigo-600 rounded-full text-white">
              <Icon path={ICONS.PENCIL} className="w-4 h-4" />
            </button>
            <button onClick={() => onDeleteRequest(member)} className="p-1.5 bg-gray-600 hover:bg-red-600 rounded-full text-white">
              <Icon path={ICONS.TRASH} className="w-4 h-4" />
            </button>
          </div>
          <img
            src={member.avatarUrl}
            alt={memberName}
            className="w-24 h-24 rounded-full mb-4 border-4 border-gray-700 group-hover:border-indigo-500 transition-colors"
          />
          <h4 className="font-semibold text-white">{memberName}</h4>
          <p className="text-sm text-indigo-400">{member.role}</p>
        </div>
      )})}
    </div>
  );
};

export default TeamMembers;
