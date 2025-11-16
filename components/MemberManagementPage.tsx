import React, { useState } from 'react';
import { Member } from '../types';
import Icon from './Icon';
import TeamMembers from './TeamMembers';
import CreateEditMemberModal from './CreateEditMemberModal';
import ConfirmationModal from './ConfirmationModal';
import { ICONS } from '../constants';

type MemberData = Omit<Member, 'id'>;

interface MemberManagementPageProps {
  allMembers: Member[];
  onAddMember: (data: MemberData) => void;
  onUpdateMember: (memberId: string, data: Partial<MemberData>) => void;
  onDeleteMember: (memberId: string) => void;
}

interface ConfirmationState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

const MemberManagementPage: React.FC<MemberManagementPageProps> = ({ allMembers, onAddMember, onUpdateMember, onDeleteMember }) => {
  const [isMemberModalOpen, setMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [confirmationState, setConfirmationState] = useState<ConfirmationState>({ isOpen: false, title: '', message: '', onConfirm: () => {} });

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

  const closeConfirmation = () => {
    setConfirmationState({ isOpen: false, title: '', message: '', onConfirm: () => {} });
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
  
  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6 pb-6 border-b border-gray-700">
        <div>
          <h2 className="text-3xl font-bold text-white flex items-center gap-3">
            <Icon path={ICONS.USERS} className="w-8 h-8"/>
            Member Management
          </h2>
          <p className="text-gray-400 mt-1">View, add, edit, or remove members from the system.</p>
        </div>
        <button
          onClick={handleOpenAddMemberModal}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75"
        >
          <Icon path={ICONS.PLUS} className="w-5 h-5" />
          <span>Add New Member</span>
        </button>
      </div>

      <TeamMembers
        members={allMembers}
        onEdit={handleOpenEditMemberModal}
        onDeleteRequest={handleDeleteMemberRequest}
      />

      <CreateEditMemberModal
        isOpen={isMemberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        onSubmit={handleMemberSubmit}
        member={editingMember}
      />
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

export default MemberManagementPage;
