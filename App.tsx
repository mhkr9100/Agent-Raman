import React, { useState, useEffect } from 'react';
import { UnifiedSidebar } from './components/UnifiedSidebar';
import { ChatWindow } from './components/ChatWindow';
import { ModelExplorer } from './components/ModelExplorer';
import { AgentProfile } from './components/AgentProfile';
import { GroupForm } from './components/GroupForm';
import { AgentConfigModal } from './components/AgentConfigModal';
import { GroupProfilePanel } from './components/GroupProfilePanel';
import { ConfirmationModal } from './components/ConfirmationModal';
import { FeedbackModal } from './components/FeedbackModal';
import { UnsavedPrompt } from './components/UnsavedPrompt';
import { PrismProfilePanel } from './components/PrismProfilePanel';
import { PrismChat } from './components/PrismChat';
import { ToastProvider, useToast } from './components/Toast';
import { themeClasses, THEME } from './constants/theme';
import { LoadingSpinner } from './components/LoadingSpinner';
import { Dashboard } from './components/Dashboard';
import { MemoryDashboard } from './components/MemoryDashboard';
import { SpectralPrismLogo } from './components/icons/SpectralPrismLogo';
import {
  SignInPage,
  SignUpPage,
  ConfirmCodePage,
  ForgotPasswordPage,
  ResetPasswordPage
} from './components/auth';
import { useScatter } from './hooks/useScatter';
import { useTasks } from './hooks/useTasks';
import { useGlobalTasks } from './hooks/useGlobalTasks';
import { AIModelProfile, AgentTool, Agent } from './types';
import { MODEL_LIBRARY, DEFAULT_CONFIG, DEFAULT_MODEL_ID } from './constants';
import { configureAmplify } from './auth/cognitoConfig';
import { useChatIntervals } from './hooks/useChatIntervals';
import { ChatInterval } from './types';
import { getUserFriendlyErrorMessage } from './utils/authErrors';
import { cloudStorageService } from './services/cloudStorageService';
import { dbService, STORES_ENUM } from './services/db';
import { PRISM_SYSTEM_INSTRUCTION, AgentSuggestion, PRISM_MODEL_ID } from './prism/prismConfig';
import { invokeBedrockModel, getCachedHealthStatus } from './services/bedrockService';
import { invokeLocalModel, checkLocalServerHealth } from './services/localModelService';
import { invokePrism } from './services/geminiAgentService';

// Initialize Amplify Auth
configureAmplify();

type NavSection = 'dashboard' | 'prism' | 'spectrum' | 'chats' | 'memory';
type AuthView = 'signin' | 'signup' | 'confirm' | 'forgot' | 'reset';

