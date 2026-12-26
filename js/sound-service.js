/**
 * DULIGO - Sound & Speech Synthesis Service
 * Provides procedural audio effects via Web Audio API
 * and native language pronunciation via Web Speech Synthesis API
 */

class SoundService {
  constructor() {
    this.audioCtx = null;
    this.soundEnabled = true;
    this.speechEnabled = true;
    this.synth = window.speechSynthesis || null;
    this.availableVoices = [];

    if (this.synth) {
      this.loadVoices();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  initAudioContext() {
    if (!this.audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  loadVoices() {
    if (!this.synth) return;
    this.availableVoices = this.synth.getVoices();
  }

  /**
   * Play procedural sound effect using Web Audio API oscillators
   */
  play(type) {
    if (!this.soundEnabled) return;
    try {
      this.initAudioContext();
      if (!this.audioCtx) return;

      const now = this.audioCtx.currentTime;

      switch (type) {
        case 'correct':
          // Iconic Duolingo ascending chime (C5 - E5 - G5 - C6)
          this.playToneSequence([
            { freq: 523.25, time: 0, dur: 0.1 },
            { freq: 659.25, time: 0.08, dur: 0.1 },
            { freq: 783.99, time: 0.16, dur: 0.12 },
            { freq: 1046.50, time: 0.26, dur: 0.28 }
          ], 'sine', 0.25);
          break;

        case 'wrong':
          // Soft disappointed thud (D3 descending to A2)
          this.playToneSequence([
            { freq: 220, time: 0, dur: 0.14 },
            { freq: 164.81, time: 0.12, dur: 0.24 }
          ], 'triangle', 0.3);
          break;

        case 'pop':
          // Light bubble tap pop
          this.playTone(880, 0.04, 'sine', 0.15);
          break;

        case 'streak':
          // Energetic fiery whoosh
          this.playToneSequence([
            { freq: 440, time: 0, dur: 0.08 },
            { freq: 659.25, time: 0.07, dur: 0.08 },
            { freq: 880, time: 0.14, dur: 0.22 }
          ], 'triangle', 0.25);
          break;

        case 'complete':
          // Victory fanfare
          this.playToneSequence([
            { freq: 523.25, time: 0, dur: 0.12 },
            { freq: 659.25, time: 0.12, dur: 0.12 },
            { freq: 783.99, time: 0.24, dur: 0.15 },
            { freq: 1046.50, time: 0.40, dur: 0.45 }
          ], 'sine', 0.3);
          break;
      }
    } catch (e) {
      console.warn("Web Audio API not supported or blocked:", e);
    }
  }

  playTone(freq, duration, type = 'sine', volume = 0.2) {
    if (!this.audioCtx) return;
    const osc = this.audioCtx.createOscillator();
    const gain = this.audioCtx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);

    gain.gain.setValueAtTime(volume, this.audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.audioCtx.destination);

    osc.start();
    osc.stop(this.audioCtx.currentTime + duration);
  }

  playToneSequence(notes, type = 'sine', maxVol = 0.2) {
    if (!this.audioCtx) return;
    const startTime = this.audioCtx.currentTime;

    notes.forEach(note => {
      const osc = this.audioCtx.createOscillator();
      const gain = this.audioCtx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(note.freq, startTime + note.time);

      gain.gain.setValueAtTime(maxVol, startTime + note.time);
      gain.gain.exponentialRampToValueAtTime(0.0001, startTime + note.time + note.dur);

      osc.connect(gain);
      gain.connect(this.audioCtx.destination);

      osc.start(startTime + note.time);
      osc.stop(startTime + note.time + note.dur);
    });
  }

  /**
   * Speak a foreign word/sentence using Web Speech Synthesis API
   * @param {string} text - The sentence to speak
   * @param {string} langCode - Language code e.g. 'es-ES', 'fr-FR', 'de-DE'
   * @param {number} rate - Speech speed (1.0 for normal, 0.65 for turtle mode)
   */
  speak(text, langCode = 'es-ES', rate = 0.9) {
    if (!this.speechEnabled || !this.synth) return;

    try {
      this.synth.cancel(); // Stop any pending speech

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langCode;
      utterance.rate = rate;
      utterance.pitch = 1.0;

      // Try finding a matching native voice
      if (this.availableVoices.length > 0) {
        const langPrefix = langCode.split('-')[0].toLowerCase();
        const matchedVoice = this.availableVoices.find(v => 
          v.lang.toLowerCase().startsWith(langPrefix)
        );
        if (matchedVoice) {
          utterance.voice = matchedVoice;
        }
      }

      this.synth.speak(utterance);
    } catch (e) {
      console.warn("Speech synthesis error:", e);
    }
  }
}

// Global SoundService singleton
window.soundService = new SoundService();
