import React, { useState, useEffect } from 'react';
import { Member, MemberRole } from '../types';
import Icon from './Icon';
import { ICONS } from '../constants';

interface ProfilePageProps {
  currentUser: Member;
  onUpdateProfile: (firstName: string, lastName: string, role: MemberRole, avatarUrl: string, phone: string) => void;
  onBack: () => void;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ currentUser, onUpdateProfile, onBack }) => {
  const [firstName, setFirstName] = useState(currentUser.firstName);
  const [lastName, setLastName] = useState(currentUser.lastName);
  const [role, setRole] = useState(currentUser.role);
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl);
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [avatarPreview, setAvatarPreview] = useState(currentUser.avatarUrl);

  useEffect(() => {
      setAvatarPreview(avatarUrl);
  }, [avatarUrl]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(firstName, lastName, role, avatarUrl, phone);
  };

  const handleAvatarError = () => {
    // If the user-provided URL is invalid, fall back to the original avatar
    setAvatarPreview(currentUser.avatarUrl);
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6 md:p-8 border border-gray-700 max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center mb-6 pb-6 border-b border-gray-700">
        <button onClick={onBack} className="flex items-center gap-2 text-sm text-indigo-400 hover:text-indigo-300 transition-colors">
          <Icon path={ICONS.ARROW_LEFT} className="w-5 h-5 -ml-1"/>
          <span className="font-semibold">Back to Dashboard</span>
        </button>
      </div>
      <h2 className="text-3xl font-bold text-white mb-8 text-center">My Profile</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="flex flex-col items-center gap-4">
            <img 
                src={avatarPreview} 
                alt="Avatar Preview" 
                className="w-32 h-32 rounded-full object-cover border-4 border-gray-700 shadow-lg"
                onError={handleAvatarError} 
            />
            <div>
              <label htmlFor="avatarUrl" className="block text-sm font-medium text-gray-300 mb-1 text-center">Avatar URL</label>
              <input
                id="avatarUrl" type="text" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)}
                className="w-full max-w-xs bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none text-center"
                placeholder="https://example.com/avatar.png"
              />
            </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-300 mb-1">First Name</label>
                <input id="firstName" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none" required />
            </div>
            <div>
                <label htmlFor="lastName" className="block text-sm font-medium text-gray-300 mb-1">Last Name</label>
                <input id="lastName" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none" required />
            </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <label htmlFor="profileRole" className="block text-sm font-medium text-gray-300 mb-1">Role</label>
                <select id="profileRole" value={role} onChange={(e) => setRole(e.target.value as MemberRole)} className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none" required >
                  {Object.values(MemberRole).map(r => ( <option key={r} value={r}>{r}</option>))}
                </select>
            </div>
            <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-1">Phone Number</label>
                <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onBack} className="px-6 py-2 bg-gray-600 hover:bg-gray-500 rounded-md text-white font-semibold transition-colors">Cancel</button>
          <button type="submit" className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-semibold transition-colors">Save Changes</button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
