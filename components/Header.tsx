import React, { useState, useEffect, useRef } from 'react';
import Icon from './Icon';
import { ICONS } from '../constants';
import { Member, SystemRole } from '../types';

interface HeaderProps {
  onNewProjectClick: () => void;
  onLogout: () => void;
  currentUser: Member | null;
  onProfileClick: () => void;
  onMembersClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onNewProjectClick, onLogout, currentUser, onProfileClick, onMembersClick }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isAdmin = currentUser?.systemRole === SystemRole.Admin;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleProfileClick = () => {
    onProfileClick();
    setIsMenuOpen(false);
  }

  const handleLogoutClick = () => {
    onLogout();
    setIsMenuOpen(false);
  }

  return (
    <header className="flex justify-between items-center pb-4 border-b border-gray-700">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-indigo-500 rounded-lg">
          <Icon path={ICONS.USER} className="w-6 h-6" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">DGBITS PROJECT TIME TRACKER</h1>
      </div>
      <div className="flex items-center gap-2 sm:gap-4">
        {isAdmin && (
            <>
                <button
                    onClick={onMembersClick}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg shadow-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75"
                >
                    <Icon path={ICONS.USERS} className="w-5 h-5" />
                    <span className="hidden sm:inline">Members</span>
                </button>
                <button
                    onClick={onNewProjectClick}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75"
                >
                    <Icon path={ICONS.PLUS} className="w-5 h-5" />
                    <span className="hidden sm:inline">New Project</span>
                </button>
            </>
        )}
        {currentUser && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex items-center gap-3 p-1 rounded-full hover:bg-gray-700/50 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75"
            >
              <img src={currentUser.avatarUrl} alt={`${currentUser.firstName} ${currentUser.lastName}`} className="w-9 h-9 rounded-full border-2 border-gray-600" />
              <div className="hidden md:block">
                <p className="font-semibold text-white leading-tight text-left">{`${currentUser.firstName} ${currentUser.lastName}`}</p>
                <p className="text-xs text-gray-400 leading-tight text-left">{currentUser.role}</p>
              </div>
            </button>
            
            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 origin-top-right bg-gray-800 border border-gray-700 rounded-lg shadow-lg z-20 animate-fade-in-down">
                <div className="py-1">
                  <div className="px-3 py-2 border-b border-gray-700 md:hidden">
                    <p className="font-semibold text-white truncate">{`${currentUser.firstName} ${currentUser.lastName}`}</p>
                    <p className="text-sm text-gray-400 truncate">{currentUser.role}</p>
                  </div>
                  <button
                    onClick={handleProfileClick}
                    className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700/50 hover:text-white transition-colors"
                  >
                    <Icon path={ICONS.USER} className="w-5 h-5" />
                    <span>My Profile</span>
                  </button>
                  <button
                    onClick={handleLogoutClick}
                    className="w-full text-left flex items-center gap-3 px-3 py-2 text-sm text-gray-300 hover:bg-gray-700/50 hover:text-white transition-colors"
                  >
                    <Icon path={ICONS.LOGOUT} className="w-5 h-5" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
