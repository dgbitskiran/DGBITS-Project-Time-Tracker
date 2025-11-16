import React, { useState } from 'react';
import Icon from './Icon';
import { ICONS } from '../constants';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, description: string) => void;
  onSuggestDescription: (title: string) => Promise<string>;
  isSuggestionLoading: boolean;
}

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({ isOpen, onClose, onSubmit, onSuggestDescription, isSuggestionLoading }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSubmit(name, description);
      setName('');
      setDescription('');
    }
  };
  
  const handleSuggestClick = async () => {
    if (!name.trim() || isSuggestionLoading) return;
    const suggestedDescription = await onSuggestDescription(name);
    setDescription(suggestedDescription);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg p-8 w-full max-w-md shadow-xl border border-gray-700" onClick={e => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-6 text-white">Create New Project</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="projectName" className="block text-sm font-medium text-gray-300 mb-1">Project Name</label>
            <input
              id="projectName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              required
            />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
                <label htmlFor="projectDescription" className="block text-sm font-medium text-gray-300">Description</label>
                <button
                    type="button"
                    onClick={handleSuggestClick}
                    disabled={!name.trim() || isSuggestionLoading}
                    className="flex items-center gap-1.5 px-2 py-1 text-xs bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-md transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-600 disabled:cursor-not-allowed"
                >
                    {isSuggestionLoading ? (
                        <>
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                            <span>Suggesting...</span>
                        </>
                    ) : (
                        <>
                            <Icon path={ICONS.SPARKLES} className="w-3 h-3" />
                            <span>Suggest</span>
                        </>
                    )}
                </button>
            </div>
            <textarea
              id="projectDescription"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="Enter a description or use the 'Suggest' button above."
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-md text-white font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-semibold">Create Project</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;