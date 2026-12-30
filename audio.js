/**
 * HIBESTIE — Web Audio API Engine & Dual-Track Crossfade Music Player
 *
 * Plays user-supplied MP3 tracks when dropped into /audio/.
 * If an MP3 is missing or fails to load, seamlessly falls back to a warm,
 * gentle Web Audio API ambient melody so the Mixtape always sounds lovely!
 */

class BestieAudioEngine {
  constructor(musicConfig) {
    this.config = musicConfig || {};
    this.ctx = null;
    this.isMuted = false;
    this.isPlaying = false;
    this.activeSlot = "happy";
    this.usingFallback = false;
    this.fallbackTimer = null;
    this.stepIndex = 0;

    // Two dedicated <audio> elements for smooth crossfading
    this.players = {};
    this.availability = {};

    Object.entries(this.config).forEach(([slot, track]) => {
      const audio = new Audio();
      audio.src = track.src;
      audio.loop = true;
      audio.preload = "metadata";
      audio.volume = 0;

      this.availability[slot] = true;
      audio.addEventListener("error", () => {
        this.availability[slot] = false;
        if (this.isPlaying && this.activeSlot === slot) {
          this.startAmbientFallback(slot);
        }
      });
      this.players[slot] = audio;
    });

    this.onStateChange = null;
  }

  ensureContext() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  getActiveTrack() {
    return this.config[this.activeSlot] || { title: "Bestie Mixtape", subtitle: "Ambient Chimes" };
  }

  emit() {
    if (typeof this.onStateChange === "function") {
      this.onStateChange({
        isPlaying: this.isPlaying,
        isMuted: this.isMuted,
        slot: this.activeSlot,
        track: this.getActiveTrack(),
        usingFallback: this.usingFallback
      });
    }
  }

  async playSlot(slot) {
    if (!this.config[slot]) return;
    const prevSlot = this.activeSlot;
    this.activeSlot = slot;

    if (!this.isPlaying) {
      this.emit();
      return;
    }

    if (prevSlot !== slot) {
      this.fadeOut(prevSlot);
    }
    this.stopAmbientFallback();

    const target = this.players[slot];
    if (target && this.availability[slot]) {
      try {
        await target.play();
        this.usingFallback = false;
        this.fadeIn(slot, 0.55);
      } catch {
        // Autoplay blocked or file missing — fall back gently
        this.startAmbientFallback(slot);
      }
    } else {
      this.startAmbientFallback(slot);
    }
    this.emit();
  }

  async togglePlay() {
    this.ensureContext();
    if (this.isPlaying) {
      this.isPlaying = false;
      this.stopAmbientFallback();
      Object.keys(this.players).forEach((k) => {
        this.players[k].pause();
      });
      this.playClick();
    } else {
      this.isPlaying = true;
      this.isMuted = false;
      await this.playSlot(this.activeSlot);
      this.playSparkle();
    }
    this.emit();
  }

  setSlotForScene(slot) {
    if (!slot || slot === this.activeSlot) return;
    // Keep music playing seamlessly without restarting if both slots share the same file
    if (this.isPlaying && this.config[slot]?.src && this.config[slot].src === this.config[this.activeSlot]?.src) {
      return;
    }
    if (this.isPlaying) {
      this.playSlot(slot);
    } else {
      this.activeSlot = slot;
      this.emit();
    }
  }

  fadeIn(slot, targetVol = 0.55) {
    const audio = this.players[slot];
    if (!audio) return;
    clearInterval(audio._fadeTimer);
    audio._fadeTimer = setInterval(() => {
      if (this.isMuted || !this.isPlaying || this.activeSlot !== slot) {
        clearInterval(audio._fadeTimer);
        return;
      }
      const next = Math.min(targetVol, audio.volume + 0.04);
      audio.volume = next;
      if (next >= targetVol) clearInterval(audio._fadeTimer);
    }, 55);
  }

  fadeOut(slot) {
    const audio = this.players[slot];
    if (!audio) return;
    clearInterval(audio._fadeTimer);
    audio._fadeTimer = setInterval(() => {
      const next = Math.max(0, audio.volume - 0.06);
      audio.volume = next;
      if (next <= 0) {
        audio.pause();
        clearInterval(audio._fadeTimer);
      }
    }, 50);
  }

  /* ── Gentle Ambient Music-Box Fallback (Web Audio API) ── */
  startAmbientFallback(slot) {
    this.stopAmbientFallback();
    this.usingFallback = true;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Warm pentatonic flute-ish notes for happy; dreamy wistful chord progression for emotional
    const happyNotes = [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 440.0];
    const emoNotes = [392.0, 493.88, 587.33, 440.0, 349.23, 440.0, 523.25, 392.0];
    const scale = slot === "emotional" ? emoNotes : happyNotes;
    const intervalMs = slot === "emotional" ? 860 : 620;

    const triggerNote = () => {
      if (!this.isPlaying || this.isMuted) return;
      const now = ctx.currentTime;
      const freq = scale[this.stepIndex % scale.length];
      this.stepIndex += 1;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = slot === "emotional" ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(slot === "emotional" ? 0.032 : 0.028, now + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + intervalMs / 1000 * 1.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + intervalMs / 1000 * 1.5);
    };

    triggerNote();
    this.fallbackTimer = setInterval(triggerNote, intervalMs);
    this.emit();
  }

  stopAmbientFallback() {
    if (this.fallbackTimer) {
      clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
  }

  /* ── Micro-Interaction Sound Effects ── */
  playTone(freq, duration = 0.14, type = "sine", peak = 0.06, slideTo = null) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(540, 0.07, "triangle", 0.045, 420);
  }

  playSwipe() {
    this.playTone(300, 0.11, "sine", 0.03, 520);
  }

  playHotspot() {
    this.playTone(659.25, 0.16, "sine", 0.055);
    setTimeout(() => this.playTone(880, 0.22, "sine", 0.048), 75);
  }

  playSparkle() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.24, "sine", 0.042), idx * 65);
    });
  }

  playCatch() {
    this.playTone(720, 0.1, "triangle", 0.06, 980);
  }

  playOops() {
    this.playTone(210, 0.2, "sawtooth", 0.035, 130);
  }

  playHug() {
    const chord = [440, 554.37, 659.25, 880];
    chord.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.45, "sine", 0.04), i * 55);
    });
  }
}

window.BestieAudioEngine = BestieAudioEngine;