// Inner component that uses toast
const AppContent: React.FC = () => {
  const { showToast } = useToast();
  const {
    currentUser, login, signUp, confirmSignUpCode, resendConfirmationCode, logout,
    forgotPassword, confirmForgotPassword, isAuthLoading,
    activeChatId, setActiveChatId,
    chatHistory, setChatHistory, handleSendMessage,
    clearChat,
    theme, toggleTheme,
    employees, hireAgent, deleteEmployee, updateEmployee,
    groups, createGroup, deleteGroup, addAgentsToGroup, removeAgentFromGroup, getUnassignedAgents,
    usageStats, processingChats, typingAgent,
    prismStatus, typingAgents, handleExecuteCommand
  } = useScatter();

  // Task Feature State
  const { tasks: activeTasks, createTask, deleteTask } = useTasks(employees, currentUser?.id);

  // Global Task Feature State
  const {
    tasks: globalTasks,
    createTask: createGlobalTask,
    updateTask: updateGlobalTask,
    deleteTask: deleteGlobalTask,
    updateTaskStatus
  } = useGlobalTasks(currentUser?.id);

  // Auth state
  const [authView, setAuthView] = useState<AuthView>('signin');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string>('');
  const [pendingPassword, setPendingPassword] = useState<string>('');

  // App state
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileView, setMobileView] = useState<'list' | 'chat' | 'info'>('list');
  const [showInfoPanel, setShowInfoPanel] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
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

  // Load Prism messages from DB
  useEffect(() => {
    const loadPrismMessages = async () => {
      const saved = await dbService.get<any[]>(STORES_ENUM.PRISM_MESSAGES, 'history');
      if (saved) {
        setPrismMessages(saved);
      }
    };
    loadPrismMessages();
  }, []);

  // Save Prism messages to DB
  useEffect(() => {
    if (prismMessages.length > 0) {
      dbService.put(STORES_ENUM.PRISM_MESSAGES, prismMessages, 'history');
    }
  }, [prismMessages]);

  // Interval Restoration State
  const [isUnsavedPromptOpen, setIsUnsavedPromptOpen] = useState(false);
  const [pendingIntervalToLoad, setPendingIntervalToLoad] = useState<ChatInterval | null>(null);
  const { loadIntervals, saveInterval } = useChatIntervals(activeChatId);

  const currentAgent = employees.find(e => e.id === activeChatId);
  const currentGroup = groups.find(g => g.id === activeChatId);
  const messages = activeChatId ? chatHistory[activeChatId] || [] : [];

  // Switch to chat view when a chat is selected (mobile)
  useEffect(() => {
    if (activeChatId) {
      setMobileView('chat');
      setActiveSection('chats');
    }
  }, [activeChatId]);

  const handleHireAgent = async (data: { name: string; model: string; provider: string; systemInstruction: string; tools: AgentTool[] }) => {
    try {
      if (!currentUser) {
        showToast('Please sign in to create AI agents.', 'warning');
        return;
      }

      if (employees.some(a => a.name.toLowerCase() === data.name.toLowerCase())) {
        showToast('An agent with this name already exists', 'error');
        return;
      }

      const newAgent = await hireAgent({
        name: data.name,
        role: 'Agent',
        type: 'agent',
        icon: '',
        model: data.model,
        provider: data.provider as any,
        tools: data.tools,
        jobDescription: data.systemInstruction,
        capabilities: [],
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
    } catch (error: any) {
      console.error('Failed to hire agent:', error);
      showToast(`Failed to create agent: ${error.message || 'Unknown error'}`, 'error');
    }
  };

  const handleDeleteAgent = () => {
    if (currentAgent) {
      deleteEmployee(currentAgent.id);
      setShowInfoPanel(false);
      setActiveChatId('');
      showToast('Agent deleted successfully', 'success');
    }
  };

  // Chat Interval Management
  const handleContinueInterval = (interval: ChatInterval) => {
    const currentMsgs = chatHistory[activeChatId] || [];
    const isDirty = currentMsgs.length > 0;

    if (isDirty) {
      setPendingIntervalToLoad(interval);
      setIsUnsavedPromptOpen(true);
    } else {
      performLoadInterval(interval);
    }
  };

  const performLoadInterval = (interval: ChatInterval) => {
    setChatHistory(prev => ({
      ...prev,
      [activeChatId]: [...interval.messages]
    }));
    setPendingIntervalToLoad(null);
    setIsUnsavedPromptOpen(false);
    showToast(`Restored: ${interval.name}`, 'success');
  };

  const handleSaveAndContinueInterval = async () => {
    if (pendingIntervalToLoad && activeChatId) {
      const currentMsgs = chatHistory[activeChatId] || [];
      await saveInterval(`Snapshot before ${pendingIntervalToLoad.name}`, currentMsgs);
      performLoadInterval(pendingIntervalToLoad);
    }
  };

  const handleDiscardAndContinueInterval = () => {
    if (pendingIntervalToLoad) {
      performLoadInterval(pendingIntervalToLoad);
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
          showToast('Account created successfully! Welcome to Scatter AI!', 'success');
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

      // Use Gemini API for Prism (agentic architecture)
      const response = await invokePrism(
        message,
        PRISM_SYSTEM_INSTRUCTION + teamContext + groupContext
      );

      if (response.success) {
        const prismMsg = {
          id: crypto.randomUUID(),
          role: 'assistant' as const,
          content: response.response,
          timestamp: Date.now(),
          type: 'agent' as const,
          agent: { name: 'Prism', role: 'Orchestrator' },
          stats: {
            inputTokens: response.usage?.promptTokens || 0,
            outputTokens: response.usage?.completionTokens || 0,
          }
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

  // Handle agent suggestion from Prism - Direct creation from complete blueprint
  const handlePrismHireAgent = async (suggestion: AgentSuggestion) => {
    try {
      if (!currentUser) {
        showToast('Please sign in to create AI agents.', 'warning');
        return;
      }

      if (employees.some(a => a.name.toLowerCase() === suggestion.roleName.toLowerCase())) {
        showToast('An agent with this name already exists', 'error');
        return;
      }

      // Convert tool IDs to AgentTool objects
      const agentTools: AgentTool[] = (suggestion.tools || []).map(toolId => ({
        id: toolId,
        name: toolId.replace(/_/g, ' '),
        type: 'api_call' as any,
        enabled: true,
      }));

      const systemInstruction = suggestion.systemInstruction || suggestion.jobDescription;

      const newAgent = await hireAgent({
        name: suggestion.roleName,
        role: 'Agent',
        type: 'agent',
        icon: suggestion.icon || '🤖',
        model: suggestion.modelId as string,
        provider: 'local' as any,
        tools: agentTools,
        jobDescription: suggestion.jobDescription,
        capabilities: [],
        config: {
          ...DEFAULT_CONFIG,
          systemInstruction: systemInstruction
        }
      });

      if (newAgent) {
        // Add confirmation message to Prism chat showing the hired agent (plain text, no markdown)
        const toolList = (suggestion.tools || []).map(t => `  • ${t.replace(/_/g, ' ')}`).join('\n');
        const confirmationMessage = `✅ ${suggestion.roleName} has been hired!

${suggestion.icon || '🤖'} Name: ${suggestion.roleName}
🧠 Model: ${suggestion.modelId}
📋 Role: ${suggestion.jobDescription}
${toolList ? `\n🛠️ Tools:\n${toolList}` : ''}

The agent is now in your sidebar. Click on "${suggestion.roleName}" to start chatting!`;

        setPrismMessages(prev => [...prev, {
          id: crypto.randomUUID(),
          role: 'assistant' as const,
          content: confirmationMessage,
          timestamp: Date.now(),
        }]);

        showToast(`✨ ${suggestion.roleName} has been hired!`, 'success');
      }
    } catch (error: any) {
      console.error('Failed to hire Prism-suggested agent:', error);
      showToast(`Failed to create agent: ${error.message || 'Unknown error'}`, 'error');
    }
  };

  // Handle editing an agent with Prism
  const handleEditWithPrism = (agent: Agent) => {
    // Switch to Prism section
    setActiveSection('prism');
    setShowInfoPanel(false);

    // Pre-fill context about editing the agent
    const editContext = `I want to edit the agent "${agent.name}". Current config:
- Model: ${agent.model}
- Role: ${agent.jobDescription || agent.role}
- Tools: ${agent.tools?.map(t => t.name).join(', ') || 'None'}

Please suggest improvements or changes based on my feedback.`;

    setPrismMessages(prev => [...prev, {
      id: crypto.randomUUID(),
      role: 'user' as const,
      content: editContext,
      timestamp: Date.now(),
    }]);

    showToast(`Opened Prism to edit ${agent.name}`, 'info');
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
      {/* Unified Sidebar */}
      <div className={`${mobileView !== 'list' ? 'hidden lg:block' : 'block'}`}>
        <UnifiedSidebar
          activeSection={activeSection}
          onSectionChange={(section) => {
            setActiveSection(section);
            setShowInfoPanel(false); // Close info panel when switching sections
            if (section === 'prism') {
              setActiveChatId('');
            }
          }}
          agents={employees}
          groups={groups}
          activeId={activeChatId}
          onSelect={(id) => {
            setActiveChatId(id);
            setActiveSection('chats');
          }}
          chatHistory={chatHistory}
          typingAgentId={typingAgent?.id}
          onNewAgent={() => setShowAgentConfigModal(true)}
          onNewGroup={() => setShowGroupModal(true)}
          onOpenMedia={() => { }}
          onFeedbackClick={() => setShowFeedbackModal(true)}
          userName={currentUser?.name}
          onProfileClick={() => setShowProfileMenu(true)}
          onSettingsClick={() => setShowProfileMenu(true)}
          onLogout={handleLogout}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          taskCount={activeTasks.filter(t => t.status === 'scheduled').length}
        />
      </div>

      {/* Middle Panel - Chat Window or Models */}
      <div className={`flex-1 flex flex-col min-w-0 ${mobileView !== 'chat' && activeSection !== 'spectrum' ? 'hidden lg:flex' : 'flex'
        }`}>
        {activeSection === 'spectrum' ? (
          <div className={`flex-1 flex flex-col ${themeClasses.bgPrimary} h-full overflow-hidden`}>
            <header className={`h-12 px-3 flex items-center justify-between ${themeClasses.bgSecondary} flex-shrink-0`}>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveSection('chats')}
                  className={`p-1.5 rounded-lg ${themeClasses.hoverBgLight} transition-colors lg:hidden`}
                >
                  <svg className={`w-4 h-4 ${themeClasses.textSecondary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <div>
                  <h1 className={`${themeClasses.textPrimary} text-sm font-semibold`}>Spectrum</h1>
                  <p className={`${themeClasses.textSecondary} text-[10px]`}>Explore AI Models</p>
                </div>
              </div>
              <button
                onClick={() => setActiveSection('chats')}
                className={`p-1.5 rounded-lg ${themeClasses.hoverBgLight} transition-colors hidden lg:block`}
              >
                <svg className={`w-4 h-4 ${themeClasses.textSecondary}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </header>
            <div className="flex-1 overflow-y-auto p-3 min-h-0">
              <ModelExplorer
                models={MODEL_LIBRARY}
                onSelectModel={(m) => {
                  setSelectedProfileForNewAgent(m);
                  setShowAgentConfigModal(true);
                  setActiveSection('chats');
                }}
              />
            </div>
          </div>
        ) : activeSection === 'prism' ? (
          <PrismChat
            messages={prismMessages}
            onSendMessage={handlePrismMessage}
            isProcessing={prismProcessing}
            onHireAgent={handlePrismHireAgent}
            onAddAgent={() => setShowAgentConfigModal(true)}
            onViewInfo={() => setShowInfoPanel(true)}
            agents={employees}
            groups={groups}
            onCreateTask={createGlobalTask}
          />
        ) : activeSection === 'memory' ? (
          <MemoryDashboard
            tasks={activeTasks}
            agents={employees}
            onCreateTask={createTask}
            onCancelTask={deleteTask}
            onInjectResult={(text) => {
              setActiveSection('chats');
              navigator.clipboard.writeText(text);
              showToast('Result copied to clipboard. Select a chat to paste.', 'success');
            }}
            onRestoreInterval={handleContinueInterval}
          />
        ) : activeSection === 'dashboard' ? (
          <Dashboard
            userName={currentUser?.name}
            recentAgents={employees.filter(e => activeChatId && e.id === activeChatId ? false : true).slice(0, 3)} // Simple recent logic
            recentGroups={groups.slice(0, 3)}
            onSelectAgent={(id) => { setActiveChatId(id); setActiveSection('chats'); }}
            onSelectGroup={(id) => { setActiveChatId(id); setActiveSection('chats'); }}
            onCreateAgent={() => setShowAgentConfigModal(true)}
            onExploreModels={() => setActiveSection('spectrum')}
          />
        ) : activeChatId && (currentAgent || currentGroup) ? (
          <ChatWindow
            agent={currentAgent || null}
            group={currentGroup || null}
            messages={messages}
            onSendMessage={handleSendMessage}
            onViewInfo={() => setShowInfoPanel(true)}
            onBack={() => setMobileView('list')}
            isProcessing={processingChats[activeChatId]}
            typingAgent={typingAgent}
            typingAgents={typingAgents}
            prismStatus={prismStatus}
            onExecuteCommand={handleExecuteCommand}
            agents={employees}
            groups={groups}
            onCreateTask={createGlobalTask}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-black px-8 text-center text-gray-500">
            Select a chat to begin
          </div>
        )}
      </div>

      {/* Right Panel - Info Panel */}
      {showInfoPanel && (
        <div className={`w-full lg:w-[320px] flex-shrink-0 border-l ${themeClasses.borderDefault} ${themeClasses.bgPrimary} animate-in slide-in-from-right duration-200`}>
          {activeSection === 'prism' ? (
            <PrismProfilePanel onClose={() => setShowInfoPanel(false)} theme={theme} />
          ) : currentAgent ? (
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
              onRestoreInterval={handleContinueInterval}
              onEditWithPrism={handleEditWithPrism}
              onSaveAgent={updateEmployee}
              messageCount={messages.length}
              totalTokensUsed={messages.reduce((acc, msg) => acc + (msg.stats?.inputTokens || 0) + (msg.stats?.outputTokens || 0), 0)}
              groups={groups}
            />
          ) : currentGroup ? (
            <GroupProfilePanel
              group={currentGroup}
              onClose={() => setShowInfoPanel(false)}
              onSave={() => { }}
              onEditAgent={() => { }}
              onDeleteGroup={(groupId) => {
                deleteGroup(groupId);
                setShowInfoPanel(false);
                setActiveChatId('');
                showToast('Group deleted successfully', 'success');
              }}
              onArchiveGroup={(groupId) => {
                showToast('Group archived', 'success');
              }}
            />
          ) : null}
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
          <div className="w-full max-w-md rounded-xl shadow-2xl p-8 border bg-[#0a0a0a] border-white/10">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-white">Create Group</h2>
              <button onClick={() => setShowGroupModal(false)} className="text-gray-400 hover:text-white transition">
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
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4" onClick={() => setShowProfileMenu(false)}>
          <div className="bg-[#0a0a0a] rounded-xl max-w-sm w-full p-6 border border-white/10" onClick={e => e.stopPropagation()}>
            <div className="flex flex-col items-center mb-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-cyan-400 via-indigo-400 to-fuchsia-500 flex items-center justify-center text-black text-2xl font-medium mb-3 shadow-[0_0_30px_rgba(34,211,238,0.3)]">
                {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
              </div>
              <h3 className="text-white text-lg font-medium">{currentUser?.name}</h3>
              <p className="text-gray-400 text-sm">{currentUser?.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="w-full py-3 px-4 text-left text-red-500 hover:bg-white/5 rounded-lg transition-colors flex items-center gap-3"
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
      {/* Interval Restoration Prompt */}
      <UnsavedPrompt
        isOpen={isUnsavedPromptOpen}
        messageCount={activeChatId ? (chatHistory[activeChatId]?.length || 0) : 0}
        onSave={handleSaveAndContinueInterval}
        onDiscard={handleDiscardAndContinueInterval}
        onCancel={() => {
          setIsUnsavedPromptOpen(false);
          setPendingIntervalToLoad(null);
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
