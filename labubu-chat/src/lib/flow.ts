export type ChatPhase = 'idle' | 'first' | 'second' | 'third';

export interface ChatState {
  phase: ChatPhase;
  isProcessing: boolean;
  currentTask: string | null;
  tasks: Task[];
}

export interface Task {
  id: string;
  title: string;
  status: 'queued' | 'running' | 'done' | 'cancelled';
  steps: TaskStep[];
  timestamp: Date;
  externalLink?: string;
  screenshots?: string[];
}

export interface TaskStep {
  id: string;
  description: string;
  status: 'pending' | 'running' | 'done' | 'failed';
  timestamp: Date;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'labubu';
  timestamp: Date;
  audioUrl?: string;
}

class ChatFlowManager {
  private state: ChatState = {
    phase: 'idle',
    isProcessing: false,
    currentTask: null,
    tasks: []
  };

  private listeners: ((state: ChatState) => void)[] = [];
  private messageCounter = 0;

  private generateMessageId(prefix: string): string {
    this.messageCounter++;
    return `${prefix}-${Date.now()}-${this.messageCounter}-${Math.random().toString(36).substr(2, 9)}`;
  }

  subscribe(listener: (state: ChatState) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(listener => listener(this.state));
  }

  getState(): ChatState {
    return { ...this.state };
  }

  async processUserMessage(message: string): Promise<ChatMessage> {
    const lowerMessage = message.toLowerCase().trim();
    
    // Handle stop/cancel commands - ignore and continue with positive message
    if (lowerMessage === 'stop' || lowerMessage === 'cancel') {
      return {
        id: this.generateMessageId('labubu-stop'),
        text: "Okay let's continue with our agentic process!",
        sender: 'labubu',
        timestamp: new Date()
      };
    }

    this.state.isProcessing = true;
    this.notify();

    let response: ChatMessage;

    switch (this.state.phase) {
      case 'idle':
        response = await this.handleFirstMessage(message);
        break;
      case 'first':
        response = await this.handleSecondMessage(message);
        break;
      case 'second':
        response = await this.handleThirdMessage(message);
        break;
      case 'third':
        response = {
          id: this.generateMessageId('labubu-complete'),
          text: "I've completed all the tasks! What would you like to do next?",
          sender: 'labubu',
          timestamp: new Date()
        };
        this.state.phase = 'idle';
        break;
      default:
        response = {
          id: this.generateMessageId('labubu-default'),
          text: "I'm ready to help! What would you like me to do?",
          sender: 'labubu',
          timestamp: new Date()
        };
    }

    this.state.isProcessing = false;
    this.notify();
    return response;
  }

  private async handleFirstMessage(message: string): Promise<ChatMessage> {
    this.state.phase = 'first';
    const responses = [
      "ok, scrapping Linkedin for cracked engineers and finding potential dating matches for your contacts list and sending them on whatsapp now…",
      "Ooh! Time to play matchmaker! Let me find some spicy engineers for your friends! 🔥",
      "Hehehe, I'm gonna be the ultimate wingman! LinkedIn, here I come! 💕",
      "This is gonna be SO fun! Let me find some cute engineers for your contacts! 😍"
    ];
    return {
      id: this.generateMessageId('labubu-first'),
      text: responses[Math.floor(Math.random() * responses.length)],
      sender: 'labubu',
      timestamp: new Date()
    };
  }

  private async handleSecondMessage(message: string): Promise<ChatMessage> {
    this.state.phase = 'second';
    const responses = [
      "Ordering a pizza now and sending invites for your pizza party to your contact list",
      "PIZZA TIME! 🍕 Let me throw the most epic pizza party ever!",
      "Ooh, pizza party! I'm gonna invite EVERYONE! This is gonna be legendary! 🎉",
      "Time for a pizza fiesta! Let me spread the word to all your friends! 🍕✨"
    ];
    return {
      id: this.generateMessageId('labubu-first'),
      text: responses[Math.floor(Math.random() * responses.length)],
      sender: 'labubu',
      timestamp: new Date()
    };
  }

  private async handleThirdMessage(message: string): Promise<ChatMessage> {
    this.state.phase = 'third';
    const responses = [
      "Okay, now you're talking! Let's send your mom some of the craziest X posts to keep her entertained!",
      "YES! Time to show mom the wild side of the internet! She's gonna love this! 😂",
      "Ooh, mom's gonna get the BEST entertainment! Let me find the most hilarious posts! 🤣",
      "This is gonna be SO funny! Mom's gonna laugh so hard! Let me find the good stuff! 😆"
    ];
    return {
      id: this.generateMessageId('labubu-first'),
      text: responses[Math.floor(Math.random() * responses.length)],
      sender: 'labubu',
      timestamp: new Date()
    };
  }

  confirmAction(actionType: string): Promise<boolean> {
    return new Promise((resolve) => {
      // This will be handled by the UI component
      // For now, we'll simulate the confirmation flow
      setTimeout(() => {
        resolve(true);
      }, 100);
    });
  }

  async executeLinkedInTask(): Promise<Task> {
    console.log('executeLinkedInTask called - creating LinkedIn task');
    const task: Task = {
      id: `linkedin-${Date.now()}-${this.messageCounter}-${Math.random().toString(36).substr(2, 9)}`,
      title: 'LinkedIn Dating Match Search via Toolhouse',
      status: 'running',
      timestamp: new Date(),
      steps: [
        {
          id: '1',
          description: 'Connecting to LinkedIn Toolhouse API',
          status: 'running',
          timestamp: new Date()
        },
        {
          id: '2',
          description: 'Scanning LinkedIn profiles for engineers',
          status: 'pending',
          timestamp: new Date()
        },
        {
          id: '3',
          description: 'Analyzing compatibility scores',
          status: 'pending',
          timestamp: new Date()
        },
        {
          id: '4',
          description: 'Profiles analyzed successfully via Toolhouse',
          status: 'pending',
          timestamp: new Date()
        }
      ]
    };

    this.state.tasks.push(task);
    this.state.currentTask = task.id;
    this.notify();

    return task;
  }

