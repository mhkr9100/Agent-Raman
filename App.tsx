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

type NavTab = 'chats' | 'models' | 'media' | 'settings';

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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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
      setActiveNav('chats');
    }
  }, [activeChatId]);

  // Handle navigation tab changes
  useEffect(() => {
    if (activeNav === 'models') {
      setShowModelsView(true);
    }
  }, [activeNav]);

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
      <div className="h-screen bg-[#0D1117] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#58A6FF] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#8B949E]">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#0D1117] flex overflow-hidden">
      {/* Toast Notification */}
      {sessionToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[200] animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="bg-[#21262D] text-[#F0F6FC] px-6 py-3 rounded-lg shadow-xl border border-[#30363D] flex items-center gap-3">
            <span className={sessionToast.includes('Error') ? 'text-[#F85149]' : 'text-[#3FB950]'}>
              {sessionToast.includes('Error') ? '!' : ''}
            </span>
            <span className="text-sm">{sessionToast}</span>
            <button onClick={() => setSessionToast(null)} className="text-[#8B949E] hover:text-[#F0F6FC] ml-2">
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
                <path d="M12 4L4 12M4 4L12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Navigation Rail (Desktop Only) */}
      <div className="hidden lg:block">
        <NavigationRail
          activeTab={activeNav}
          onTabChange={(tab) => {
            setActiveNav(tab);
            if (tab === 'models') {
              setShowModelsView(true);
            } else if (tab === 'chats') {
              setShowModelsView(false);
            }
          }}
          unreadCount={unreadCount}
          userName={currentUser?.name}
          onProfileClick={() => setShowProfileMenu(true)}
          onLogout={logout}
          onNewAgent={() => setShowAgentConfigModal(true)}
          onNewGroup={() => setShowGroupModal(true)}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Left Panel - Chat List */}
      <div className={`w-full lg:w-[400px] flex-shrink-0 border-r border-[#30363D] ${
        mobileView !== 'list' ? 'hidden lg:flex' : 'flex'
      } flex-col bg-[#0D1117]`}>
        <ChatList
          agents={employees}
          groups={groups}
          activeId={activeChatId}
          onSelect={setActiveChatId}
          onNewChat={() => setShowAgentConfigModal(true)}
          onNewGroup={() => setShowGroupModal(true)}
          chatHistory={chatHistory}
          onOpenModels={() => {
            setShowModelsView(true);
            setActiveNav('models');
          }}
          typingAgentId={typingAgent?.id}
        />
      </div>

      {/* Middle Panel - Chat Window or Models */}
      <div className={`flex-1 flex flex-col min-w-0 ${
        mobileView !== 'chat' && !showModelsView ? 'hidden lg:flex' : 'flex'
      }`}>
        {showModelsView ? (
          <div className="flex-1 flex flex-col bg-[#0D1117]">
            <header className="h-14 px-4 flex items-center justify-between bg-[#161B22] border-b border-[#30363D]">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    setShowModelsView(false);
                    setActiveNav('chats');
                  }}
                  className="p-2 rounded-lg hover:bg-[#30363D] transition-colors lg:hidden"
                >
                  <svg className="w-5 h-5 text-[#8B949E]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h1 className="text-[#F0F6FC] text-lg font-medium">AI Models</h1>
              </div>
              <button
                onClick={() => {
                  setShowModelsView(false);
                  setActiveNav('chats');
                }}
                className="p-2 rounded-lg hover:bg-[#30363D] transition-colors hidden lg:block"
              >
                <svg className="w-5 h-5 text-[#8B949E]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
                  setActiveNav('chats');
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
          <div className="flex-1 flex flex-col items-center justify-center bg-[#0D1117] px-8 text-center">
            <div className="w-32 h-32 mb-8">
              <svg viewBox="0 0 128 128" fill="none" className="w-full h-full">
                <defs>
                  <linearGradient id="welcome-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#58A6FF" />
                    <stop offset="100%" stopColor="#7C3AED" />
                  </linearGradient>
                </defs>
                <circle cx="64" cy="64" r="56" stroke="url(#welcome-gradient)" strokeWidth="4" fill="none" opacity="0.3" />
                <circle cx="64" cy="64" r="40" stroke="url(#welcome-gradient)" strokeWidth="3" fill="none" opacity="0.5" />
                <circle cx="64" cy="64" r="24" stroke="url(#welcome-gradient)" strokeWidth="2" fill="none" opacity="0.7" />
                <circle cx="64" cy="64" r="8" fill="url(#welcome-gradient)" />
                {/* Neural connections */}
                <circle cx="32" cy="32" r="6" fill="#58A6FF" opacity="0.6" />
                <circle cx="96" cy="32" r="6" fill="#7C3AED" opacity="0.6" />
                <circle cx="32" cy="96" r="6" fill="#7C3AED" opacity="0.6" />
                <circle cx="96" cy="96" r="6" fill="#58A6FF" opacity="0.6" />
                <path d="M64 64L32 32M64 64L96 32M64 64L32 96M64 64L96 96" stroke="url(#welcome-gradient)" strokeWidth="1" opacity="0.4" />
              </svg>
            </div>
            <h2 className="text-[#F0F6FC] text-2xl font-semibold mb-3">Raman AI</h2>
            <p className="text-[#8B949E] max-w-md mb-8">
              Your AI workspace powered by AWS Bedrock. Select a chat or create a new AI agent to get started.
            </p>
            <button
              onClick={() => setShowAgentConfigModal(true)}
              className="bg-gradient-to-r from-[#58A6FF] to-[#7C3AED] hover:opacity-90 text-white px-8 py-3 rounded-lg font-medium transition-opacity"
            >
              Create AI Agent
            </button>
          </div>
        )}
      </div>

      {/* Right Panel - Info Panel */}
      {showInfoPanel && (currentAgent || currentGroup) && (
        <div className="w-full lg:w-[420px] flex-shrink-0 border-l border-[#30363D] bg-[#0D1117] animate-in slide-in-from-right duration-200">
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
          <div className="w-full max-w-md rounded-xl shadow-2xl p-8 border bg-[#161B22] border-[#30363D]">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-[#F0F6FC]">Create Group</h2>
              <button onClick={() => setShowGroupModal(false)} className="text-[#8B949E] hover:text-[#F0F6FC] transition">
                <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
                  <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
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
          <div className="bg-[#161B22] rounded-xl max-w-sm w-full p-6 border border-[#30363D]" onClick={e => e.stopPropagation()}>
            <div className="flex flex-col items-center mb-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#58A6FF] to-[#7C3AED] flex items-center justify-center text-white text-2xl font-medium mb-3">
                {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <h3 className="text-[#F0F6FC] text-lg font-medium">{currentUser?.name}</h3>
              <p className="text-[#8B949E] text-sm">{currentUser?.email}</p>
            </div>
            <div className="space-y-2">
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  setActiveNav('settings');
                }}
                className="w-full py-3 px-4 text-left text-[#F0F6FC] hover:bg-[#30363D] rounded-lg transition-colors flex items-center gap-3"
              >
                <svg className="w-5 h-5 text-[#8B949E]" viewBox="0 0 20 20" fill="none">
                  <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M10 2V4M10 16V18M18 10H16M4 10H2M15.66 4.34L14.24 5.76M5.76 14.24L4.34 15.66M15.66 15.66L14.24 14.24M5.76 5.76L4.34 4.34" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                Account Settings
              </button>
              <button
                onClick={() => {
                  logout();
                  setShowProfileMenu(false);
                }}
                className="w-full py-3 px-4 text-left text-[#F85149] hover:bg-[#30363D] rounded-lg transition-colors flex items-center gap-3"
              >
                <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
                  <path d="M7 3H4C3.44772 3 3 3.44772 3 4V16C3 16.5523 3.44772 17 4 17H7M13 14L17 10M17 10L13 6M17 10H7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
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
