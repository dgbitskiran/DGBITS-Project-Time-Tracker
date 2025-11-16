import React from 'react';
import Icon from './Icon';
import { ICONS } from '../constants';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmButtonText?: string;
  confirmButtonVariant?: 'danger' | 'primary';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmButtonText = 'Delete',
  confirmButtonVariant = 'danger',
}) => {
  if (!isOpen) return null;

  const variantClasses = {
    danger: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
    primary: 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500',
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-[80]" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg p-8 w-full max-w-md shadow-xl border border-gray-700" onClick={e => e.stopPropagation()}>
        <div className="flex items-start">
            <div className={`mr-4 flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full ${variantClasses[confirmButtonVariant]} sm:h-10 sm:w-10`}>
                 <Icon path={ICONS.TRASH} className="h-6 w-6 text-white" />
            </div>
            <div className="flex-grow">
                <h2 className="text-xl font-bold mb-2 text-white">{title}</h2>
                <p className="text-gray-400">{message}</p>
            </div>
        </div>
        <div className="flex justify-end gap-4 pt-6 mt-6 border-t border-gray-700">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-md text-white font-semibold">Cancel</button>
          <button 
            type="button" 
            onClick={onConfirm} 
            className={`px-4 py-2 rounded-md text-white font-semibold focus:outline-none focus:ring-2 focus:ring-opacity-75 ${variantClasses[confirmButtonVariant]}`}
          >
            {confirmButtonText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
