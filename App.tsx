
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
import { WelcomeScreen } from './components/WelcomeScreen';
import { useScatter } from './hooks/useScatter';
import { AIModelProfile } from './types';
import { MODEL_LIBRARY, DEFAULT_CONFIG } from './constants';
import { configureAmplify } from './auth/cognitoConfig';
import { getCurrentUser, signInWithRedirect, signOut, fetchAuthSession } from 'aws-amplify/auth';

// Initialize Amplify Auth
configureAmplify();

const App: React.FC = () => {
  const {
    currentUser, login, signUp, logout,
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
  const [sessionToast, setSessionToast] = useState<string | null>(null);

  // Cognito Auth State
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const user = await getCurrentUser();
        const session = await fetchAuthSession();
        const email = session.tokens?.idToken?.payload.email as string;
        setAuthEmail(email || user.username);
      } catch (err) {
        console.log('User is not authenticated via Cognito');
        setAuthEmail(null);
      } finally {
        setIsAuthLoading(false);
      }
    };
    checkAuth();
  }, []);

  const handleSignIn = () => signInWithRedirect();
  const handleSignOut = () => signOut();

  const currentAgent = employees.find(e => e.id === activeChatId);
  const currentGroup = groups.find(g => g.id === activeChatId);
  const messages = activeChatId ? chatHistory[activeChatId] || [] : [];

  useEffect(() => {
    if (activeChatId && activeChatId !== 'welcome') {
      setActiveView('chat');
    }
  }, [activeChatId]);

  const themeClasses = theme === 'dark' 
    ? "bg-black text-white selection:bg-white/20" 
    : "bg-[#EDE8D0] text-black selection:bg-black/10";

  const handleHireAgent = (data: { name: string, model: string, provider: string, systemInstruction: string }) => {
    if (!authEmail) {
      setSessionToast('Identity required. Please connect your cloud account to hire agents.');
      setTimeout(() => setSessionToast(null), 4000);
      return;
    }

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

  // Determine if we show the login screen or the app
  // User requested "non-blocking", so we show the app but restricted if not logged in
  const isUserAuthenticated = !!authEmail || !!currentUser;

  return (
    <div className={`flex h-screen overflow-hidden font-sans transition-colors duration-300 ${themeClasses}`}>
      {/* Success/Error Toast */}
      {sessionToast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[200] animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="bg-black text-white px-6 py-3 rounded-full shadow-2xl border border-white/20 text-xs font-black uppercase tracking-widest flex items-center gap-3">
                <span className={sessionToast.includes('Error') || sessionToast.includes('required') ? "text-red-400" : "text-green-400"}>●</span>
                {sessionToast}
                <button onClick={() => setSessionToast(null)} className="ml-2 opacity-50 hover:opacity-100">✕</button>
            </div>
        </div>
      )}

      {/* Auth Status Bar */}
      <div className="fixed top-4 right-4 z-[150] flex items-center gap-3">
        {isAuthLoading ? (
          <div className="text-[10px] font-bold uppercase opacity-30 px-4 py-2">Authenticating...</div>
        ) : authEmail ? (
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 shadow-lg group">
            <span className="text-[10px] font-black uppercase tracking-widest opacity-60 group-hover:opacity-100 transition-opacity">{authEmail}</span>
            <button 
              onClick={handleSignOut}
              className="text-[10px] font-black uppercase tracking-widest text-red-400/70 hover:text-red-400 transition-colors border-l border-white/10 pl-3"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button 
            onClick={handleSignIn}
            className="bg-black text-white px-5 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/20 hover:bg-white hover:text-black transition-all shadow-xl active:scale-95"
          >
            Connect Cloud Identity
          </button>
        )}
      </div>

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
        userProfile={currentUser || { name: authEmail || 'Guest', id: 'guest', email: authEmail || '' }}
        onOpenUserProfile={() => {}}
        onOpenActivity={() => setActiveView('activity')}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={async () => {
            if (authEmail) {
               handleSignOut();
            } else {
               await logout();
               setSessionToast('Local session terminated.');
            }
        }}
      />

      <main className={`flex-1 flex flex-col relative min-w-0 transition-all duration-300 ${isSidebarCollapsed ? 'ml-20' : 'ml-72'}`}>
        {activeView === 'welcome' && (
          <WelcomeScreen />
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

        {activeView === 'chat' && !isUserAuthenticated && messages.length > 0 && (
          <div className="absolute bottom-32 left-1/2 -translate-x-1/2 w-full max-w-md px-6 z-10">
            <div className="bg-orange-500/10 border border-orange-500/20 backdrop-blur-md p-4 rounded-2xl text-center shadow-2xl">
              <p className="text-[10px] font-black uppercase tracking-widest text-orange-600 mb-2">Refraction limited</p>
              <p className="text-xs font-medium opacity-70 mb-4">Please connect your identity to access full spectral capabilities.</p>
              <button onClick={handleSignIn} className="bg-black text-white px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">Connect Now</button>
            </div>
          </div>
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
              <h2 className="text-xl font-black uppercase tracking-tighter text-black">Create Group</h2>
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
