import React, { useState, useEffect } from 'react';
import { Member, MemberRole, SystemRole } from '../types';

type MemberData = Omit<Member, 'id'>;

interface CreateEditMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: MemberData) => Promise<{ success: boolean; message?: string }>;
  member: Member | null;
}

const CreateEditMemberModal: React.FC<CreateEditMemberModalProps> = ({ isOpen, onClose, onSubmit, member }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<MemberRole>(MemberRole.FrontendDeveloper);
  const [systemRole, setSystemRole] = useState<SystemRole>(SystemRole.Member);
  const [avatarUrl, setAvatarUrl] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEditing = !!member;

  useEffect(() => {
    if (isOpen) {
        if (isEditing) {
          setFirstName(member.firstName);
          setLastName(member.lastName);
          setEmail(member.email);
          setPhone(member.phone || '');
          setRole(member.role);
          setSystemRole(member.systemRole);
          setAvatarUrl(member.avatarUrl);
        } else {
          // Reset form for new member
          setFirstName('');
          setLastName('');
          setEmail('');
          setPhone('');
          setPassword('');
          setRole(MemberRole.FrontendDeveloper);
          setSystemRole(SystemRole.Member);
          setAvatarUrl('');
        }
        setError('');
        setIsSubmitting(false);
    }
  }, [member, isOpen, isEditing]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditing && !password) {
        setError('Password is required for new members.');
        return;
    }
    setError('');
    setIsSubmitting(true);
    const result = await onSubmit({
        firstName,
        lastName,
        email,
        phone,
        password,
        role,
        systemRole,
        avatarUrl,
    });
    setIsSubmitting(false);
    if (!result.success) {
        setError(result.message || 'An unknown error occurred.');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-[60]" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg p-8 w-full max-w-lg shadow-xl border border-gray-700" onClick={e => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-6 text-white">{isEditing ? 'Edit Team Member' : 'Add New Team Member'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-300 mb-1">First Name</label>
              <input id="firstName" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none" required />
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-300 mb-1">Last Name</label>
              <input id="lastName" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">Email</label>
              <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none" required />
            </div>
            <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-1">Phone (Optional)</label>
                <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
          </div>
          {!isEditing && (
            <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">Password</label>
                <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none" required />
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="memberRole" className="block text-sm font-medium text-gray-300 mb-1">Role</label>
              <select id="memberRole" value={role} onChange={(e) => setRole(e.target.value as MemberRole)} className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none" required >
                {Object.values(MemberRole).map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="systemRole" className="block text-sm font-medium text-gray-300 mb-1">System Role</label>
              <select id="systemRole" value={systemRole} onChange={(e) => setSystemRole(e.target.value as SystemRole)} className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none" required >
                 {Object.values(SystemRole).map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="memberAvatar" className="block text-sm font-medium text-gray-300 mb-1">Avatar URL (Optional)</label>
            <input id="memberAvatar" type="text" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Leave blank for a random avatar" />
          </div>
          {error && <p className="text-sm text-red-400 text-center">{error}</p>}
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-md text-white font-semibold">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-semibold disabled:bg-gray-500 disabled:cursor-not-allowed">
              {isSubmitting ? 'Saving...' : (isEditing ? 'Save Changes' : 'Add Member')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEditMemberModal;