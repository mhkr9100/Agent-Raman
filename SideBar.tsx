import React, { useState, useRef, useEffect } from 'react';
import { Agent, Group, UserProfile, Theme } from './types';
import { ScatterIcon } from './components/icons/ScatterIcon';
import { PlusIcon } from './components/icons/PlusIcon';
import { UsersPlusIcon } from './components/icons/UsersPlusIcon';
import { GridIcon } from './components/icons/GridIcon';

interface SideBarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onAddAgent: () => void;
  onAddProject: () => void;
  onOpenResumeStack: () => void;
  employees: Agent[];
  groups: Group[];
  activeChatId: string;
  onSelectChat: (id: string) => void;
  onGoHome: () => void;
  onDeleteGroup: (id: string) => void;
  onDeleteEmployee?: (id: string) => void;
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
    isActive: boolean;
    onClick: (id: string) => void;
    onDelete?: (id: string) => void;
    theme: Theme;
    isCollapsed: boolean;
}> = ({ id, name, isActive, onClick, onDelete, theme, isCollapsed }) => {
    let activeClass = isActive 
        ? (theme === 'dark' ? "text-white font-black bg-white/10 border-white/10 border" : "text-black font-black bg-white border border-black/5 shadow-sm")
        : (theme === 'dark' ? "text-white/40 hover:text-white" : "text-black/40 hover:text-black hover:bg-white/30");

    return (
        <div className={`group flex items-center gap-3 w-full p-3 rounded-xl text-sm transition-all cursor-pointer ${activeClass}`}
             onClick={() => onClick(id)}
             title={isCollapsed ? name : ""}
        >
            {!isCollapsed && <span className="flex-1 truncate uppercase tracking-tight">{name}</span>}
            {isCollapsed && <span className="text-center w-full">•</span>}
            {!isCollapsed && onDelete && isActive && (
                <button 
                  onClick={(e) => { e.stopPropagation(); onDelete(id); }} 
                  className="opacity-0 group-hover:opacity-100 p-1 text-black/50 hover:text-black text-xs hover:bg-black/5 rounded transition-all"
                >
                  ✕
                </button>
            )}
        </div>
    );
};

export const SideBar: React.FC<SideBarProps> = ({ 
  isOpen, isCollapsed, onToggleCollapse,
  onAddAgent, onAddProject, onOpenResumeStack,
  employees, groups, activeChatId, onSelectChat,
  onGoHome, onDeleteGroup, onDeleteEmployee,
  userProfile, theme, onToggleTheme, onLogout
}) => {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  const bgClass = theme === 'dark' ? 'bg-black' : 'bg-[#EDE8D0]';
  const borderClass = theme === 'dark' ? 'border-white/10' : 'border-black/5';
  
  const actionButtonClass = `flex items-center gap-3 w-full p-3 rounded-xl transition-all border border-transparent ${
    theme === 'dark' ? 'hover:bg-white/5 text-white/40 hover:text-white' : 'hover:bg-white/50 text-black/40 hover:text-black'
  } ${isCollapsed ? 'justify-center' : 'justify-start'}`;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
            setIsProfileMenuOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`fixed inset-y-0 left-0 z-30 ${isCollapsed ? 'w-20' : 'w-72'} border-r transition-all duration-300 flex flex-col ${bgClass} ${borderClass} shadow-xl md:shadow-none`}>
      <div className={`h-24 flex items-center ${isCollapsed ? 'justify-center' : 'px-8'} cursor-pointer hover:opacity-70 transition-opacity`} onClick={onGoHome}>
        <ScatterIcon size={isCollapsed ? 36 : 32} theme={theme} />
        {!isCollapsed && <h1 className={`font-black text-xl tracking-tighter ml-3 uppercase ${theme === 'dark' ? 'text-white' : 'text-black'}`}>Raman AI</h1>}
      </div>

      <div className="p-4 space-y-1 border-b border-inherit">
          <button onClick={onAddAgent} className={actionButtonClass} title="Add Agent">
             <PlusIcon className="w-5 h-5" />
             {!isCollapsed && <span className="text-xs font-black uppercase tracking-widest">Add Agent</span>}
          </button>
          
          <button onClick={onAddProject} className={actionButtonClass} title="Create Group">
             <UsersPlusIcon className="w-5 h-5" />
             {!isCollapsed && <span className="text-xs font-black uppercase tracking-widest">Create Group</span>}
          </button>

          <button onClick={onOpenResumeStack} className={actionButtonClass} title="Spectrum Library">
              <GridIcon className="w-5 h-5" />
              {!isCollapsed && <span className="text-xs font-black uppercase tracking-widest">Spectrum</span>}
          </button>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar py-6 px-4 space-y-8">
        {employees.length > 0 && (
            <div>
                {!isCollapsed && <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 px-2 opacity-30">Agents</h3>}
                <div className="space-y-1">
                    {employees.map(agent => (
                        <ChatListItem
                            key={agent.id} id={agent.id} name={agent.name}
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
                {!isCollapsed && <h3 className="text-[10px] font-black uppercase tracking-[0.2em] mb-4 px-2 opacity-30">Groups</h3>}
                <div className="space-y-1">
                    {groups.map(group => (
                        <ChatListItem
                            key={group.id} id={group.id} name={group.name}
                            isActive={activeChatId === group.id}
                            onClick={onSelectChat} onDelete={onDeleteGroup}
                            theme={theme} isCollapsed={isCollapsed}
                        />
                    ))}
                </div>
            </div>
        )}
      </div>

      <div className="mt-auto border-t border-inherit p-6 space-y-3">
          <div className="relative" ref={profileMenuRef}>
              {isProfileMenuOpen && !isCollapsed && (
                  <div className={`absolute bottom-full left-0 right-0 mb-3 rounded-2xl shadow-2xl overflow-hidden z-[60] border border-inherit ${theme === 'dark' ? 'bg-[#111]' : 'bg-white shadow-xl'}`}>
                      <button onClick={onToggleTheme} className={`w-full text-left px-5 py-4 text-xs font-black uppercase tracking-widest hover:bg-black/5 transition`}>{theme === 'dark' ? '☀️ Light' : '🌙 Dark'}</button>
                      <button onClick={onLogout} className="w-full text-left px-5 py-4 text-xs font-black uppercase tracking-widest opacity-40 hover:bg-black/10 transition-colors">🚪 Sign Out</button>
                  </div>
              )}
              <button onClick={() => !isCollapsed && setIsProfileMenuOpen(!isProfileMenuOpen)} className={`flex items-center gap-3 w-full p-3 rounded-xl cursor-pointer transition text-left group border-0 bg-transparent ${theme === 'dark' ? 'text-white/40 hover:text-white hover:bg-white/5' : 'text-black/40 hover:text-black hover:bg-white/50'}`} title={userProfile.name}>
                  {!isCollapsed && <span className="text-xs font-black uppercase tracking-widest truncate">👤 {userProfile.name}</span>}
                  {isCollapsed && <span className="text-center w-full">👤</span>}
              </button>
          </div>

          <button onClick={onToggleCollapse} className={`w-full p-2 text-center text-black/30 hover:text-black transition-colors text-[9px] uppercase font-black tracking-[0.3em]`}>
              {isCollapsed ? "»" : "« Collapse"}
          </button>
      </div>
    </div>
  );
};