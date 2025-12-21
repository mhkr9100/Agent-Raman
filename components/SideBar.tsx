
import React, { useState, useRef, useEffect } from 'react';
import { PlusIcon } from './icons/PlusIcon';
import { ScatterIcon } from './icons/ScatterIcon';
import { SpectrumIcon } from './icons/SpectrumIcon';
import { Agent, Group, UserProfile, Theme } from '../types';
import { EllipsisVerticalIcon } from './icons/EllipsisVerticalIcon';

interface SideBarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onAddEmployee: () => void;
  onAddProject: () => void;
  onOpenResumeStack: () => void;
  employees: Agent[];
  groups: Group[];
  activeChatId: string;
  onSelectChat: (id: string) => void;
  onGoHome: () => void;
  onDeleteGroup: (id: string) => void;
  onDeleteEmployee?: (id: string) => void;
  onRenameEmployee?: (id: string, newName: string) => void;
  onRenameGroup?: (id: string, newName: string) => void;
  userProfile: UserProfile;
  onOpenUserProfile: () => void;
  onOpenActivity: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  onLogout: () => void;
}

const ChatListItem: React.FC<{
    id: string;
    name: string;
    icon?: React.ReactNode; 
    isActive: boolean;
    onClick: (id: string) => void;
    onDelete?: (id: string) => void;
    theme: Theme;
    isCollapsed: boolean;
}> = ({ id, name, icon, isActive, onClick, onDelete, theme, isCollapsed }) => {
    let activeClass = isActive 
        ? (theme === 'dark' ? "bg-white/10 text-white" : "bg-white text-slate-900 shadow-sm")
        : (theme === 'dark' ? "text-slate-400 hover:text-white hover:bg-white/5" : "text-slate-600 hover:text-slate-900 hover:bg-white/40");

    return (
        <div className={`group flex items-center gap-3 w-full p-3 rounded-lg text-sm transition-all cursor-pointer ${activeClass}`}
             onClick={() => onClick(id)}
             title={isCollapsed ? name : ""}
        >
            <div className="flex-shrink-0">{icon || <span className="text-lg">🤖</span>}</div>
            {!isCollapsed && <span className="flex-1 truncate font-semibold">{name}</span>}
            {!isCollapsed && onDelete && isActive && (
                <button onClick={(e) => { e.stopPropagation(); onDelete(id); }} className="opacity-0 group-hover:opacity-100 p-1 text-red-500">✕</button>
            )}
        </div>
    );
};

