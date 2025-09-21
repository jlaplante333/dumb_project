import { Vapi } from '@vapi-ai/web';

export interface VoiceConfig {
  apiKey: string;
}

export interface AudioAnalysis {
  amplitude: number;
  isSpeaking: boolean;
  mouthState: 'closed' | 'small-open' | 'wide-open';
}

class VoiceManager {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private audioSource: MediaElementAudioSourceNode | null = null;
  private animationFrameId: number | null = null;
  private listeners: ((analysis: AudioAnalysis) => void)[] = [];
  private config: VoiceConfig | null = null;
  private vapi: Vapi | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.initializeAudioContext();
    }
  }

  private async initializeAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.error('Failed to initialize audio context:', error);
    }
  }

  setConfig(config: VoiceConfig) {
    this.config = config;
    if (typeof window !== 'undefined' && config.apiKey) {
      this.vapi = new Vapi(config.apiKey);
    }
  }

  async generateTTS(text: string): Promise<string> {
    if (!this.config) {
      throw new Error('Voice configuration not set');
    }

    try {
      // For now, we'll use a simple text-to-speech approach
      // In a real implementation, you'd use Vapi's TTS capabilities
      const response = await fetch('/api/voice/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error(`TTS API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.url;
    } catch (error) {
      console.error('TTS generation failed:', error);
      throw error;
    }
  }

  async playAudio(audioUrl: string): Promise<void> {
    if (!this.audioContext) {
      await this.initializeAudioContext();
    }

    return new Promise((resolve, reject) => {
      const audio = new Audio(audioUrl);
      
      audio.addEventListener('canplaythrough', () => {
        if (this.audioContext && this.audioContext.state === 'suspended') {
          this.audioContext.resume();
        }
      });

      audio.addEventListener('ended', () => {
        this.stopAnalysis();
        resolve();
      });

      audio.addEventListener('error', (error) => {
        this.stopAnalysis();
        reject(error);
      });

      // Connect audio to analyser for lip-sync
      this.connectAudioToAnalyser(audio);
      
      // Start analysis
      this.startAnalysis();
      
      // Play audio
      audio.play().catch(reject);
    });
  }

  private connectAudioToAnalyser(audio: HTMLAudioElement) {
    if (!this.audioContext) return;

    try {
      // Disconnect previous source if exists
      if (this.audioSource) {
        this.audioSource.disconnect();
      }

      // Create new source and analyser
      this.audioSource = this.audioContext.createMediaElementSource(audio);
      this.analyser = this.audioContext.createAnalyser();
      
      // Configure analyser
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.8;
      
      // Connect audio graph
      this.audioSource.connect(this.analyser);
      this.analyser.connect(this.audioContext.destination);
    } catch (error) {
      console.error('Failed to connect audio to analyser:', error);
    }
  }

  private startAnalysis() {
    if (!this.analyser) return;

    const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
    let lastAmplitude = 0;
    const hysteresis = 0.1; // Prevent jitter

    const analyze = () => {
      if (!this.analyser) return;

      this.analyser.getByteFrequencyData(dataArray);
      
      // Calculate RMS amplitude
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        sum += dataArray[i] * dataArray[i];
      }
      const rms = Math.sqrt(sum / dataArray.length) / 255;
      
      // Apply hysteresis to prevent jitter
      let amplitude = rms;
      if (Math.abs(rms - lastAmplitude) < hysteresis) {
        amplitude = lastAmplitude;
      }
      lastAmplitude = amplitude;

      // Determine mouth state based on amplitude
      let mouthState: 'closed' | 'small-open' | 'wide-open' = 'closed';
      if (amplitude > 0.3) {
        mouthState = 'wide-open';
      } else if (amplitude > 0.1) {
        mouthState = 'small-open';
      }

      const analysis: AudioAnalysis = {
        amplitude,
        isSpeaking: amplitude > 0.05,
        mouthState
      };

      this.notifyListeners(analysis);
      this.animationFrameId = requestAnimationFrame(analyze);
    };

    this.animationFrameId = requestAnimationFrame(analyze);
  }

  private stopAnalysis() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }

    // Notify that speaking has stopped
    const analysis: AudioAnalysis = {
      amplitude: 0,
      isSpeaking: false,
      mouthState: 'closed'
    };
    this.notifyListeners(analysis);
  }

  subscribe(listener: (analysis: AudioAnalysis) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners(analysis: AudioAnalysis) {
    this.listeners.forEach(listener => listener(analysis));
  }

  async speakText(text: string): Promise<void> {
    try {
      // First try to use Vapi TTS for anime character voice
      try {
        const response = await fetch('/api/voice/tts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ text }),
        });

        if (response.ok) {
          const data = await response.json();
          
          if (data.provider === 'vapi' && data.url) {
            console.log(`Using Vapi voice: ${data.voice}`);
            await this.playAudio(data.url);
            return;
          } else if (data.fallback && data.utterance) {
            console.log(`Using fallback voice: ${data.voice}`);
            // Use the fallback utterance settings
            await this.speakWithBrowserSynthesis(text, data.utterance);
            return;
          }
        }
      } catch (vapiError) {
        console.error('Vapi TTS failed, using browser fallback:', vapiError);
      }

      // Fallback to browser speech synthesis with cute voice
      await this.speakWithBrowserSynthesis(text);
    } catch (error) {
      console.error('Failed to speak text:', error);
      throw error;
    }
  }

  private async speakWithBrowserSynthesis(text: string, utteranceConfig?: any): Promise<void> {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Use provided config or default cute settings
      utterance.rate = utteranceConfig?.rate || 0.8; // Slightly faster for more energetic anime voice
      utterance.pitch = utteranceConfig?.pitch || 1.8; // Even higher pitch for more anime-like voice
      utterance.volume = utteranceConfig?.volume || 1;
      
      // Wait for voices to load
      const voices = speechSynthesis.getVoices();
      console.log('Available voices:', voices.map(v => v.name));
      
      let cuteVoice = voices.find(voice => 
        voice.name.toLowerCase().includes('lily') || // Try Lily voice first
        voice.name.toLowerCase().includes('nova') || // Try Nova voice
        voice.name.toLowerCase().includes('allie') || // Try Allie voice
        voice.name.toLowerCase().includes('shimmer') || // Try Shimmer voice
        voice.name.toLowerCase().includes('samantha') || // macOS cute voice
        voice.name.toLowerCase().includes('zira') || // Windows cute voice
        voice.name.toLowerCase().includes('female') || 
        voice.name.toLowerCase().includes('woman') ||
        voice.name.toLowerCase().includes('girl') ||
        voice.name.toLowerCase().includes('baby') || // Try baby voice
        voice.name.toLowerCase().includes('child') // Try child voice
      );
      
      // If voices aren't loaded yet, wait for them
      if (!cuteVoice && voices.length === 0) {
        await new Promise(resolve => {
          const checkVoices = () => {
            const loadedVoices = speechSynthesis.getVoices();
            if (loadedVoices.length > 0) {
              cuteVoice = loadedVoices.find(voice => 
                voice.name.toLowerCase().includes('lily') || // Try Lily voice first
                voice.name.toLowerCase().includes('nova') || // Try Nova voice
                voice.name.toLowerCase().includes('allie') || // Try Allie voice
                voice.name.toLowerCase().includes('shimmer') || // Try Shimmer voice
                voice.name.toLowerCase().includes('samantha') || // macOS cute voice
                voice.name.toLowerCase().includes('zira') || // Windows cute voice
                voice.name.toLowerCase().includes('female') || 
                voice.name.toLowerCase().includes('woman') ||
                voice.name.toLowerCase().includes('girl') ||
                voice.name.toLowerCase().includes('baby') || // Try baby voice
                voice.name.toLowerCase().includes('child') // Try child voice
              );
              resolve(true);
            } else {
              setTimeout(checkVoices, 100);
            }
          };
          checkVoices();
        });
      }
      
      if (cuteVoice) {
        utterance.voice = cuteVoice;
        console.log(`Using cute browser voice: ${cuteVoice.name}`);
      } else {
        console.log('Using default browser voice with cute settings');
      }
      
      this.startSpeakingAnimation();
      
      return new Promise((resolve, reject) => {
        utterance.onend = () => {
          this.stopAnalysis();
          resolve();
        };
        utterance.onerror = (error) => {
          this.stopAnalysis();
          reject(error);
        };
        
        speechSynthesis.speak(utterance);
      });
    } else {
      throw new Error('Speech synthesis not supported');
    }
  }

  private startSpeakingAnimation() {
    // Simulate speaking animation
    const analysis: AudioAnalysis = {
      amplitude: 0.3,
      isSpeaking: true,
      mouthState: 'small-open'
    };
    this.notifyListeners(analysis);
  }

  destroy() {
    this.stopAnalysis();
    if (this.audioSource) {
      this.audioSource.disconnect();
    }
    if (this.audioContext) {
      this.audioContext.close();
    }
  }
}

export const voiceManager = new VoiceManager();
