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
import { FeedbackModal } from './components/FeedbackModal';
import { PrismChat } from './components/PrismChat';
import { ToastProvider, useToast } from './components/Toast';
import { themeClasses, THEME } from './constants/theme';
import { LoadingSpinner } from './components/LoadingSpinner';
import {
  SignInPage,
  SignUpPage,
  ConfirmCodePage,
  ForgotPasswordPage,
  ResetPasswordPage
} from './components/auth';
import { useScatter } from './hooks/useScatter';
import { AIModelProfile } from './types';
import { MODEL_LIBRARY, DEFAULT_CONFIG, DEFAULT_MODEL_ID } from './constants';
import { configureAmplify } from './auth/cognitoConfig';
import { getUserFriendlyErrorMessage } from './utils/authErrors';
import { cloudStorageService } from './services/cloudStorageService';
import { PRISM_SYSTEM_INSTRUCTION, AgentSuggestion } from './prism/prismConfig';
import { invokeBedrockModel } from './services/bedrockService';

// Initialize Amplify Auth
configureAmplify();

type NavTab = 'prism' | 'chats' | 'models' | 'media' | 'settings';
type AuthView = 'signin' | 'signup' | 'confirm' | 'forgot' | 'reset';

// Inner component that uses toast
const AppContent: React.FC = () => {
  const { showToast } = useToast();
  const {
    currentUser, login, signUp, confirmSignUpCode, resendConfirmationCode, logout,
    forgotPassword, confirmForgotPassword, isAuthLoading,
    activeChatId, setActiveChatId,
    chatHistory, handleSendMessage,
    theme, toggleTheme,
    employees, hireAgent, deleteEmployee, updateEmployee,
    groups, createGroup, deleteGroup, addAgentsToGroup, removeAgentFromGroup, getUnassignedAgents,
    usageStats, isProcessing, typingAgent
  } = useScatter();

  // Auth state
  const [authView, setAuthView] = useState<AuthView>('signin');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string>('');
  const [pendingPassword, setPendingPassword] = useState<string>('');

  // App state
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
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  // Prism state
  const [prismMessages, setPrismMessages] = useState<any[]>([]);
  const [prismProcessing, setPrismProcessing] = useState(false);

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
      showToast('Please sign in to create AI agents.', 'warning');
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
      showToast(`${data.name} has been created!`, 'success');
    }
    setShowAgentConfigModal(false);
    setSelectedProfileForNewAgent(undefined);
  };

  const handleDeleteAgent = () => {
    if (currentAgent) {
      deleteEmployee(currentAgent.id);
      setShowInfoPanel(false);
      setActiveChatId('');
      showToast('Agent deleted successfully', 'success');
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

  // Auth handler functions with toast notifications
  const handleSignIn = async (email: string, password: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await login(email, password);
      showToast('Welcome back!', 'success');
    } catch (err: any) {
      const friendlyMessage = getUserFriendlyErrorMessage(err);
      setAuthError(friendlyMessage);
      showToast(friendlyMessage, 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignUp = async (email: string, password: string, name: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signUp(email, password, name);
      setPendingEmail(email);
      setPendingPassword(password); // Store password for auto-login after verification
      setAuthView('confirm');
      showToast('Verification code sent to your email!', 'success');
    } catch (err: any) {
      const friendlyMessage = getUserFriendlyErrorMessage(err);
      setAuthError(friendlyMessage);
      showToast(friendlyMessage, 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleConfirmCode = async (code: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await confirmSignUpCode(pendingEmail, code);

      // Auto-login after successful verification
      if (pendingPassword) {
        try {
          await login(pendingEmail, pendingPassword);
          setPendingPassword(''); // Clear stored password
          setPendingEmail('');
          showToast('Account created successfully! Welcome to Raman AI!', 'success');
          // User will be automatically redirected as currentUser will be set
        } catch (loginErr) {
          // If auto-login fails, redirect to sign in
          showToast('Email verified! Please sign in.', 'success');
          setAuthView('signin');
        }
      } else {
        showToast('Email verified! Please sign in.', 'success');
        setAuthView('signin');
      }
    } catch (err: any) {
      const friendlyMessage = getUserFriendlyErrorMessage(err);
      setAuthError(friendlyMessage);
      showToast(friendlyMessage, 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResendCode = async () => {
    setAuthError(null);
    try {
      await resendConfirmationCode(pendingEmail);
      showToast('New verification code sent!', 'success');
    } catch (err: any) {
      const friendlyMessage = getUserFriendlyErrorMessage(err);
      setAuthError(friendlyMessage);
      showToast(friendlyMessage, 'error');
    }
  };

  const handleForgotPassword = async (email: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await forgotPassword(email);
      setPendingEmail(email);
      setAuthView('reset');
      showToast('Reset code sent to your email!', 'success');
    } catch (err: any) {
      const friendlyMessage = getUserFriendlyErrorMessage(err);
      setAuthError(friendlyMessage);
      showToast(friendlyMessage, 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResetPassword = async (code: string, newPassword: string) => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await confirmForgotPassword(pendingEmail, code, newPassword);
      showToast('Password reset successful! Please sign in.', 'success');
      setAuthView('signin');
    } catch (err: any) {
      const friendlyMessage = getUserFriendlyErrorMessage(err);
      setAuthError(friendlyMessage);
      showToast(friendlyMessage, 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    showToast('You have been signed out', 'info');
    setShowProfileMenu(false);
  };

  const navigateToSignIn = () => {
    setAuthError(null);
    setAuthView('signin');
  };

  const navigateToSignUp = () => {
    setAuthError(null);
    setAuthView('signup');
  };

  const navigateToForgotPassword = () => {
    setAuthError(null);
    setAuthView('forgot');
  };

  // Prism message handler
  const handlePrismMessage = async (message: string) => {
    if (!currentUser) {
      showToast('Please sign in to use Prism', 'warning');
      return;
    }

    const userMsg = {
      id: crypto.randomUUID(),
      role: 'user' as const,
      content: message,
      timestamp: Date.now(),
      type: 'user' as const
    };

    setPrismMessages(prev => [...prev, userMsg]);
    setPrismProcessing(true);

    try {
      // Build context about current team for Prism
      const teamContext = employees.length > 0
        ? `\n\nCurrent Team:\n${employees.map(e => `- ${e.name} (${e.role}): ${e.model}`).join('\n')}`
        : '\n\nNo agents hired yet.';

      const groupContext = groups.length > 0
        ? `\n\nExisting Groups:\n${groups.map(g => `- ${g.name}: ${g.agents.map(a => a.name).join(', ')}`).join('\n')}`
        : '';

      const response = await invokeBedrockModel({
        prompt: message,
        model: DEFAULT_MODEL_ID,
        systemPrompt: PRISM_SYSTEM_INSTRUCTION + teamContext + groupContext,
        temperature: 0.7,
        maxTokens: 4096,
        userId: currentUser.id
      });

      if (response.success) {
        const prismMsg = {
          id: crypto.randomUUID(),
          role: 'assistant' as const,
          content: response.response,
          timestamp: Date.now(),
          type: 'agent' as const,
          agent: { name: 'Prism', role: 'Orchestrator' }
        };
        setPrismMessages(prev => [...prev, prismMsg]);
      } else {
        showToast(`Prism error: ${response.error}`, 'error');
      }
    } catch (err: any) {
      showToast(`Error communicating with Prism: ${err.message}`, 'error');
    } finally {
      setPrismProcessing(false);
    }
  };

  // Handle agent suggestion from Prism
  const handlePrismHireAgent = (suggestion: AgentSuggestion) => {
    setSelectedProfileForNewAgent({
      id: suggestion.modelId,
      name: suggestion.roleName,
      provider: 'Bedrock',
      category: 'General',
      description: suggestion.jobDescription,
      systemInstruction: suggestion.jobDescription
    });
    setShowAgentConfigModal(true);
    showToast(`Prism suggests hiring: ${suggestion.roleName}`, 'info');
  };

  const isUserAuthenticated = !!currentUser;

  // Loading state
  if (isAuthLoading) {
    return (
      <div className={`${themeClasses.bgPrimary} flex h-screen items-center justify-center`}>
        <div className="text-center">
          <LoadingSpinner width={120} height={60} className="mb-4" />
          <p className={themeClasses.textSecondary}>Loading...</p>
        </div>
      </div>
    );
  }

  // Show auth pages if not authenticated
  if (!isUserAuthenticated) {
    switch (authView) {
      case 'signup':
        return (
          <SignUpPage
            onSignUp={handleSignUp}
            onNavigateToSignIn={navigateToSignIn}
            isLoading={authLoading}
            error={authError}
          />
        );
      case 'confirm':
        return (
          <ConfirmCodePage
            email={pendingEmail}
            onConfirm={handleConfirmCode}
            onResendCode={handleResendCode}
            onNavigateToSignIn={navigateToSignIn}
            isLoading={authLoading}
            error={authError}
          />
        );
      case 'forgot':
        return (
          <ForgotPasswordPage
            onRequestReset={handleForgotPassword}
            onNavigateToSignIn={navigateToSignIn}
            isLoading={authLoading}
            error={authError}
          />
        );
      case 'reset':
        return (
          <ResetPasswordPage
            email={pendingEmail}
            onResetPassword={handleResetPassword}
            onNavigateToSignIn={navigateToSignIn}
            isLoading={authLoading}
            error={authError}
          />
        );
      default:
        return (
          <SignInPage
            onSignIn={handleSignIn}
            onNavigateToSignUp={navigateToSignUp}
            onNavigateToForgotPassword={navigateToForgotPassword}
            isLoading={authLoading}
            error={authError}
          />
        );
    }
  }

  return (
    <div className={`h-screen ${themeClasses.bgPrimary} flex overflow-hidden`}>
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
            } else if (tab === 'prism') {
              setShowModelsView(false);
              setActiveChatId(''); // Clear active chat to show Prism
            }
          }}
          unreadCount={unreadCount}
          userName={currentUser?.name}
          onProfileClick={() => setShowProfileMenu(true)}
          onLogout={handleLogout}
          onNewAgent={() => setShowAgentConfigModal(true)}
          onNewGroup={() => setShowGroupModal(true)}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          onFeedbackClick={() => setShowFeedbackModal(true)}
        />
      </div>

      {/* Left Panel - Chat List */}
      <div className={`w-full lg:w-[280px] flex-shrink-0 border-r ${themeClasses.borderDefault} ${
        mobileView !== 'list' ? 'hidden lg:flex' : 'flex'
      } flex-col ${themeClasses.bgPrimary}`}>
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
          <div className={`flex-1 flex flex-col ${themeClasses.bgPrimary}`}>
            <header className={`h-11 px-3 flex items-center justify-between ${themeClasses.bgSecondary} border-b ${themeClasses.borderDefault}`}>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setShowModelsView(false);
                    setActiveNav('chats');
                  }}
                  className={`p-1.5 rounded-lg ${themeClasses.hoverBgLight} transition-colors lg:hidden`}
                >
                  <svg className={`w-4 h-4 ${themeClasses.textSecondary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <h1 className={`${themeClasses.textPrimary} text-sm font-medium`}>Spectrum</h1>
              </div>
              <button
                onClick={() => {
                  setShowModelsView(false);
                  setActiveNav('chats');
                }}
                className={`p-1.5 rounded-lg ${themeClasses.hoverBgLight} transition-colors hidden lg:block`}
              >
                <svg className={`w-4 h-4 ${themeClasses.textSecondary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-3">
              <ModelExplorer
                models={MODEL_LIBRARY}
                onSelectModel={(m) => {
                  setSelectedProfileForNewAgent(m);
                  setShowAgentConfigModal(true);
                  setShowModelsView(false);
                  setActiveNav('chats');
                }}
              />
            </div>
          </div>
        ) : activeNav === 'prism' ? (
          <PrismChat
            messages={prismMessages}
            onSendMessage={handlePrismMessage}
            isProcessing={prismProcessing}
            onHireAgent={handlePrismHireAgent}
            onAddAgent={() => setShowAgentConfigModal(true)}
          />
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
          <div className={`flex-1 flex flex-col items-center justify-center ${themeClasses.bgPrimary} px-8 text-center`}>
            {/* Raman AI Prism Logo */}
            <div className="w-32 h-32 mb-8">
              <svg viewBox="0 0 128 128" fill="none" className="w-full h-full">
                {/* Prism/Triangle */}
                <path
                  d="M24 96L64 24L104 96H24Z"
                  stroke={THEME.text.primary}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                {/* Light ray entering from left */}
                <path
                  d="M4 64H40"
                  stroke={THEME.text.primary}
                  strokeWidth="4"
                  strokeLinecap="round"
                />
                {/* Light rays emanating from right side */}
                <path
                  d="M80 56L116 32"
                  stroke={THEME.text.primary}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M84 64H120"
                  stroke={THEME.text.primary}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M80 72L116 96"
                  stroke={THEME.text.primary}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <h2 className={`${themeClasses.textPrimary} text-2xl font-semibold mb-3`}>Raman AI</h2>
            <p className={`${themeClasses.textSecondary} max-w-md mb-8`}>
              Your intelligent AI workspace. Select a chat or create a new AI agent to get started.
            </p>
            <button
              onClick={() => setShowAgentConfigModal(true)}
              className={`${themeClasses.buttonPrimary} px-8 py-3 rounded-lg font-medium transition-opacity`}
            >
              Create AI Agent
            </button>
          </div>
        )}
      </div>

      {/* Right Panel - Info Panel */}
      {showInfoPanel && (currentAgent || currentGroup) && (
        <div className={`w-full lg:w-[320px] flex-shrink-0 border-l ${themeClasses.borderDefault} ${themeClasses.bgPrimary} animate-in slide-in-from-right duration-200`}>
          {currentAgent && (
            <AgentProfile
              agent={currentAgent}
              onClose={() => setShowInfoPanel(false)}
              onEdit={updateEmployee}
              onDelete={handleDeleteAgent}
              onUpdateName={(agentId, name) => {
                const agent = employees.find(e => e.id === agentId);
                if (agent) {
                  updateEmployee({ ...agent, name });
                  showToast('Agent name updated!', 'success');
                }
              }}
              onUpdateSystemPrompt={(agentId, systemPrompt) => {
                const agent = employees.find(e => e.id === agentId);
                if (agent) {
                  updateEmployee({ ...agent, config: { ...agent.config, systemInstruction: systemPrompt } });
                  showToast('System prompt updated!', 'success');
                }
              }}
              messageCount={messages.length}
              groups={groups}
            />
          )}
          {currentGroup && (
            <GroupProfilePanel
              group={currentGroup}
              onClose={() => setShowInfoPanel(false)}
              onSave={() => {}}
              onEditAgent={() => {}}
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
        <div className={`fixed inset-0 ${themeClasses.bgOverlay} z-[100] flex items-center justify-center p-4 backdrop-blur-sm`}>
          <div className={`w-full max-w-md rounded-xl shadow-2xl p-8 border ${themeClasses.bgSecondary} ${themeClasses.borderDefault}`}>
            <div className="flex justify-between items-center mb-8">
              <h2 className={`text-xl font-bold ${themeClasses.textPrimary}`}>Create Group</h2>
              <button onClick={() => setShowGroupModal(false)} className={`${themeClasses.textSecondary} hover:${themeClasses.textPrimary} transition`}>
                <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
                  <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <GroupForm
              theme="dark"
              availableAgents={getUnassignedAgents()}
              onSubmit={(data) => {
                createGroup(data);
                setShowGroupModal(false);
                showToast('Group created successfully!', 'success');
              }}
            />
          </div>
        </div>
      )}

      {/* Profile Menu Modal */}
      {showProfileMenu && (
        <div className={`fixed inset-0 ${themeClasses.bgOverlay} z-[100] flex items-center justify-center p-4`} onClick={() => setShowProfileMenu(false)}>
          <div className={`${themeClasses.bgSecondary} rounded-xl max-w-sm w-full p-6 border ${themeClasses.borderDefault}`} onClick={e => e.stopPropagation()}>
            <div className="flex flex-col items-center mb-6">
              <div className={`w-20 h-20 rounded-full bg-gradient-to-br ${THEME.gradients.primary} flex items-center justify-center text-white text-2xl font-medium mb-3`}>
                {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <h3 className={`${themeClasses.textPrimary} text-lg font-medium`}>{currentUser?.name}</h3>
              <p className={`${themeClasses.textSecondary} text-sm`}>{currentUser?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className={`w-full py-3 px-4 text-left ${themeClasses.accentDanger} ${themeClasses.hoverBgLight} rounded-lg transition-colors flex items-center gap-3`}
            >
              <svg className="w-5 h-5" viewBox="0 0 20 20" fill="none">
                <path d="M7 3H4C3.44772 3 3 3.44772 3 4V16C3 16.5523 3.44772 17 4 17H7M13 14L17 10M17 10L13 6M17 10H7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Log out
            </button>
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

      {/* Feedback Modal */}
      <FeedbackModal
        isOpen={showFeedbackModal}
        onClose={() => setShowFeedbackModal(false)}
        onSubmit={async (feedback) => {
          try {
            if (cloudStorageService.isConfigured()) {
              await cloudStorageService.submitFeedback(feedback);
            }
            showToast('Thank you for your feedback!', 'success');
          } catch (error) {
            console.error('Failed to submit feedback:', error);
            showToast('Thank you for your feedback!', 'success');
          }
        }}
      />
    </div>
  );
};

// Main App component wrapped with ToastProvider
const App: React.FC = () => {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  );
};

export default App;