export const SideBar: React.FC<SideBarProps> = ({ 
  isOpen, isCollapsed, onToggleCollapse,
  onAddEmployee, onAddProject, onOpenResumeStack,
  employees, groups, activeChatId, onSelectChat,
  onGoHome, onDeleteGroup, onDeleteEmployee,
  userProfile, onOpenUserProfile, onOpenActivity,
  theme, onToggleTheme, onLogout
}) => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const bgClass = theme === 'dark' ? 'bg-[#0a0a0a]' : 'bg-[#EDE8D0]';
  const borderClass = theme === 'dark' ? 'border-white/5' : 'border-black/5';
  
  const actionButtonClass = `flex items-center gap-3 w-full p-3 rounded-lg cursor-pointer transition text-left group border-0 ${
    theme === 'dark' ? 'bg-white/5 hover:bg-white/10 text-white' : 'bg-white/20 hover:bg-white/60 text-slate-800'
  }`;
  
  const actionIconClass = `w-8 h-8 rounded-full flex items-center justify-center overflow-hidden transition ${
    theme === 'dark' ? 'bg-blue-900/40 text-blue-300' : 'bg-orange-100 text-orange-800'
  }`;

  return (
    <div className={`fixed inset-y-0 left-0 z-30 ${isCollapsed ? 'w-20' : 'w-72'} border-r transition-all duration-300 flex flex-col ${bgClass} ${borderClass}`}>
      <div className={`h-20 flex items-center ${isCollapsed ? 'justify-center' : 'px-6'} cursor-pointer hover:bg-white/10 transition border-b ${borderClass}`} onClick={onGoHome}>
        <ScatterIcon size={isCollapsed ? 32 : 28} />
        {!isCollapsed && <h1 className={`font-bold text-xl tracking-tight ml-3 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Raman AI</h1>}
      </div>

      <div className="p-4 space-y-3 border-b border-inherit">
          <button onClick={onAddEmployee} className={actionButtonClass} title="Add Agent">
              <div className={actionIconClass}><PlusIcon /></div>
              {!isCollapsed && <span className="font-bold text-sm">Add Agent</span>}
          </button>
          
          <button onClick={onAddProject} className={actionButtonClass} title="Create Group">
             <div className={actionIconClass}><span className="text-lg leading-none">⬡</span></div>
             {!isCollapsed && <span className="font-bold text-sm">Create Group</span>}
          </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar py-4 px-3 space-y-6">
        {employees.length > 0 && (
            <div>
                {!isCollapsed && <h3 className="text-[10px] font-bold uppercase tracking-widest mb-2 px-2 opacity-50">Agents</h3>}
                <div className="space-y-1">
                    {employees.map(agent => (
                        <ChatListItem
                            key={agent.id} id={agent.id} name={agent.name}
                            icon={<span className="text-lg">{agent.icon}</span>}
                            isActive={activeChatId === agent.id}
                            onClick={onSelectChat} onDelete={onDeleteEmployee}
                            theme={theme} isCollapsed={isCollapsed}
                        />
                    ))}
                </div>
            </div>
        )}

        {groups.length > 0 && (
            <div>
                {!isCollapsed && <h3 className="text-[10px] font-bold uppercase tracking-widest mb-2 px-2 opacity-50">Groups</h3>}
                <div className="space-y-1">
                    {groups.map(group => (
                        <ChatListItem
                            key={group.id} id={group.id} name={group.name}
                            icon={<span className="text-lg">👥</span>}
                            isActive={activeChatId === group.id}
                            onClick={onSelectChat} onDelete={onDeleteGroup}
                            theme={theme} isCollapsed={isCollapsed}
                        />
                    ))}
                </div>
            </div>
        )}
      </div>

      {/* Spectrum & Profile Section */}
      <div className="mt-auto border-t border-inherit p-4 space-y-2">
          <button onClick={onOpenResumeStack} className={actionButtonClass} title="Spectrum Library">
              <div className={actionIconClass}><SpectrumIcon size={18} /></div>
              {!isCollapsed && <span className="font-bold text-sm">Spectrum</span>}
          </button>

          <div className="relative" ref={profileMenuRef}>
              {isProfileMenuOpen && (
                  <div className={`absolute bottom-full left-0 right-0 mb-2 rounded-xl shadow-2xl overflow-hidden z-[60] border-0 ${theme === 'dark' ? 'bg-[#111]' : 'bg-white shadow-xl'}`}>
                      <button onClick={onOpenActivity} className={`w-full text-left px-4 py-3 text-sm font-bold hover:bg-white/10`}>📊 Activity</button>
                      <button onClick={onToggleTheme} className={`w-full text-left px-4 py-3 text-sm font-bold hover:bg-white/10`}>{theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}</button>
                      <button onClick={onLogout} className="w-full text-left px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-500/10">🚪 Sign Out</button>
                  </div>
              )}
              <button onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)} className={actionButtonClass} title={userProfile.name}>
                  <div className={actionIconClass}>
                      {userProfile.avatar ? <img src={userProfile.avatar} alt="" className="w-full h-full object-cover" /> : <span>👤</span>}
                  </div>
                  {!isCollapsed && <span className="font-bold text-sm truncate">{userProfile.name}</span>}
              </button>
          </div>

          <button onClick={onToggleCollapse} className={`w-full p-2 text-center text-slate-500 hover:text-white transition`}>
              {isCollapsed ? "»" : "« Collapse Sidebar"}
          </button>
      </div>
    </div>
  );
};