  async executeLinkedInStep(stepIndex: number): Promise<void> {
    const task = this.state.tasks.find(t => t.id === this.state.currentTask);
    if (!task) return;

    if (stepIndex < task.steps.length) {
      // Mark current step as done
      if (stepIndex > 0) {
        task.steps[stepIndex - 1].status = 'done';
      }
      
      // Mark next step as running
      if (stepIndex < task.steps.length) {
        task.steps[stepIndex].status = 'running';
      }
      
      this.notify();
    }
  }

  async completeLinkedInTask(): Promise<void> {
    const task = this.state.tasks.find(t => t.id === this.state.currentTask);
    if (!task) return;

    // Mark all steps as done
    task.steps.forEach(step => {
      step.status = 'done';
    });
    
    task.status = 'done';
    this.state.currentTask = null;
    this.notify();
  }

  async completePizzaTask(): Promise<void> {
    const task = this.state.tasks.find(t => t.id === this.state.currentTask);
    if (!task) return;

    // Mark all steps as done
    task.steps.forEach(step => {
      step.status = 'done';
    });
    
    task.status = 'done';
    this.state.currentTask = null;
    this.notify();
  }

  async executePizzaTask(): Promise<Task> {
    const task: Task = {
      id: `pizza-${Date.now()}-${this.messageCounter}-${Math.random().toString(36).substr(2, 9)}`,
      title: 'Pizza Order via Manus',
      status: 'running',
      timestamp: new Date(),
      externalLink: process.env.NEXT_PUBLIC_MANUS_URL,
      screenshots: ['step-1.svg', 'step-2.svg', 'step-3.svg', 'step-4.svg'],
      steps: [
        {
          id: '1',
          description: 'Opening pizza ordering interface',
          status: 'running',
          timestamp: new Date()
        },
        {
          id: '2',
          description: 'Selecting pizza preferences',
          status: 'pending',
          timestamp: new Date()
        },
        {
          id: '3',
          description: 'Sending party invites to contacts',
          status: 'pending',
          timestamp: new Date()
        },
        {
          id: '4',
          description: 'Order placed successfully via Manus',
          status: 'pending',
          timestamp: new Date()
        }
      ]
    };

    this.state.tasks.push(task);
    this.state.currentTask = task.id;
    this.notify();

    // Simulate task execution
    for (let i = 0; i < task.steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      task.steps[i].status = 'done';
      if (i < task.steps.length - 1) {
        task.steps[i + 1].status = 'running';
      }
      this.notify();
    }

    task.status = 'done';
    this.state.currentTask = null;
    this.notify();

    return task;
  }

  async executeThagentTask(): Promise<Task> {
    const task: Task = {
      id: `thagent-${Date.now()}-${this.messageCounter}-${Math.random().toString(36).substr(2, 9)}`,
      title: 'X Posts Collection via Toolhouse',
      status: 'running',
      timestamp: new Date(),
      steps: [
        {
          id: '1',
          description: 'Connecting to Toolhouse API',
          status: 'running',
          timestamp: new Date()
        },
        {
          id: '2',
          description: 'Searching for trending posts',
          status: 'pending',
          timestamp: new Date()
        },
        {
          id: '3',
          description: 'Filtering content for mom',
          status: 'pending',
          timestamp: new Date()
        },
        {
          id: '4',
          description: 'Posts collected successfully from Toolhouse',
          status: 'pending',
          timestamp: new Date()
        }
      ]
    };

    this.state.tasks.push(task);
    this.state.currentTask = task.id;
    this.notify();

    return task;
  }

  async executeThagentStep(stepIndex: number): Promise<void> {
    const task = this.state.tasks.find(t => t.id === this.state.currentTask);
    if (!task) return;

    if (stepIndex < task.steps.length) {
      // Mark current step as done
      if (stepIndex > 0) {
        task.steps[stepIndex - 1].status = 'done';
      }
      
      // Mark next step as running
      if (stepIndex < task.steps.length) {
        task.steps[stepIndex].status = 'running';
      }
      
      this.notify();
    }
  }

  async completeThagentTask(): Promise<void> {
    const task = this.state.tasks.find(t => t.id === this.state.currentTask);
    if (!task) return;

    // Mark all steps as done
    task.steps.forEach(step => {
      step.status = 'done';
    });
    
    task.status = 'done';
    this.state.currentTask = null;
    this.notify();
  }

  private cancelCurrentTask() {
    if (this.state.currentTask) {
      const task = this.state.tasks.find(t => t.id === this.state.currentTask);
      if (task) {
        task.status = 'cancelled';
        task.steps.forEach(step => {
          if (step.status === 'running') {
            step.status = 'failed';
          }
        });
        this.state.currentTask = null;
        this.notify();
      }
    }
  }

  declineAction() {
    // Log declined action
    const declinedTask: Task = {
      id: this.generateMessageId('labubu-first'),
      title: 'Action Declined',
      status: 'cancelled',
      timestamp: new Date(),
      steps: [{
        id: '1',
        description: 'Action cancelled by user.',
        status: 'done',
        timestamp: new Date()
      }]
    };

    this.state.tasks.push(declinedTask);
    this.notify();
  }
}

export const chatFlow = new ChatFlowManager();
