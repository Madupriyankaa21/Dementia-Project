// Web Speech API Integration with Language Fallback and Safety Guardrails

export class SpeechService {
  private static instance: SpeechService;
  private synth: SpeechSynthesis | null = null;
  private isEnabled: boolean = true;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  private constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public static getInstance(): SpeechService {
    if (!SpeechService.instance) {
      SpeechService.instance = new SpeechService();
    }
    return SpeechService.instance;
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (!enabled) {
      this.stop();
    }
  }

  public isSupported(): boolean {
    return this.synth !== null;
  }

  public speak(text: string, langCode: string = 'en', rate: number = 0.95): Promise<void> {
    return new Promise((resolve) => {
      if (!this.synth || !this.isEnabled || !text.trim()) {
        resolve();
        return;
      }

      this.stop();

      const utterance = new SpeechSynthesisUtterance(text);
      this.currentUtterance = utterance;

      // Select appropriate voice if available
      const voices = this.synth.getVoices();
      let matchedVoice = null;

      if (langCode === 'as') {
        // Assamese or Bengali / Indian accent fallback
        matchedVoice = voices.find(v => v.lang.startsWith('as') || v.lang.startsWith('bn-IN') || v.lang.startsWith('hi-IN'));
      } else if (langCode === 'mni') {
        matchedVoice = voices.find(v => v.lang.startsWith('mni') || v.lang.startsWith('hi-IN'));
      } else if (langCode === 'kha') {
        matchedVoice = voices.find(v => v.lang.startsWith('en-IN') || v.lang.startsWith('en-GB'));
      } else {
        matchedVoice = voices.find(v => v.lang.startsWith('en-IN') || v.lang.startsWith('en'));
      }

      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.rate = Math.max(0.7, Math.min(1.2, rate));
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      utterance.onend = () => {
        this.currentUtterance = null;
        resolve();
      };

      utterance.onerror = () => {
        this.currentUtterance = null;
        resolve();
      };

      try {
        this.synth.speak(utterance);
      } catch (e) {
        console.warn('Speech synthesis error:', e);
        resolve();
      }
    });
  }

  public stop() {
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch (e) {
        // Safe catch for browser quirk
      }
    }
    this.currentUtterance = null;
  }
}

export const speechService = SpeechService.getInstance();
