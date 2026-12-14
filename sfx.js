(function () {
    'use strict';

    const STORAGE_ENABLED = 'portfolio-sfx';
    const STORAGE_VOLUME = 'portfolio-sfx-volume';
    const STORAGE_PROFILE = 'portfolio-sfx-profile';
    const VALID_PROFILES = { gx: true, mechanical: true, minimal: true };

    const HOVER_SELECTORS =
        'a.btn, button.btn, .nav-link, .mobile-nav-link, .filter-tab, .domain-tab, .acc-panel, .stage-proj-btn, .channel-pill, .globe-callout, .rail-link, .identity-link, .bot-action, .quick-link, .social-pill, .social-icon-btn, .icon-btn, .copy-chip, .service-card, .repo-card, .note-card, .cmd-item, .accent-swatch, .profile-pill, .cli-chip';
    const CLICK_SELECTORS =
        'a.btn, button.btn, .nav-link, .mobile-nav-link, .channel-pill, .rail-link, .identity-link, .globe-callout, .footer-links a, .brand';

    let ctx = null;
    let masterGain = null;
    let noiseBuffer = null;
    let enabled = true;
    let volume = 0.65;
    let profile = 'gx';
    let lastHoverTime = 0;
    let lastHoverTarget = null;

    try {
        if (localStorage.getItem(STORAGE_ENABLED) === 'off') enabled = false;
        const savedVol = parseFloat(localStorage.getItem(STORAGE_VOLUME));
        if (!Number.isNaN(savedVol) && savedVol >= 0 && savedVol <= 1) volume = savedVol;
        const savedProfile = localStorage.getItem(STORAGE_PROFILE);
        if (savedProfile && VALID_PROFILES[savedProfile]) profile = savedProfile;
    } catch (e) {
        // Ignore private storage errors
    }

    function ensureContext() {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;

        if (!ctx) {
            ctx = new AudioCtx();

            const compressor = ctx.createDynamicsCompressor();
            compressor.threshold.setValueAtTime(-16, ctx.currentTime);
            compressor.knee.setValueAtTime(18, ctx.currentTime);
            compressor.ratio.setValueAtTime(4, ctx.currentTime);
            compressor.attack.setValueAtTime(0.002, ctx.currentTime);
            compressor.release.setValueAtTime(0.08, ctx.currentTime);

            masterGain = ctx.createGain();
            masterGain.gain.setValueAtTime(volume * 0.85, ctx.currentTime);

            masterGain.connect(compressor);
            compressor.connect(ctx.destination);

            const length = Math.floor(ctx.sampleRate * 0.12);
            noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
            const data = noiseBuffer.getChannelData(0);
            for (let i = 0; i < length; i++) {
                data[i] = Math.random() * 2 - 1;
            }
        }

        if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }

        return ctx;
    }

    function isReady(allowInit) {
        if (!enabled || volume <= 0.005) return false;
        if (allowInit) {
            return Boolean(ensureContext());
        }
        return Boolean(ctx && ctx.state === 'running');
    }

    function playNoiseBurst(startTime, duration, filterFreq, q, gainValue, filterType) {
        if (!ctx || !noiseBuffer || !masterGain) return;
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;

        const filter = ctx.createBiquadFilter();
        filter.type = filterType || 'bandpass';
        filter.frequency.setValueAtTime(filterFreq, startTime);
        filter.Q.setValueAtTime(q || 1.8, startTime);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.0001, startTime);
        gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, gainValue), startTime + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);

        src.start(startTime);
        src.stop(startTime + duration + 0.01);
    }

    function playTone(opts) {
        if (!ctx || !masterGain) return;
        const now = opts.startTime || ctx.currentTime;
        const dur = opts.duration || 0.06;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = opts.type || 'sine';
        osc.frequency.setValueAtTime(opts.freqStart, now);
        if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), now + dur);
        }

        const peak = Math.max(0.0002, opts.gain || 0.12);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(peak, now + (opts.attack || 0.003));
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

        if (opts.filterFreq) {
            const filter = ctx.createBiquadFilter();
            filter.type = opts.filterType || 'lowpass';
            filter.frequency.setValueAtTime(opts.filterFreq, now);
            osc.connect(filter);
            filter.connect(gain);
        } else {
            osc.connect(gain);
        }

        gain.connect(masterGain);
        osc.start(now);
        osc.stop(now + dur + 0.015);
    }

    function notifyUI() {
        const toggleBtn = document.getElementById('sfxToggle');
        if (toggleBtn) {
            toggleBtn.setAttribute('aria-pressed', String(enabled));
            toggleBtn.classList.toggle('is-sfx-on', enabled);
        }

        const powerSwitch = document.getElementById('gxSfxSwitch');
        if (powerSwitch) {
            powerSwitch.setAttribute('aria-checked', String(enabled));
            powerSwitch.classList.toggle('is-on', enabled);
        }

        const volSlider = document.getElementById('gxVolumeSlider');
        const volLabel = document.getElementById('gxVolumeValue');
        if (volSlider) volSlider.value = String(Math.round(volume * 100));
        if (volLabel) volLabel.textContent = `${Math.round(volume * 100)}%`;

        document.querySelectorAll('[data-sfx-profile]').forEach((btn) => {
            const active = btn.dataset.sfxProfile === profile;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
    }

    /* ----------------------------------------------------------------------
       Opera GX-Style Synthesized Sound Engine (Multi-Profile + Volume)
    ---------------------------------------------------------------------- */
    const sfx = {
        isEnabled() {
            return enabled;
        },

        getVolume() {
            return volume;
        },

        getProfile() {
            return profile;
        },

        setVolume(nextVol) {
            const clamped = Math.max(0, Math.min(1, Number(nextVol)));
            if (Number.isNaN(clamped)) return;
            volume = clamped;
            if (masterGain && ctx) {
                masterGain.gain.setTargetAtTime(volume * 0.85, ctx.currentTime, 0.015);
            }
            if (volume > 0 && !enabled) {
                enabled = true;
                try {
                    localStorage.setItem(STORAGE_ENABLED, 'on');
                } catch (e) {}
            }
            try {
                localStorage.setItem(STORAGE_VOLUME, String(volume.toFixed(2)));
            } catch (e) {}
            notifyUI();
        },

        setProfile(nextProfile) {
            if (!VALID_PROFILES[nextProfile]) return;
            profile = nextProfile;
            try {
                localStorage.setItem(STORAGE_PROFILE, profile);
            } catch (e) {}
            notifyUI();
            if (enabled) sfx.tab();
        },

        setEnabled(nextState, silent) {
            const wasEnabled = enabled;
            if (!nextState && wasEnabled && !silent) {
                const c = ensureContext();
                if (c) {
                    playTone({
                        startTime: c.currentTime,
                        type: 'sine',
                        freqStart: 520,
                        freqEnd: 240,
                        duration: 0.075,
                        gain: 0.1
                    });
                }
            }

            enabled = Boolean(nextState);
            try {
                localStorage.setItem(STORAGE_ENABLED, enabled ? 'on' : 'off');
            } catch (e) {}

            if (enabled && !silent) {
                sfx.enableChime();
            }
            notifyUI();
        },

        toggle() {
            sfx.setEnabled(!enabled, false);
            return enabled;
        },

        hover() {
            if (profile === 'minimal' || !isReady(false)) return;
            const nowMs = performance.now();
            if (nowMs - lastHoverTime < 55) return;
            lastHoverTime = nowMs;

            const t = ctx.currentTime;
            if (profile === 'mechanical') {
                playNoiseBurst(t, 0.008, 3600, 3.2, 0.032, 'bandpass');
                return;
            }
            playTone({
                startTime: t,
                type: 'triangle',
                freqStart: 1900,
                freqEnd: 2550,
                duration: 0.026,
                attack: 0.002,
                gain: 0.042
            });
            playNoiseBurst(t, 0.012, 4200, 3.0, 0.025, 'highpass');
        },

        click() {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
            if (profile === 'minimal') {
                playTone({
                    startTime: t,
                    type: 'sine',
                    freqStart: 620,
                    freqEnd: 340,
                    duration: 0.035,
                    attack: 0.002,
                    gain: 0.075
                });
                return;
            }
            if (profile === 'mechanical') {
                playNoiseBurst(t, 0.014, 2900, 2.5, 0.18, 'bandpass');
                playTone({
                    startTime: t,
                    type: 'triangle',
                    freqStart: 360,
                    freqEnd: 130,
                    duration: 0.04,
                    attack: 0.0015,
                    gain: 0.15,
                    filterFreq: 900
                });
                return;
            }
            playNoiseBurst(t, 0.016, 3100, 2.2, 0.16, 'bandpass');
            playTone({
                startTime: t,
                type: 'triangle',
                freqStart: 780,
                freqEnd: 240,
                duration: 0.055,
                attack: 0.002,
                gain: 0.15
            });
            playTone({
                startTime: t + 0.004,
                type: 'sine',
                freqStart: 1720,
                freqEnd: 1320,
                duration: 0.036,
                attack: 0.002,
                gain: 0.045
            });
        },

        type(key) {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
            const jitter = 0.94 + Math.random() * 0.12;
            const scale = profile === 'minimal' ? 0.55 : profile === 'mechanical' ? 1.1 : 1.0;

            if (key === ' ') {
                playNoiseBurst(t, 0.024, 1450 * jitter, 1.4, 0.2 * scale, 'bandpass');
                playTone({
                    startTime: t,
                    type: 'triangle',
                    freqStart: 195 * jitter,
                    freqEnd: 74,
                    duration: 0.058,
                    attack: 0.002,
                    gain: 0.22 * scale,
                    filterFreq: 680
                });
                return;
            }

            if (key === 'Backspace' || key === 'Delete') {
                playNoiseBurst(t, 0.016, 2900 * jitter, 2.6, 0.14 * scale, 'bandpass');
                playTone({
                    startTime: t,
                    type: 'sine',
                    freqStart: 560 * jitter,
                    freqEnd: 210,
                    duration: 0.038,
                    attack: 0.002,
                    gain: 0.12 * scale
                });
                return;
            }

            if (key === 'Enter') {
                playNoiseBurst(t, 0.022, 2300 * jitter, 1.8, 0.22 * scale, 'bandpass');
                playTone({
                    startTime: t,
                    type: 'triangle',
                    freqStart: 280 * jitter,
                    freqEnd: 98,
                    duration: 0.068,
                    attack: 0.002,
                    gain: 0.2 * scale
                });
                if (profile === 'gx') {
                    playTone({
                        startTime: t + 0.012,
                        type: 'sine',
                        freqStart: 920,
                        freqEnd: 1180,
                        duration: 0.05,
                        attack: 0.003,
                        gain: 0.06
                    });
                }
                return;
            }

            playNoiseBurst(t, 0.013, 3050 * jitter, 2.3, 0.17 * scale, 'bandpass');
            playTone({
                startTime: t,
                type: 'triangle',
                freqStart: 325 * jitter,
                freqEnd: 120,
                duration: 0.034,
                attack: 0.0015,
                gain: 0.15 * scale,
                filterFreq: 950
            });
            if (profile === 'gx') {
                playTone({
                    startTime: t + 0.002,
                    type: 'sine',
                    freqStart: 2250 * jitter,
                    freqEnd: 1650 * jitter,
                    duration: 0.016,
                    attack: 0.001,
                    gain: 0.035
                });
            }
        },

        tab() {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
            if (profile !== 'gx') {
                sfx.click();
                return;
            }
            playNoiseBurst(t, 0.03, 2600, 1.5, 0.07, 'bandpass');
            playTone({
                startTime: t,
                type: 'sine',
                freqStart: 440,
                freqEnd: 780,
                duration: 0.075,
                attack: 0.004,
                gain: 0.13
            });
            playTone({
                startTime: t + 0.025,
                type: 'triangle',
                freqStart: 880,
                freqEnd: 1120,
                duration: 0.065,
                attack: 0.004,
                gain: 0.06
            });
        },

        theme(nextTheme) {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
            if (profile === 'minimal') {
                sfx.click();
                return;
            }
            if (nextTheme === 'light') {
                playTone({
                    startTime: t,
                    type: 'sine',
                    freqStart: 440,
                    freqEnd: 880,
                    duration: 0.11,
                    attack: 0.005,
                    gain: 0.12
                });
                playTone({
                    startTime: t + 0.03,
                    type: 'triangle',
                    freqStart: 660,
                    freqEnd: 1320,
                    duration: 0.11,
                    attack: 0.005,
                    gain: 0.055
                });
            } else {
                playTone({
                    startTime: t,
                    type: 'sine',
                    freqStart: 660,
                    freqEnd: 260,
                    duration: 0.12,
                    attack: 0.005,
                    gain: 0.13
                });
                playTone({
                    startTime: t + 0.02,
                    type: 'triangle',
                    freqStart: 330,
                    freqEnd: 180,
                    duration: 0.12,
                    attack: 0.006,
                    gain: 0.07
                });
            }
        },

        modalOpen() {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
            if (profile === 'minimal') {
                playTone({ startTime: t, type: 'sine', freqStart: 440, freqEnd: 620, duration: 0.07, gain: 0.07 });
                return;
            }
            playNoiseBurst(t, 0.06, 1800, 1.2, 0.065, 'bandpass');
            playTone({
                startTime: t,
                type: 'sine',
                freqStart: 310,
                freqEnd: 620,
                duration: 0.13,
                attack: 0.006,
                gain: 0.12
            });
            playTone({
                startTime: t + 0.045,
                type: 'triangle',
                freqStart: 620,
                freqEnd: 930,
                duration: 0.13,
                attack: 0.006,
                gain: 0.075
            });
        },

        modalClose() {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
            if (profile === 'minimal') {
                playTone({ startTime: t, type: 'sine', freqStart: 500, freqEnd: 300, duration: 0.06, gain: 0.06 });
                return;
            }
            playNoiseBurst(t, 0.045, 1400, 1.3, 0.05, 'bandpass');
            playTone({
                startTime: t,
                type: 'sine',
                freqStart: 560,
                freqEnd: 220,
                duration: 0.11,
                attack: 0.004,
                gain: 0.11
            });
        },

        success() {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
            playTone({
                startTime: t,
                type: 'sine',
                freqStart: 659.25,
                freqEnd: 659.25,
                duration: 0.14,
                attack: 0.004,
                gain: 0.13
            });
            playTone({
                startTime: t + 0.065,
                type: 'sine',
                freqStart: 987.77,
                freqEnd: 987.77,
                duration: 0.2,
                attack: 0.004,
                gain: 0.14
            });
            if (profile === 'gx') {
                playTone({
                    startTime: t + 0.065,
                    type: 'triangle',
                    freqStart: 1318.5,
                    freqEnd: 1318.5,
                    duration: 0.16,
                    attack: 0.004,
                    gain: 0.045
                });
            }
        },

        enableChime() {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
            playTone({
                startTime: t,
                type: 'sine',
                freqStart: 523.25,
                freqEnd: 523.25,
                duration: 0.09,
                attack: 0.003,
                gain: 0.11
            });
            playTone({
                startTime: t + 0.055,
                type: 'sine',
                freqStart: 783.99,
                freqEnd: 1046.5,
                duration: 0.14,
                attack: 0.004,
                gain: 0.12
            });
        },

        error() {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
            playTone({
                startTime: t,
                type: 'triangle',
                freqStart: 195,
                freqEnd: 160,
                duration: 0.075,
                attack: 0.004,
                gain: 0.13,
                filterFreq: 520
            });
            playTone({
                startTime: t + 0.085,
                type: 'triangle',
                freqStart: 155,
                freqEnd: 120,
                duration: 0.1,
                attack: 0.004,
                gain: 0.13,
                filterFreq: 460
            });
        },

        // GX Overdrive Easter Egg power-up synth fanfare
        overdrive() {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
            playNoiseBurst(t, 0.14, 2200, 1.0, 0.09, 'bandpass');
            playTone({ startTime: t, type: 'sawtooth', freqStart: 110, freqEnd: 220, duration: 0.24, gain: 0.08, filterFreq: 640 });
            playTone({ startTime: t, type: 'triangle', freqStart: 329.63, freqEnd: 329.63, duration: 0.12, gain: 0.11 });
            playTone({ startTime: t + 0.065, type: 'triangle', freqStart: 440, freqEnd: 440, duration: 0.12, gain: 0.12 });
            playTone({ startTime: t + 0.13, type: 'sine', freqStart: 659.25, freqEnd: 659.25, duration: 0.16, gain: 0.13 });
            playTone({ startTime: t + 0.195, type: 'sine', freqStart: 880, freqEnd: 987.77, duration: 0.28, gain: 0.14 });
        },

        // Cyber Portrait Biometric Laser Scan Sweep
        scan(entering, allowInit) {
            if (profile === 'minimal' || !isReady(Boolean(allowInit))) return;
            const t = ctx.currentTime;
            if (entering) {
                playNoiseBurst(t, 0.14, 2400, 1.6, 0.055, 'bandpass');
                playTone({ startTime: t, type: 'sine', freqStart: 280, freqEnd: 880, duration: 0.2, attack: 0.01, gain: 0.09 });
                playTone({ startTime: t + 0.14, type: 'triangle', freqStart: 1046.5, freqEnd: 1318.5, duration: 0.11, attack: 0.004, gain: 0.06 });
            } else {
                playTone({ startTime: t, type: 'sine', freqStart: 620, freqEnd: 240, duration: 0.14, attack: 0.006, gain: 0.065 });
            }
        }
    };

    function unlockAudio() {
        if (enabled) ensureContext();
    }

    document.addEventListener('pointerdown', unlockAudio, { passive: true, once: true });
    document.addEventListener('keydown', unlockAudio, { passive: true, once: true });

    document.addEventListener(
        'mouseover',
        (e) => {
            if (!enabled) return;
            const target = e.target && e.target.closest ? e.target.closest(HOVER_SELECTORS) : null;
            if (!target) {
                lastHoverTarget = null;
                return;
            }
            if (target === lastHoverTarget) return;
            lastHoverTarget = target;
            sfx.hover();
        },
        { passive: true }
    );

    document.addEventListener('click', (e) => {
        if (!enabled) return;
        const target = e.target && e.target.closest ? e.target.closest(CLICK_SELECTORS) : null;
        if (!target) return;
        if (
            target.id === 'sfxToggle' ||
            target.id === 'themeToggle' ||
            target.id === 'cmdTrigger' ||
            target.hasAttribute('data-open-project') ||
            target.hasAttribute('data-open-article') ||
            target.hasAttribute('data-close-modal') ||
            target.hasAttribute('data-copy-email') ||
            target.hasAttribute('data-service-inquiry') ||
            target.id === 'submitBtn'
        ) {
            return;
        }
        sfx.click();
    });

    document.addEventListener('keydown', (e) => {
        if (!enabled) return;
        const el = e.target;
        if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;
        if (el.type === 'hidden' || el.type === 'range' || el.readOnly || el.disabled) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        const key = e.key;
        if (key.length === 1 || key === 'Backspace' || key === 'Delete' || key === 'Enter') {
            sfx.type(key);
        }
    });

    document.addEventListener('DOMContentLoaded', notifyUI);
    notifyUI();

    window.PortfolioSFX = sfx;
})();
