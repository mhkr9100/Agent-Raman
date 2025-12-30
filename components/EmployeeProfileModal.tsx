
import React, { useState, useRef } from 'react';
import { Agent } from '../types';
import { XMarkIcon } from './icons/XMarkIcon';
import { ConfirmationModal } from './ConfirmationModal';
import { AI_RESUMES } from '../constants';

interface EmployeeProfileModalProps {
  employee: Agent;
  onClose: () => void;
  onSave: (employee: Agent) => void;
  onDelete: (employeeId: string) => void;
}

export const EmployeeProfileModal: React.FC<EmployeeProfileModalProps> = ({ employee, onClose, onSave, onDelete }) => {
    const [name, setName] = useState(employee.name || '');
    const [role, setRole] = useState(employee.role || '');
    const [jobDescription, setJobDescription] = useState(employee.jobDescription || '');
    
    // We maintain state but do not render image upload UI anymore
    const [profileImage, setProfileImage] = useState(employee.profileImage);
    const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Get Brain Name from AI_RESUMES based on provider/model
    const brainProfile = AI_RESUMES.find(p => p.modelId === employee.model || p.provider === employee.provider) || AI_RESUMES[0];
    const brainName = brainProfile ? brainProfile.name : employee.model;

    const handleSave = () => {
        const finalName = name.trim() || brainName;

        if (jobDescription.trim() && role.trim()) {
            onSave({ 
                ...employee, 
                name: finalName,
                role, 
                jobDescription, 
                icon: employee.icon, 
                profileImage
            });
        }
    };
    
    const handleDeleteConfirmed = () => {
        onDelete(employee.id as string);
    };

    const isFormValid = role.trim() && jobDescription.trim();

    return (
        <>
            <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4">
                <div className="bg-black rounded-2xl shadow-2xl w-full max-w-md border border-white/20">
                    <div className="flex items-center justify-between p-4 border-b border-white/10">
                        <h2 className="text-xl font-bold text-white">Employee Profile</h2>
                        <button onClick={onClose} className="p-1 rounded-full hover:bg-white/10 text-slate-400 hover:text-white">
                            <XMarkIcon />
                        </button>
                    </div>
                    <div className="p-6 space-y-5 max-h-[80vh] overflow-y-auto custom-scrollbar">
                        <div className="flex items-center space-x-4">
                            {/* REMOVED ICON/IMAGE CONTAINER */}
                            
                            <div className="flex-grow space-y-2">
                                <div>
                                    <label className="block text-xs font-medium text-slate-400 mb-1">Brain</label>
                                    <div className="text-sm text-blue-300 bg-[#0a0a0a] border border-white/10 px-2 py-1 rounded inline-flex items-center gap-2">
                                        {brainName}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Name</label>
                            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-[#111] rounded-lg border border-white/20 p-3 text-white focus:border-blue-500 outline-none" placeholder={brainName}/>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-300 mb-1">Role</label>
                            <input type="text" value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-[#111] rounded-lg border border-white/20 p-3 text-white focus:border-blue-500 outline-none"/>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label className="block text-sm font-medium text-slate-300">Job Description</label>
                                <span className="text-xs text-slate-500 italic">User Refined</span>
                            </div>
                            <textarea value={jobDescription} onChange={(e) => setJobDescription(e.target.value)} rows={6} className="w-full bg-[#111] rounded-lg border border-white/20 p-3 text-white focus:border-blue-500 outline-none resize-none font-mono text-xs leading-relaxed"/>
                        </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-[#050505] border-t border-white/10 rounded-b-2xl">
                        <button onClick={() => setIsConfirmingDelete(true)} disabled={!employee.isDeletable} className="bg-red-900/30 hover:bg-red-900/50 text-red-400 border border-red-900/50 font-bold py-2 px-4 rounded-lg transition disabled:opacity-0">
                            Delete
                        </button>
                        <div className="space-x-2">
                            <button onClick={onClose} className="bg-black hover:bg-white/10 text-white font-bold py-2 px-4 rounded-lg transition border border-white/10">Cancel</button>
                            <button onClick={handleSave} disabled={!isFormValid} className="bg-[#001f3f] hover:bg-blue-900 text-white font-bold py-2 px-4 rounded-lg transition disabled:opacity-50 border border-white/10 shadow-lg">Save Changes</button>
                        </div>
                    </div>
                </div>
            </div>
            {isConfirmingDelete && (
                <ConfirmationModal 
                    isOpen={isConfirmingDelete}
                    onClose={() => setIsConfirmingDelete(false)}
                    onConfirm={handleDeleteConfirmed}
                    title="Confirm Deletion"
                    message={`Are you sure you want to delete ${employee.name}? This action cannot be undone.`}
                />
            )}
        </>
    );
};
