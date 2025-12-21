import React, { useState, useEffect } from 'react';
import { SideBar } from './SideBar';
import { ModelExplorer } from './components/ModelExplorer';
import { ChatWorkspace } from './components/ChatWorkspace';
import { ControlPanel } from './components/ControlPanel';
import { LoginScreen } from './components/LoginScreen';
import { GroupForm } from './components/GroupForm';
import { ActivityLog } from './components/ActivityLog';
import { AgentConfigModal } from './components/AgentConfigModal';
import { GroupProfilePanel } from './components/GroupProfilePanel';
import { ConfirmationModal } from './components/ConfirmationModal';
import { useScatter } from './hooks/useScatter';
import { Theme, AIModelProfile, Agent, Group } from './types';
import { MODEL_LIBRARY, DEFAULT_CONFIG } from './constants';

const App: React.FC = () => {
  const {
    currentUser, login, logout,
    activeChatId, setActiveChatId,
    chatHistory, handleSendMessage,
    theme, toggleTheme,
    employees, hireAgent, deleteEmployee, updateEmployee,
    groups, createGroup, deleteGroup,
    usageStats, isProcessing, typingAgent
  } = useScatter();

  const [activeView, setActiveView] = useState<'chat' | 'models' | 'welcome' | 'activity'>('welcome');
  const [showSidePanel, setShowSidePanel] = useState(true);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  const [showAgentConfigModal, setShowAgentConfigModal] = useState(false);
  const [selectedProfileForNewAgent, setSelectedProfileForNewAgent] = useState<AIModelProfile | undefined>(undefined);
  
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteType, setDeleteType] = useState<'agent' | 'group' | null>(null);

  const currentAgent = employees.find(e => e.id === activeChatId);
  const currentGroup = groups.find(g => g.id === activeChatId);
  const messages = activeChatId ? chatHistory[activeChatId] || [] : [];

  useEffect(() => {
    if (activeChatId && activeChatId !== 'welcome') {
      setActiveView('chat');
    }
  }, [activeChatId]);

  if (!currentUser) return <LoginScreen onLogin={login} />;

  const themeClasses = theme === 'dark' 
    ? "bg-black text-white selection:bg-white/20" 
    : "bg-[#EDE8D0] text-black selection:bg-black/10";

  const handleHireAgent = (data: { name: string, model: string, provider: string, systemInstruction: string }) => {
    const newAgent = hireAgent({
      name: data.name,
      role: 'Agent',
      icon: '',
      model: data.model,
      provider: data.provider as any,
      config: { 
        ...DEFAULT_CONFIG, 
        systemInstruction: data.systemInstruction 
      }
    });
    if (newAgent) {
      setActiveChatId(newAgent.id);
      setActiveView('chat');
    }
    setShowAgentConfigModal(false);
    setSelectedProfileForNewAgent(undefined);
  };

  const confirmDelete = () => {
    if (!deletingId || !deleteType) return;
    if (deleteType === 'agent') {
      deleteEmployee(deletingId);
    } else {
      deleteGroup(deletingId);
    }
    setDeletingId(null);
    setDeleteType(null);
  };

  return (
    <div className={`flex h-screen overflow-hidden font-sans transition-colors duration-300 ${themeClasses}`}>
      <SideBar 
        isOpen={true}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        onAddAgent={() => {
            setSelectedProfileForNewAgent(undefined);
            setShowAgentConfigModal(true);
        }}
        onAddProject={() => setShowGroupModal(true)}
        onOpenResumeStack={() => setActiveView('models')}
        activeChatId={activeChatId}
        onSelectChat={setActiveChatId}
        onGoHome={() => setActiveView('welcome')}
        employees={employees}
        groups={groups}
        onDeleteGroup={(id) => { setDeletingId(id); setDeleteType('group'); }}
        onDeleteEmployee={(id) => { setDeletingId(id); setDeleteType('agent'); }}
        userProfile={currentUser}
        onOpenUserProfile={() => {}}
        onOpenActivity={() => setActiveView('activity')}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={logout}
      />

      <main className={`flex-1 flex flex-col relative min-w-0 transition-all duration-300 ${isSidebarCollapsed ? 'ml-20' : 'ml-72'}`}>
        {activeView === 'welcome' && (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <h1 className="text-4xl font-black mb-12 tracking-tighter uppercase">Spectral Workbench</h1>
            <div className="flex gap-4">
                <button 
                  onClick={() => setActiveView('models')}
                  className={`px-10 py-4 rounded-xl font-black uppercase tracking-widest transition shadow-2xl border-0 ${
                    theme === 'dark' ? 'bg-white text-black hover:bg-slate-200' : 'bg-black text-white hover:bg-slate-900'
                  }`}
                >
                  Explore Spectrum
                </button>
            </div>
          </div>
        )}

        {activeView === 'models' && (
          <div className={`flex-1 flex flex-col m-4 rounded-2xl overflow-hidden border ${theme === 'dark' ? 'bg-black border-white/10' : 'bg-white border-black/5 shadow-sm'}`}>
            <ModelExplorer 
              models={MODEL_LIBRARY} 
              onSelectModel={(m) => {
                setSelectedProfileForNewAgent(m);
                setShowAgentConfigModal(true);
              }}
              theme={theme}
            />
          </div>
        )}

        {activeView === 'activity' && (
          <ActivityLog stats={usageStats} theme={theme} />
        )}

        {activeView === 'chat' && (currentAgent || currentGroup) && (
          <ChatWorkspace 
            agent={currentAgent || ({
              id: currentGroup!.id,
              name: currentGroup!.name,
              icon: '',
              model: 'Multi-Agent Group',
              config: DEFAULT_CONFIG
            } as any)}
            groupAgents={currentGroup?.agents || []}
            messages={messages}
            onSendMessage={handleSendMessage}
            onToggleSettings={() => setShowSidePanel(!showSidePanel)}
            theme={theme}
            isProcessing={isProcessing}
            typingAgent={typingAgent}
          />
        )}
      </main>

      {activeView === 'chat' && showSidePanel && (
        <>
          {currentAgent && (
            <ControlPanel 
              agent={currentAgent}
              onUpdateAgent={updateEmployee}
              onClose={() => setShowSidePanel(false)}
              theme={theme}
            />
          )}
          {currentGroup && (
            <GroupProfilePanel 
              group={currentGroup}
              onClose={() => setShowSidePanel(false)}
              onSave={() => {}}
              onEditAgent={(agent) => {}}
              theme={theme}
            />
          )}
        </>
      )}

      {showAgentConfigModal && (
        <AgentConfigModal 
            initialProfile={selectedProfileForNewAgent}
            onClose={() => setShowAgentConfigModal(false)}
            onHire={handleHireAgent}
            theme={theme}
        />
      )}

      {showGroupModal && (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className={`w-full max-w-md rounded-2xl shadow-2xl p-8 border ${
            theme === 'dark' ? 'bg-black border-white/10' : 'bg-white border-black/5'
          }`}>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-black uppercase tracking-tighter">Create Group</h2>
              <button onClick={() => setShowGroupModal(false)} className="opacity-30 hover:opacity-100 transition">✕</button>
            </div>
            <GroupForm 
              theme={theme}
              onSubmit={(data) => {
                createGroup(data);
                setShowGroupModal(false);
              }} 
            />
          </div>
        </div>
      )}

      <ConfirmationModal 
        isOpen={!!deletingId}
        onClose={() => { setDeletingId(null); setDeleteType(null); }}
        onConfirm={confirmDelete}
        title={`Delete ${deleteType === 'agent' ? 'Agent' : 'Group'}`}
        message={`Are you sure you want to permanently delete this ${deleteType}? This action cannot be undone.`}
        confirmText="Confirm Delete"
        theme={theme}
      />
    </div>
  );
};

export default App;