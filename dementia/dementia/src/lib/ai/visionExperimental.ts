// SmritiNER - Experimental Visual Interaction & Calming Monitor
// Strictly privacy-preserving: disabled by default, requires explicit DPDP consent, stores NO frames or video.

export interface VisionModuleStatus {
  isConfigured: boolean;
  isEnabled: boolean;
  consentGranted: boolean;
  lastInteractionTimestamp: number;
  inactivityThresholdMs: number;
  breakSuggested: boolean;
}

export class ExperimentalVisionService {
  private static instance: ExperimentalVisionService;
  private status: VisionModuleStatus = {
    isConfigured: false, // Clearly reflects local runtime capability per SIH requirements
    isEnabled: false,
    consentGranted: false,
    lastInteractionTimestamp: Date.now(),
    inactivityThresholdMs: 45000, // 45 seconds of no touchscreen interaction triggers gentle prompt
    breakSuggested: false,
  };

  private listeners: ((status: VisionModuleStatus) => void)[] = [];

  private constructor() {}

  public static getInstance(): ExperimentalVisionService {
    if (!ExperimentalVisionService.instance) {
      ExperimentalVisionService.instance = new ExperimentalVisionService();
    }
    return ExperimentalVisionService.instance;
  }

  public getStatus(): VisionModuleStatus {
    return { ...this.status };
  }

  public setConsent(granted: boolean) {
    this.status.consentGranted = granted;
    if (!granted) {
      this.status.isEnabled = false;
    }
    this.notify();
  }

  public setEnabled(enabled: boolean) {
    if (enabled && !this.status.consentGranted) {
      throw new Error('Informed consent required before activating interaction monitoring.');
    }
    this.status.isEnabled = enabled;
    this.notify();
  }

  public recordInteraction() {
    this.status.lastInteractionTimestamp = Date.now();
    if (this.status.breakSuggested) {
      this.status.breakSuggested = false;
      this.notify();
    }
  }

  public checkInactivity(): boolean {
    if (!this.status.isEnabled) return false;
    const elapsed = Date.now() - this.status.lastInteractionTimestamp;
    if (elapsed > this.status.inactivityThresholdMs) {
      this.status.breakSuggested = true;
      this.notify();
      return true;
    }
    return false;
  }

  public dismissBreak() {
    this.status.breakSuggested = false;
    this.status.lastInteractionTimestamp = Date.now();
    this.notify();
  }

  public subscribe(listener: (status: VisionModuleStatus) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach(l => l(this.getStatus()));
  }
}

export const experimentalVision = ExperimentalVisionService.getInstance();
