'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import Chat from '@/components/Chat';
import LabubuAvatar from '@/components/LabubuAvatar';
import ActionsPanel from '@/components/ActionsPanel';
// Removed ConfirmModal import - no confirmation needed
import { chatFlow, ChatMessage, ChatState, Task } from '@/lib/flow';
import { voiceManager, AudioAnalysis } from '@/lib/voice';

export default function HomePage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatState, setChatState] = useState<ChatState>(chatFlow.getState());
  const [audioAnalysis, setAudioAnalysis] = useState<AudioAnalysis>({
    amplitude: 0,
    isSpeaking: false,
    mouthState: 'closed'
  });
  // Removed confirmation modal - actions execute immediately
  const [inputValue, setInputValue] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);
  const [announcement, setAnnouncement] = useState('');

  // Subscribe to chat flow changes
  useEffect(() => {
    const unsubscribe = chatFlow.subscribe(setChatState);
    return unsubscribe;
  }, []);

  // Subscribe to audio analysis
  useEffect(() => {
    const unsubscribe = voiceManager.subscribe(setAudioAnalysis);
    return unsubscribe;
  }, []);

  // Announce new messages to screen readers
  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.sender === 'labubu') {
        setAnnouncement(`Labubu says: ${lastMessage.text}`);
        // Clear announcement after a delay
        setTimeout(() => setAnnouncement(''), 1000);
      }
    }
  }, [messages]);

  // Debug: Log tasks whenever they change
  useEffect(() => {
    console.log('Tasks updated:', chatState.tasks);
  }, [chatState.tasks]);

  // Initialize speech recognition
  useEffect(() => {
    if (typeof window !== 'undefined' && 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';
      
      recognitionInstance.onstart = () => {
        setIsListening(true);
        console.log('Speech recognition started');
      };
      
      recognitionInstance.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        console.log('Speech recognized:', transcript);
        setInputValue(transcript);
        setIsListening(false);
      };
      
      recognitionInstance.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
        console.log('Speech recognition ended');
      };
      
      setRecognition(recognitionInstance);
    } else if (typeof window !== 'undefined' && 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition;
      const recognitionInstance = new SpeechRecognition();
      
      recognitionInstance.continuous = false;
      recognitionInstance.interimResults = false;
      recognitionInstance.lang = 'en-US';
      
      recognitionInstance.onstart = () => {
        setIsListening(true);
        console.log('Speech recognition started');
      };
      
      recognitionInstance.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        console.log('Speech recognized:', transcript);
        setInputValue(transcript);
        setIsListening(false);
      };
      
      recognitionInstance.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };
      
      recognitionInstance.onend = () => {
        setIsListening(false);
        console.log('Speech recognition ended');
      };
      
      setRecognition(recognitionInstance);
    }
  }, []);

  // Initialize voice manager with config
  useEffect(() => {
    const config = {
      apiKey: process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY || ''
    };
    voiceManager.setConfig(config);
  }, []);

  const handleSendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      text: text.trim(),
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);

    // Process message and get response
    const response = await chatFlow.processUserMessage(text.trim());
    setMessages(prev => [...prev, response]);

    // Get the updated state after processing the message
    const updatedState = chatFlow.getState();

    // Speak the response
    try {
      await voiceManager.speakText(response.text);
    } catch (error) {
      console.error('Failed to speak response:', error);
    }

    // Execute actions immediately based on UPDATED phase
    console.log('Current phase:', updatedState.phase);
    if (updatedState.phase === 'first') {
      console.log('Executing LinkedIn action');
      await executeAction('linkedin');
    } else if (updatedState.phase === 'second') {
      console.log('Executing Pizza action');
      await executeAction('pizza');
    } else if (updatedState.phase === 'third') {
      console.log('Executing Thagent action');
      await executeAction('thagent');
    }
  }, [chatState.phase]);

  const executeAction = useCallback(async (actionType: string) => {
    console.log('executeAction called with:', actionType);
    try {
      let task: Task;
      
      switch (actionType) {
        case 'linkedin':
          // Create the task in the actions panel
          task = await chatFlow.executeLinkedInTask();
          
          // Call the LinkedIn API to get the actual profiles
          try {
            const response = await fetch('/api/mock/linkedin');
            const data = await response.json();
            
            if (data.success && data.profiles) {
              // Update the task with the real profiles data
              const linkedinTask = chatFlow.getState().tasks.find(t => t.id === task.id);
              if (linkedinTask) {
                // Add profiles as additional data to the task
                (linkedinTask as any).profiles = data.profiles;
                chatFlow.notify();
              }
            }
          } catch (error) {
            console.error('Failed to fetch LinkedIn profiles:', error);
          }
          
          // Add agent step messages to chat for LinkedIn task
          const linkedinAgentStepMessages = [
            "Using MCP Server: search_linkedin()",
            "Scanning LinkedIn profiles for engineers... 🔍",
            "Analyzing compatibility scores... 💕",
            "Preparing WhatsApp messages... 📱"
          ];
          
          // Add each agent step as a chat message and update task steps
          for (let i = 0; i < linkedinAgentStepMessages.length; i++) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Update the task step in the actions panel
            await chatFlow.executeLinkedInStep(i);
            
            // Add the step message to chat
            const stepMessage: ChatMessage = {
              id: `linkedin-step-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 9)}`,
              text: linkedinAgentStepMessages[i],
              sender: 'labubu',
              timestamp: new Date()
            };
            setMessages(prev => [...prev, stepMessage]);
            
            // Speak the step message
            try {
              await voiceManager.speakText(linkedinAgentStepMessages[i]);
            } catch (error) {
              console.error('Failed to speak step message:', error);
            }
          }
          
          // Complete the task
          await chatFlow.completeLinkedInTask();
          break;
        case 'pizza':
          // Create the task in the actions panel
          task = await chatFlow.executePizzaTask();
          
          // Call the Manus API to get the actual cart URL
          try {
            const response = await fetch('/api/mock/order');
            const data = await response.json();
            
            if (data.success && data.cartUrl) {
              // Update the task with the real cart URL
              const pizzaTask = chatFlow.getState().tasks.find(t => t.id === task.id);
              if (pizzaTask) {
                pizzaTask.externalLink = data.cartUrl;
                pizzaTask.screenshots = data.screenshots || pizzaTask.screenshots;
                chatFlow.notify();
              }
            }
          } catch (error) {
            console.error('Failed to fetch pizza order data:', error);
          }
          
          // Complete the pizza task
          await chatFlow.completePizzaTask();
          break;
        case 'thagent':
          // Create the task in the actions panel
          task = await chatFlow.executeThagentTask();
          
          // Call the Thagent API to get the actual X posts
          try {
            const response = await fetch('/api/mock/thagent');
            const data = await response.json();
            
            if (data.success && data.posts) {
              // Update the task with the real posts data
              const thagentTask = chatFlow.getState().tasks.find(t => t.id === task.id);
              if (thagentTask) {
                // Add posts as additional data to the task
                (thagentTask as any).posts = data.posts;
                chatFlow.notify();
              }
            }
          } catch (error) {
            console.error('Failed to fetch X posts:', error);
          }
          
          // Add agent step messages to chat for thagent task
          const agentStepMessages = [
            "Using MCP Server: search_x()",
            "Ooh, let me find the juiciest posts! 🔍",
            "Found some absolutely WILD content! Mom's gonna love this! 😂",
            "Here are the most hilarious posts I found! 🤣"
          ];
          
          // Add each agent step as a chat message and update task steps
          for (let i = 0; i < agentStepMessages.length; i++) {
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Update the task step in the actions panel
            await chatFlow.executeThagentStep(i);
            
            // Add the step message to chat
            const stepMessage: ChatMessage = {
              id: `thagent-step-${Date.now()}-${i}-${Math.random().toString(36).substr(2, 9)}`,
              text: agentStepMessages[i],
              sender: 'labubu',
              timestamp: new Date()
            };
            setMessages(prev => [...prev, stepMessage]);
            
            // Speak the step message
            try {
              await voiceManager.speakText(agentStepMessages[i]);
            } catch (error) {
              console.error('Failed to speak step message:', error);
            }
          }
          
          // Complete the task
          await chatFlow.completeThagentTask();
          break;
        default:
          return;
      }
    } catch (error) {
      console.error('Failed to execute task:', error);
    }
  }, []);

  // Removed handleCancelAction - no confirmation needed

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(inputValue);
      setInputValue('');
    }
  }, [inputValue, handleSendMessage]);

  const handleMicrophoneClick = useCallback(() => {
    if (!recognition) {
      console.error('Speech recognition not available');
      return;
    }

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      recognition.start();
    }
  }, [recognition, isListening]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K to focus input
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        const input = document.querySelector('input[type="text"]') as HTMLInputElement;
        if (input) {
          input.focus();
        }
      }
      
      // M to toggle mic
      if (e.key === 'm' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const activeElement = document.activeElement;
        if (activeElement?.tagName !== 'INPUT' && activeElement?.tagName !== 'TEXTAREA') {
          e.preventDefault();
          handleMicrophoneClick();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleMicrophoneClick]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  }, []);

  const handleSendClick = useCallback(() => {
    handleSendMessage(inputValue);
    setInputValue('');
  }, [inputValue, handleSendMessage]);

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-purple-100 via-blue-50 to-pink-100">
      {/* Screen reader announcements */}
      <div 
        aria-live="polite" 
        aria-atomic="true" 
        className="sr-only"
      >
        {announcement}
      </div>
      {/* Top Bar */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-800">Labubu Chat</h1>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
              <span className="text-sm text-gray-600">Live Mode</span>
            </div>
            <button className="px-3 py-1 bg-blue-200 text-blue-700 rounded-lg text-sm hover:bg-blue-300 transition-colors">
              Real Actions: ON
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Labubu Avatar - Left Side */}
        <motion.div
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-80 bg-white/60 backdrop-blur-sm border-r border-gray-200 flex items-center justify-center"
        >
          <LabubuAvatar
            isSpeaking={audioAnalysis.isSpeaking}
            mouthState={audioAnalysis.mouthState}
            className="w-64 h-64"
          />
        </motion.div>

        {/* Chat - Center */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex-1 flex flex-col"
        >
          <Chat
            messages={messages}
            isProcessing={chatState.isProcessing}
          />
          
          {/* Custom Input Area */}
          <div className="p-4 border-t border-gray-200 bg-white/80 backdrop-blur-sm">
            <div className="flex space-x-2">
              <input
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onKeyPress={handleKeyPress}
                placeholder="Type a message..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500"
                disabled={chatState.isProcessing}
                aria-label="Message input"
                aria-describedby="input-help"
              />
              <button
                onClick={handleSendClick}
                disabled={chatState.isProcessing || !inputValue.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                aria-label="Send message"
              >
                Send
              </button>
              <button 
                onClick={handleMicrophoneClick}
                disabled={!recognition || chatState.isProcessing}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  isListening 
                    ? 'bg-red-500 text-white hover:bg-red-600' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                } disabled:opacity-50 disabled:cursor-not-allowed`}
                aria-label={isListening ? "Stop listening" : "Start voice input"}
              >
                {isListening ? '🎤' : '🎙️'}
              </button>
            </div>
            <div id="input-help" className="mt-2 text-xs text-gray-500">
              Press Enter to send • Cmd/Ctrl+K to focus • M to toggle mic • Click 🎙️ to speak
            </div>
          </div>
        </motion.div>

        {/* Actions Panel - Right Side */}
        <motion.div
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="w-96 h-full flex flex-col"
        >
          <ActionsPanel tasks={chatState.tasks} className="flex-1" />
        </motion.div>
      </div>

      {/* Confirmation Modal Removed - Actions execute immediately */}
    </div>
  );
}