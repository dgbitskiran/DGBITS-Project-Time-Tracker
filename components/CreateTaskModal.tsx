

import React, { useState, useEffect } from 'react';
import { Member, Task, TaskPriority } from '../types';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (title: string, description: string, assignedTo: string | null, priority: TaskPriority, dueDate: string, estimatedTime: number, labels: string[], attachments: string[]) => void;
  members: Member[];
  parentTaskName?: string;
  taskToEdit?: Task | null;
}

const CreateTaskModal: React.FC<CreateTaskModalProps> = ({ isOpen, onClose, onSubmit, members, parentTaskName, taskToEdit }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedTo, setAssignedTo] = useState<string | null>(null);
  const [priority, setPriority] = useState<TaskPriority>(TaskPriority.Medium);
  const [dueDate, setDueDate] = useState('');
  const [estimatedTime, setEstimatedTime] = useState('');
  const [labels, setLabels] = useState('');
  const [attachments, setAttachments] = useState('');
  
  const isEditing = !!taskToEdit;

  useEffect(() => {
    if (isOpen) {
        if (isEditing) {
            setTitle(taskToEdit.title);
            setDescription(taskToEdit.description);
            setAssignedTo(taskToEdit.assignedTo);
            setPriority(taskToEdit.priority);
            setDueDate(taskToEdit.dueDate || '');
            setEstimatedTime(taskToEdit.estimatedTime ? (taskToEdit.estimatedTime / 60).toString() : '');
            setLabels(taskToEdit.labels?.join(', ') || '');
            setAttachments(taskToEdit.attachments?.join(', ') || '');
        } else {
            // Reset form for new task
            setTitle('');
            setDescription('');
            setAssignedTo(null);
            setPriority(TaskPriority.Medium);
            setDueDate('');
            setEstimatedTime('');
            setLabels('');
            setAttachments('');
        }
    }
  }, [isOpen, taskToEdit, isEditing]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      const labelsArray = labels.split(',').map(l => l.trim()).filter(Boolean);
      const attachmentsArray = attachments.split(',').map(a => a.trim()).filter(Boolean);
      onSubmit(title, description, assignedTo, priority, dueDate, Number(estimatedTime), labelsArray, attachmentsArray);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50" onClick={onClose}>
      <div className="bg-gray-800 rounded-lg p-8 w-full max-w-lg shadow-xl border border-gray-700" onClick={e => e.stopPropagation()}>
        <h2 className="text-2xl font-bold mb-1 text-white">{isEditing ? 'Edit Task' : (parentTaskName ? 'Create New Subtask' : 'Create New Task')}</h2>
        {parentTaskName && <p className="text-sm text-gray-400 mb-6">For task: "{parentTaskName}"</p>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="taskTitle" className="block text-sm font-medium text-gray-300 mb-1">{parentTaskName ? 'Subtask Title' : 'Task Title'}</label>
            <input
              id="taskTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              required
            />
          </div>
          <div>
            <label htmlFor="taskDescription" className="block text-sm font-medium text-gray-300 mb-1">Description</label>
            <textarea
              id="taskDescription"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="assignedTo" className="block text-sm font-medium text-gray-300 mb-1">Assign To</label>
              <select
                  id="assignedTo"
                  value={assignedTo ?? ''}
                  onChange={e => setAssignedTo(e.target.value || null)}
                   className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              >
                  <option value="">Unassigned</option>
                  {members.map(member => (
                      <option key={member.id} value={member.id}>{`${member.firstName} ${member.lastName}`}</option>
                  ))}
              </select>
            </div>
            <div>
              <label htmlFor="taskPriority" className="block text-sm font-medium text-gray-300 mb-1">Priority</label>
              <select
                  id="taskPriority"
                  value={priority}
                  onChange={e => setPriority(e.target.value as TaskPriority)}
                  className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              >
                  {Object.values(TaskPriority).map(p => (
                      <option key={p} value={p}>{p}</option>
                  ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
                <label htmlFor="dueDate" className="block text-sm font-medium text-gray-300 mb-1">Due Date (Optional)</label>
                <input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
            </div>
            <div>
                <label htmlFor="estimatedTime" className="block text-sm font-medium text-gray-300 mb-1">Est. Time (hours)</label>
                <input
                id="estimatedTime"
                type="number"
                value={estimatedTime}
                onChange={(e) => setEstimatedTime(e.target.value)}
                min="0"
                step="0.25"
                placeholder="e.g. 4.5"
                className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                />
            </div>
          </div>
          <div>
            <label htmlFor="taskLabels" className="block text-sm font-medium text-gray-300 mb-1">Labels (comma-separated)</label>
            <input
              id="taskLabels"
              type="text"
              value={labels}
              onChange={(e) => setLabels(e.target.value)}
              className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="e.g. bug, feature, ui"
            />
          </div>
          <div>
            <label htmlFor="taskAttachments" className="block text-sm font-medium text-gray-300 mb-1">Attachments (URLs, comma-separated)</label>
            <input
              id="taskAttachments"
              type="text"
              value={attachments}
              onChange={(e) => setAttachments(e.target.value)}
              className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              placeholder="e.g. https://figma.com/..., https://docs.google.com/..."
            />
          </div>
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-600 hover:bg-gray-500 rounded-md text-white font-semibold">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-semibold">{isEditing ? 'Save Changes' : (parentTaskName ? 'Create Subtask' : 'Create Task')}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;