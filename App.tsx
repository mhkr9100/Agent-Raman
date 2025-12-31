import React, { useState, useEffect } from 'react';
import { NavigationRail } from './components/NavigationRail';
import { ChatList } from './components/ChatList';
import { ChatWindow } from './components/ChatWindow';
import { ModelExplorer } from './components/ModelExplorer';
import { AgentProfile } from './components/AgentProfile';
import { GroupForm } from './components/GroupForm';
import { AgentConfigModal } from './components/AgentConfigModal';
import { GroupProfilePanel } from './components/GroupProfilePanel';
import { ConfirmationModal } from './components/ConfirmationModal';
import { LoginPage } from './components/LoginPage';
import { useScatter } from './hooks/useScatter';
import { AIModelProfile } from './types';
import { MODEL_LIBRARY, DEFAULT_CONFIG } from './constants';
import { configureAmplify } from './auth/cognitoConfig';

// Initialize Amplify Auth
configureAmplify();

type NavTab = 'chats' | 'status' | 'channels' | 'communities' | 'settings';

const App: React.FC = () => {
  const {
    currentUser, login, signUp, confirmSignUpCode, resendConfirmationCode, logout,
    forgotPassword, confirmForgotPassword, isAuthLoading,
    activeChatId, setActiveChatId,
    chatHistory, handleSendMessage,
    theme, toggleTheme,
    employees, hireAgent, deleteEmployee, updateEmployee,
    groups, createGroup, deleteGroup,
    usageStats, isProcessing, typingAgent
  } = useScatter();

  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [activeNav, setActiveNav] = useState<NavTab>('chats');
  const [mobileView, setMobileView] = useState<'list' | 'chat' | 'info'>('list');
  const [showInfoPanel, setShowInfoPanel] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [showModelsView, setShowModelsView] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const [showAgentConfigModal, setShowAgentConfigModal] = useState(false);
  const [selectedProfileForNewAgent, setSelectedProfileForNewAgent] = useState<AIModelProfile | undefined>(undefined);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteType, setDeleteType] = useState<'agent' | 'group' | null>(null);
  const [sessionToast, setSessionToast] = useState<string | null>(null);

  const currentAgent = employees.find(e => e.id === activeChatId);
  const currentGroup = groups.find(g => g.id === activeChatId);
  const messages = activeChatId ? chatHistory[activeChatId] || [] : [];

  // Calculate unread count (placeholder - needs actual implementation)
  const unreadCount = 0;

  // Switch to chat view when a chat is selected (mobile)
  useEffect(() => {
    if (activeChatId) {
      setMobileView('chat');
      setShowModelsView(false);
    }
  }, [activeChatId]);

  const handleHireAgent = (data: { name: string, model: string, provider: string, systemInstruction: string }) => {
    if (!currentUser) {
      setSessionToast('Please sign in to create AI agents.');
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
      setMobileView('chat');
    }
    setShowAgentConfigModal(false);
    setSelectedProfileForNewAgent(undefined);
  };

  const handleDeleteAgent = () => {
    if (currentAgent) {
      deleteEmployee(currentAgent.id);
      setShowInfoPanel(false);
      setActiveChatId('');
    }
  };

  const confirmDelete = () => {
    if (!deletingId || !deleteType) return;
    if (deleteType === 'agent') {
      deleteEmployee(deletingId);
    } else {
      deleteGroup(deletingId);
    }
    if (activeChatId === deletingId) {
      setActiveChatId('');
      setMobileView('list');
    }
    setDeletingId(null);
    setDeleteType(null);
  };

  // Auth wrapper functions
  const handleLogin = async (email: string, password: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setAuthError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignUp = async (email: string, password: string, name: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signUp(email, password, name);
    } catch (err: any) {
      setAuthError(err.message || 'Sign up failed. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleConfirmSignUp = async (email: string, code: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await confirmSignUpCode(email, code);
    } catch (err: any) {
      setAuthError(err.message || 'Verification failed. Please check the code.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleForgotPassword = async (email: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await forgotPassword(email);
    } catch (err: any) {
      setAuthError(err.message || 'Failed to send reset code.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleConfirmForgotPassword = async (email: string, code: string, newPassword: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await confirmForgotPassword(email, code, newPassword);
    } catch (err: any) {
      setAuthError(err.message || 'Password reset failed.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResendCode = async (email: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await resendConfirmationCode(email);
    } catch (err: any) {
      setAuthError(err.message || 'Failed to resend code.');
      throw err;
    } finally {
      setAuthLoading(false);
    }
  };

  const isUserAuthenticated = !!currentUser;

  // Show login page if not authenticated and not loading
  if (!isAuthLoading && !isUserAuthenticated) {
    return (
      <LoginPage
        onLogin={handleLogin}
        onSignUp={handleSignUp}
        onConfirmSignUp={handleConfirmSignUp}
        onResendCode={handleResendCode}
        onForgotPassword={handleForgotPassword}
        onConfirmForgotPassword={handleConfirmForgotPassword}
        isLoading={authLoading}
        error={authError}
      />
    );
  }

  // Loading state
  if (isAuthLoading) {
    return (
      <div className="h-screen bg-[#111B21] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#00A884] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#8696A0]">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#111B21] flex overflow-hidden">
      {/* Toast Notification */}
      {sessionToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[200] animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="bg-[#202C33] text-[#E9EDEF] px-6 py-3 rounded-lg shadow-xl border border-[#222D34] flex items-center gap-3">
            <span className={sessionToast.includes('Error') ? 'text-red-400' : 'text-[#00A884]'}>
              {sessionToast.includes('Error') ? '!' : ''}
            </span>
            <span className="text-sm">{sessionToast}</span>
            <button onClick={() => setSessionToast(null)} className="text-[#8696A0] hover:text-[#E9EDEF] ml-2">
              x
            </button>
          </div>
        </div>
      )}

      {/* Navigation Rail (Desktop Only) */}
      <div className="hidden lg:block">
        <NavigationRail
          activeTab={activeNav}
          onTabChange={setActiveNav}
          unreadCount={unreadCount}
          userName={currentUser?.name}
          onProfileClick={() => setShowProfileMenu(true)}
          onLogout={logout}
        />
      </div>

      {/* Left Panel - Chat List */}
      <div className={`w-full lg:w-[400px] flex-shrink-0 border-r border-[#222D34] ${
        mobileView !== 'list' ? 'hidden lg:flex' : 'flex'
      } flex-col`}>
        <ChatList
          agents={employees}
          groups={groups}
          activeId={activeChatId}
          onSelect={setActiveChatId}
          onNewChat={() => setShowAgentConfigModal(true)}
          onNewGroup={() => setShowGroupModal(true)}
          chatHistory={chatHistory}
          onOpenModels={() => setShowModelsView(true)}
          typingAgentId={typingAgent?.id}
        />
      </div>

      {/* Middle Panel - Chat Window or Models */}
      <div className={`flex-1 flex flex-col min-w-0 ${
        mobileView !== 'chat' && !showModelsView ? 'hidden lg:flex' : 'flex'
      }`}>
        {showModelsView ? (
          <div className="flex-1 flex flex-col bg-[#0B141A]">
            <header className="h-14 px-4 flex items-center justify-between bg-[#202C33] border-b border-[#222D34]">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowModelsView(false)}
                  className="p-2 rounded-full hover:bg-[#374248] transition-colors lg:hidden"
                >
                  <svg className="w-5 h-5 text-[#AEBAC1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h1 className="text-[#E9EDEF] text-lg font-medium">AI Models</h1>
              </div>
              <button
                onClick={() => setShowModelsView(false)}
                className="p-2 rounded-full hover:bg-[#374248] transition-colors hidden lg:block"
              >
                <svg className="w-5 h-5 text-[#AEBAC1]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-4">
              <ModelExplorer
                models={MODEL_LIBRARY}
                onSelectModel={(m) => {
                  setSelectedProfileForNewAgent(m);
                  setShowAgentConfigModal(true);
                  setShowModelsView(false);
                }}
                theme="dark"
              />
            </div>
          </div>
        ) : activeChatId && (currentAgent || currentGroup) ? (
          <ChatWindow
            agent={currentAgent || null}
            group={currentGroup || null}
            messages={messages}
            onSendMessage={handleSendMessage}
            onViewInfo={() => setShowInfoPanel(true)}
            onBack={() => setMobileView('list')}
            isProcessing={isProcessing}
            typingAgent={typingAgent}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-[#0B141A] px-8 text-center">
            <div className="w-32 h-32 mb-8 opacity-40">
              <svg viewBox="0 0 303 172" fill="none" className="w-full h-full">
                <path fillRule="evenodd" clipRule="evenodd" d="M229.565 160.229C262.212 149.245 286.931 118.241 293.052 79.862C299.174 41.482 282.451 5.168 250.212.102C214.192-5.528 181.099 24.038 149.482 42.108C117.866 60.179 75.375 55.468 46.482 82.108C17.588 108.747 0 173.276 46.482 171.108C78.773 169.595 107.099 143.11 139.482 132.608C171.866 122.105 196.917 171.213 229.565 160.229Z" fill="#364147"/>
                <path d="M170 93C170 113.987 153.211 131 132.5 131C111.789 131 95 113.987 95 93C95 72.013 111.789 55 132.5 55C153.211 55 170 72.013 170 93Z" fill="#202C33"/>
                <path d="M207 76C207 86.493 198.717 95 188.5 95C178.283 95 170 86.493 170 76C170 65.507 178.283 57 188.5 57C198.717 57 207 65.507 207 76Z" fill="#202C33"/>
              </svg>
            </div>
            <h2 className="text-[#E9EDEF] text-2xl font-light mb-3">Raman AI</h2>
            <p className="text-[#8696A0] max-w-md mb-8">
              Your AI workspace powered by AWS Bedrock. Select a chat or create a new AI agent to get started.
            </p>
            <button
              onClick={() => setShowAgentConfigModal(true)}
              className="bg-[#00A884] hover:bg-[#00A884]/90 text-white px-8 py-3 rounded-full font-medium transition-colors"
            >
              Create AI Agent
            </button>
          </div>
        )}
      </div>

      {/* Right Panel - Info Panel */}
      {showInfoPanel && (currentAgent || currentGroup) && (
        <div className="w-full lg:w-[420px] flex-shrink-0 border-l border-[#222D34] bg-[#111B21] animate-in slide-in-from-right duration-200">
          {currentAgent && (
            <AgentProfile
              agent={currentAgent}
              onClose={() => setShowInfoPanel(false)}
              onEdit={updateEmployee}
              onDelete={handleDeleteAgent}
              messageCount={messages.length}
            />
          )}
          {currentGroup && (
            <GroupProfilePanel
              group={currentGroup}
              onClose={() => setShowInfoPanel(false)}
              onSave={() => {}}
              onEditAgent={() => {}}
              theme="dark"
            />
          )}
        </div>
      )}

      {/* Modals */}
      {showAgentConfigModal && (
        <AgentConfigModal
          initialProfile={selectedProfileForNewAgent}
          onClose={() => {
            setShowAgentConfigModal(false);
            setSelectedProfileForNewAgent(undefined);
          }}
          onHire={handleHireAgent}
          theme="dark"
        />
      )}

      {showGroupModal && (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl shadow-2xl p-8 border bg-[#202C33] border-[#222D34]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-[#E9EDEF]">Create Group</h2>
              <button onClick={() => setShowGroupModal(false)} className="text-[#8696A0] hover:text-[#E9EDEF] transition">
                x
              </button>
            </div>
            <GroupForm
              theme="dark"
              onSubmit={(data) => {
                createGroup(data);
                setShowGroupModal(false);
              }}
            />
          </div>
        </div>
      )}

      {/* Profile Menu Modal */}
      {showProfileMenu && (
        <div className="fixed inset-0 bg-black/60 z-[100] flex items-center justify-center p-4" onClick={() => setShowProfileMenu(false)}>
          <div className="bg-[#202C33] rounded-xl max-w-sm w-full p-6 border border-[#222D34]" onClick={e => e.stopPropagation()}>
            <div className="flex flex-col items-center mb-6">
              <div className="w-20 h-20 rounded-full bg-[#00A884] flex items-center justify-center text-white text-2xl font-medium mb-3">
                {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <h3 className="text-[#E9EDEF] text-lg font-medium">{currentUser?.name}</h3>
              <p className="text-[#8696A0] text-sm">{currentUser?.email}</p>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                }}
                className="w-full py-3 px-4 text-left text-[#E9EDEF] hover:bg-[#374248] rounded-lg transition-colors"
              >
                Settings
              </button>
              <button
                onClick={() => {
                  logout();
                  setShowProfileMenu(false);
                }}
                className="w-full py-3 px-4 text-left text-[#EA0038] hover:bg-[#374248] rounded-lg transition-colors"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={!!deletingId}
        onClose={() => { setDeletingId(null); setDeleteType(null); }}
        onConfirm={confirmDelete}
        title={`Delete ${deleteType === 'agent' ? 'Agent' : 'Group'}`}
        message={`Are you sure you want to permanently delete this ${deleteType}? This action cannot be undone.`}
        confirmText="Delete"
        theme="dark"
      />
    </div>
  );
};

export default App;
