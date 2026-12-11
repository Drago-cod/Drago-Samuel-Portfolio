(function () {
    'use strict';

    const STORAGE_KEY = 'portfolio-sfx';
    const HOVER_SELECTORS =
        'a.btn, button.btn, .nav-link, .mobile-nav-link, .filter-tab, .quick-link, .social-pill, .social-icon-btn, .icon-btn, .copy-chip, .project-card';
    const CLICK_SELECTORS =
        'a.btn, button.btn, .nav-link, .mobile-nav-link, .quick-link, .social-pill, .social-icon-btn, .copy-chip, .footer-links a, .brand';

    let ctx = null;
    let masterGain = null;
    let noiseBuffer = null;
    let enabled = true;
    let lastHoverTime = 0;
    let lastHoverTarget = null;

    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'off') enabled = false;
    } catch (e) {
        enabled = true;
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
            masterGain.gain.setValueAtTime(0.55, ctx.currentTime);

            masterGain.connect(compressor);
            compressor.connect(ctx.destination);

            // Pre-generate 120ms white noise buffer for mechanical switch transients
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
        if (!enabled) return false;
        if (allowInit) {
            const c = ensureContext();
            return Boolean(c);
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

    /* ----------------------------------------------------------------------
       Opera GX-Style Synthesized Sound Effects
    ---------------------------------------------------------------------- */
    const sfx = {
        isEnabled() {
            return enabled;
        },

        setEnabled(nextState, silent) {
            const wasEnabled = enabled;
            if (!nextState && wasEnabled && !silent) {
                // Play a subtle mute-off blip right before silencing
                const c = ensureContext();
                if (c) {
                    const now = c.currentTime;
                    playTone({
                        startTime: now,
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
                localStorage.setItem(STORAGE_KEY, enabled ? 'on' : 'off');
            } catch (e) {
                // Ignore private-mode storage restrictions
            }

            if (enabled && !silent) {
                sfx.enableChime();
            }
            updateToggleButtons();
        },

        toggle() {
            sfx.setEnabled(!enabled, false);
            return enabled;
        },

        // Crisp subtle cyber micro-tick on hover
        hover() {
            if (!isReady(false)) return;
            const nowMs = performance.now();
            if (nowMs - lastHoverTime < 55) return;
            lastHoverTime = nowMs;

            const t = ctx.currentTime;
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

        // Signature GX tactile button/link click
        click() {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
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

        // Iconic Opera GX mechanical keyboard keystroke sound
        type(key) {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
            const jitter = 0.94 + Math.random() * 0.12;

            if (key === ' ') {
                // Spacebar: deeper, resonant mechanical stabilizer thock
                playNoiseBurst(t, 0.024, 1450 * jitter, 1.4, 0.2, 'bandpass');
                playTone({
                    startTime: t,
                    type: 'triangle',
                    freqStart: 195 * jitter,
                    freqEnd: 74,
                    duration: 0.058,
                    attack: 0.002,
                    gain: 0.22,
                    filterFreq: 680
                });
                return;
            }

            if (key === 'Backspace' || key === 'Delete') {
                // Crisp muted release tick
                playNoiseBurst(t, 0.016, 2900 * jitter, 2.6, 0.14, 'bandpass');
                playTone({
                    startTime: t,
                    type: 'sine',
                    freqStart: 560 * jitter,
                    freqEnd: 210,
                    duration: 0.038,
                    attack: 0.002,
                    gain: 0.12
                });
                return;
            }

            if (key === 'Enter') {
                // Tactile return switch clack + crisp confirm harmonic
                playNoiseBurst(t, 0.022, 2300 * jitter, 1.8, 0.22, 'bandpass');
                playTone({
                    startTime: t,
                    type: 'triangle',
                    freqStart: 280 * jitter,
                    freqEnd: 98,
                    duration: 0.068,
                    attack: 0.002,
                    gain: 0.2
                });
                playTone({
                    startTime: t + 0.012,
                    type: 'sine',
                    freqStart: 920,
                    freqEnd: 1180,
                    duration: 0.05,
                    attack: 0.003,
                    gain: 0.06
                });
                return;
            }

            // Standard tactile mechanical switch click + keycap bottom-out
            playNoiseBurst(t, 0.013, 3050 * jitter, 2.3, 0.17, 'bandpass');
            playTone({
                startTime: t,
                type: 'triangle',
                freqStart: 325 * jitter,
                freqEnd: 120,
                duration: 0.034,
                attack: 0.0015,
                gain: 0.15,
                filterFreq: 950
            });
            playTone({
                startTime: t + 0.002,
                type: 'sine',
                freqStart: 2250 * jitter,
                freqEnd: 1650 * jitter,
                duration: 0.016,
                attack: 0.001,
                gain: 0.035
            });
        },

        // Sleek GX tab / filter switch chirp
        tab() {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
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

        // Dark/Light mode shift sound
        theme(nextTheme) {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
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

        // GX panel / modal open
        modalOpen() {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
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

        // GX panel / modal dismiss
        modalClose() {
            if (!isReady(true)) return;
            const t = ctx.currentTime;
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

        // Crystalline futuristic confirm chime (Copy / Success)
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
            playTone({
                startTime: t + 0.065,
                type: 'triangle',
                freqStart: 1318.5,
                freqEnd: 1318.5,
                duration: 0.16,
                attack: 0.004,
                gain: 0.045
            });
        },

        // Subtle GX enable signature chime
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

        // Muted low GX validation alert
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
        }
    };

    function updateToggleButtons() {
        const btn = document.getElementById('sfxToggle');
        if (!btn) return;
        btn.setAttribute('aria-pressed', String(enabled));
        btn.setAttribute('aria-label', enabled ? 'Mute GX sound effects' : 'Enable GX sound effects');
        btn.setAttribute('title', enabled ? 'GX SFX: On (click to mute)' : 'GX SFX: Off (click to enable)');
        btn.classList.toggle('is-sfx-on', enabled);
    }

    /* ----------------------------------------------------------------------
       Global Gesture Unlock & Delegated Interaction Listeners
    ---------------------------------------------------------------------- */
    function unlockAudio() {
        if (enabled) ensureContext();
    }

    document.addEventListener('pointerdown', unlockAudio, { passive: true, once: true });
    document.addEventListener('keydown', unlockAudio, { passive: true, once: true });

    // Delegated Hover Sound (deduplicated per interactive target)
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

    // Delegated Click Sound (skip controls that trigger dedicated sounds)
    document.addEventListener('click', (e) => {
        if (!enabled) return;
        const target = e.target && e.target.closest ? e.target.closest(CLICK_SELECTORS) : null;
        if (!target) return;
        if (
            target.id === 'sfxToggle' ||
            target.id === 'themeToggle' ||
            target.hasAttribute('data-open-project') ||
            target.hasAttribute('data-close-modal') ||
            target.hasAttribute('data-copy-email') ||
            target.id === 'submitBtn'
        ) {
            return;
        }
        sfx.click();
    });

    // Mechanical Keyboard Typing Sounds in Text Fields
    document.addEventListener('keydown', (e) => {
        if (!enabled) return;
        const el = e.target;
        if (!el || (el.tagName !== 'INPUT' && el.tagName !== 'TEXTAREA')) return;
        if (el.type === 'hidden' || el.readOnly || el.disabled) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        const key = e.key;
        if (key.length === 1 || key === 'Backspace' || key === 'Delete' || key === 'Enter') {
            sfx.type(key);
        }
    });

    // Initialize Navbar Toggle Button state
    document.addEventListener('DOMContentLoaded', () => {
        updateToggleButtons();
    });
    updateToggleButtons();

    window.PortfolioSFX = sfx;
})();
