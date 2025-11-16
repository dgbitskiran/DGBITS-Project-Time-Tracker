import React, { useState, useEffect } from 'react';

interface SuggestTasksModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (prompt: string) => void;
  defaultPrompt: string;
}

const SuggestTasksModal: React.FC<SuggestTasksModalProps> = ({ isOpen, onClose, onSubmit, defaultPrompt }) => {
  const [prompt, setPrompt] = useState(defaultPrompt);

  useEffect(() => {
    if (isOpen) {
      setPrompt(defaultPrompt);
    }
  }, [isOpen, defaultPrompt]);


  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onSubmit(prompt);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-[70]" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg p-8 w-full max-w-lg shadow-xl border border-gray-700" onClick={e => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-4 text-white">Customize AI Task Suggestions</h2>
        <p className="text-gray-400 mb-6">Provide additional context or specific requirements to guide the AI. For example, "Focus on the backend API first" or "Generate tasks for a marketing launch."</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="aiPrompt" className="block text-sm font-medium text-gray-300 mb-1">Your Instructions</label>
            <textarea
              id="aiPrompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={5}
              className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-md text-white font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-md text-white font-semibold">Suggest Tasks</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SuggestTasksModal;