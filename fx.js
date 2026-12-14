(function () {
    'use strict';

    const prefersReducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer =
        window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    function getAccentRGB() {
        const val = getComputedStyle(document.documentElement).getPropertyValue('--accent-rgb').trim();
        return val || '34, 197, 94';
    }

    function isLightTheme() {
        return document.documentElement.getAttribute('data-theme') === 'light';
    }

    /* ======================================================================
       1. Luminous Fluid Energy Cursor Trail + Corner-Bracket Snap Reticle
    ====================================================================== */
    const trailCanvas = document.getElementById('cursorTrailCanvas');
    const snapReticle = document.getElementById('snapReticle');

    if (trailCanvas && finePointer && !prefersReducedMotion) {
        const tCtx = trailCanvas.getContext('2d');
        const points = [];
        let dpr = Math.min(window.devicePixelRatio || 1, 2);
        let trailRunning = false;

        function resizeTrail() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            trailCanvas.width = Math.floor(window.innerWidth * dpr);
            trailCanvas.height = Math.floor(window.innerHeight * dpr);
            tCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        resizeTrail();
        window.addEventListener('resize', resizeTrail, { passive: true });

        function renderTrail() {
            tCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

            for (let i = points.length - 1; i >= 0; i--) {
                const p = points[i];
                p.life -= 0.036;
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.92;
                p.vy *= 0.92;
                if (p.life <= 0) points.splice(i, 1);
            }

            if (points.length > 2) {
                const rgb = getAccentRGB();
                const light = isLightTheme();
                tCtx.save();
                tCtx.lineCap = 'round';
                tCtx.lineJoin = 'round';
                tCtx.globalCompositeOperation = light ? 'source-over' : 'lighter';

                for (let i = 1; i < points.length; i++) {
                    const prev = points[i - 1];
                    const curr = points[i];
                    const t = curr.life;
                    if (t <= 0) continue;

                    const mx = (prev.x + curr.x) * 0.5;
                    const my = (prev.y + curr.y) * 0.5;

                    // Outer luminous plasma aura
                    tCtx.beginPath();
                    tCtx.moveTo(prev.x, prev.y);
                    tCtx.quadraticCurveTo(prev.x, prev.y, mx, my);
                    tCtx.strokeStyle = `rgba(${rgb}, ${(t * (light ? 0.14 : 0.22)).toFixed(3)})`;
                    tCtx.lineWidth = Math.max(1.5, t * 22);
                    tCtx.stroke();

                    // Mid neon ribbon
                    tCtx.beginPath();
                    tCtx.moveTo(prev.x, prev.y);
                    tCtx.quadraticCurveTo(prev.x, prev.y, mx, my);
                    tCtx.strokeStyle = `rgba(${rgb}, ${(t * (light ? 0.35 : 0.52)).toFixed(3)})`;
                    tCtx.lineWidth = Math.max(1, t * 8);
                    tCtx.stroke();

                    // Crisp bright core filament
                    tCtx.beginPath();
                    tCtx.moveTo(prev.x, prev.y);
                    tCtx.quadraticCurveTo(prev.x, prev.y, mx, my);
                    tCtx.strokeStyle = light
                        ? `rgba(${rgb}, ${(t * 0.65).toFixed(3)})`
                        : `rgba(230, 255, 240, ${(t * 0.72).toFixed(3)})`;
                    tCtx.lineWidth = Math.max(0.5, t * 2.2);
                    tCtx.stroke();
                }

                tCtx.restore();
            }

            if (points.length > 0) {
                window.requestAnimationFrame(renderTrail);
            } else {
                trailRunning = false;
            }
        }

        let lastX = 0;
        let lastY = 0;
        let hasLast = false;

        document.addEventListener(
            'pointermove',
            (e) => {
                const vx = hasLast ? Math.max(-2.5, Math.min(2.5, (e.clientX - lastX) * 0.08)) : 0;
                const vy = hasLast ? Math.max(-2.5, Math.min(2.5, (e.clientY - lastY) * 0.08)) : 0;
                lastX = e.clientX;
                lastY = e.clientY;
                hasLast = true;

                points.push({ x: e.clientX, y: e.clientY, vx, vy, life: 1 });
                if (points.length > 34) points.shift();

                if (!trailRunning) {
                    trailRunning = true;
                    window.requestAnimationFrame(renderTrail);
                }
            },
            { passive: true }
        );
    }

    // Tactical Corner-Bracket Snap Reticle
    if (snapReticle && finePointer && !prefersReducedMotion) {
        let targetEl = null;
        let curX = -100;
        let curY = -100;
        let destX = -100;
        let destY = -100;
        let reticleVisible = false;

        function updateReticleLoop() {
            if (targetEl && document.body.contains(targetEl)) {
                const r = targetEl.getBoundingClientRect();
                const pad = 6;
                destX = r.left - pad;
                destY = r.top - pad;
                snapReticle.style.width = `${Math.round(r.width + pad * 2)}px`;
                snapReticle.style.height = `${Math.round(r.height + pad * 2)}px`;
            }

            curX += (destX - curX) * 0.24;
            curY += (destY - curY) * 0.24;
            snapReticle.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;

            if (reticleVisible) {
                window.requestAnimationFrame(updateReticleLoop);
            }
        }

        document.addEventListener(
            'pointermove',
            (e) => {
                const hit = e.target && e.target.closest ? e.target.closest('[data-reticle]') : null;
                if (hit) {
                    targetEl = hit;
                    snapReticle.classList.add('is-snapped');
                } else {
                    targetEl = null;
                    snapReticle.classList.remove('is-snapped');
                    snapReticle.style.width = '22px';
                    snapReticle.style.height = '22px';
                    destX = e.clientX - 11;
                    destY = e.clientY - 11;
                }

                if (!reticleVisible) {
                    reticleVisible = true;
                    curX = destX;
                    curY = destY;
                    snapReticle.classList.add('is-visible');
                    window.requestAnimationFrame(updateReticleLoop);
                }
            },
            { passive: true }
        );

        document.addEventListener('pointerleave', () => {
            reticleVisible = false;
            targetEl = null;
            snapReticle.classList.remove('is-visible', 'is-snapped');
        });
    }

    /* ======================================================================
       2. Hero Scramble / Matrix Cyber Role Reveal
    ====================================================================== */
    const heroScramble = document.getElementById('heroScramble');
    if (heroScramble && !prefersReducedMotion) {
        const WORDS = ['DEVELOPER', 'FULL-STACK', 'ARCHITECT', 'CREATOR'];
        const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%';
        let wordIdx = 0;

        function scrambleTo(targetWord) {
            let iteration = 0;
            const timer = setInterval(() => {
                let output = '';
                for (let i = 0; i < targetWord.length; i++) {
                    if (i < iteration) {
                        output += targetWord[i];
                    } else if (targetWord[i] === '-' || targetWord[i] === ' ') {
                        output += targetWord[i];
                    } else {
                        output += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
                    }
                }
                heroScramble.textContent = output;
                iteration += 0.45;
                if (iteration >= targetWord.length + 1) {
                    heroScramble.textContent = targetWord;
                    clearInterval(timer);
                }
            }, 34);
        }

        setInterval(() => {
            if (document.hidden) return;
            wordIdx = (wordIdx + 1) % WORDS.length;
            scrambleTo(WORDS[wordIdx]);
        }, 3600);
    }

    /* ======================================================================
       3. Interactive 3D Dotted Holographic Globe (Contact Section)
    ====================================================================== */
    const globeCanvas = document.getElementById('holoGlobeCanvas');
    const globeStage = document.getElementById('globeStage');

    if (globeCanvas) {
        const gCtx = globeCanvas.getContext('2d');
        const SIZE = 440;
        const CX = SIZE / 2;
        const CY = SIZE / 2;
        const RADIUS = 132;

        // Build Fibonacci lattice points on unit sphere
        const DOT_COUNT = 300;
        const sphereDots = [];
        const goldenAngle = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < DOT_COUNT; i++) {
            const y = 1 - (i / (DOT_COUNT - 1)) * 2;
            const r = Math.sqrt(Math.max(0, 1 - y * y));
            const theta = goldenAngle * i;
            // Cluster some dots slightly denser to evoke continents
            const x = Math.cos(theta) * r;
            const z = Math.sin(theta) * r;
            const land = Math.sin(x * 3.1 + z * 2.4) * Math.cos(y * 2.8) > -0.15;
            sphereDots.push({ x, y, z, land });
        }

        // Kampala, Uganda beacon (~0.35° N, 32.6° E)
        const latRad = (0.35 * Math.PI) / 180;
        const lonRad = (32.6 * Math.PI) / 180;
        const kampalaDot = {
            x: Math.cos(latRad) * Math.cos(lonRad),
            y: -Math.sin(latRad),
            z: Math.cos(latRad) * Math.sin(lonRad)
        };

        let rotY = 0.6;
        let rotX = 0.24;
        let velY = 0.0045;
        let dragging = false;
        let dragLastX = 0;
        let dragLastY = 0;
        let globeVisible = true;
        let orbitPhase = 0;

        function project(pt) {
            const cosY = Math.cos(rotY);
            const sinY = Math.sin(rotY);
            const cosX = Math.cos(rotX);
            const sinX = Math.sin(rotX);

            const x1 = pt.x * cosY - pt.z * sinY;
            const z1 = pt.x * sinY + pt.z * cosY;
            const y2 = pt.y * cosX - z1 * sinX;
            const z2 = pt.y * sinX + z1 * cosX;

            const fov = 420;
            const scale = fov / (fov - z2 * RADIUS);
            return {
                x: CX + x1 * RADIUS * scale,
                y: CY + y2 * RADIUS * scale,
                z: z2,
                scale
            };
        }

        function drawGlobe() {
            if (!globeVisible) return;

            gCtx.clearRect(0, 0, SIZE, SIZE);
            const rgb = getAccentRGB();
            const light = isLightTheme();

            // Soft holographic sphere backdrop glow
            const halo = gCtx.createRadialGradient(CX, CY, RADIUS * 0.2, CX, CY, RADIUS * 1.42);
            halo.addColorStop(0, `rgba(${rgb}, ${light ? 0.14 : 0.22})`);
            halo.addColorStop(0.65, `rgba(${rgb}, ${light ? 0.06 : 0.09})`);
            halo.addColorStop(1, 'rgba(0,0,0,0)');
            gCtx.fillStyle = halo;
            gCtx.beginPath();
            gCtx.arc(CX, CY, RADIUS * 1.42, 0, Math.PI * 2);
            gCtx.fill();

            // Outer glowing sphere rim
            gCtx.strokeStyle = `rgba(${rgb}, ${light ? 0.45 : 0.55})`;
            gCtx.lineWidth = 1.6;
            gCtx.beginPath();
            gCtx.arc(CX, CY, RADIUS, 0, Math.PI * 2);
            gCtx.stroke();

            // Subtle latitude rings
            gCtx.strokeStyle = `rgba(${rgb}, ${light ? 0.14 : 0.16})`;
            gCtx.lineWidth = 1;
            [-0.5, 0, 0.5].forEach((lat) => {
                const rLat = Math.sqrt(1 - lat * lat);
                gCtx.beginPath();
                for (let step = 0; step <= 48; step++) {
                    const a = (step / 48) * Math.PI * 2;
                    const p = project({ x: Math.cos(a) * rLat, y: lat, z: Math.sin(a) * rLat });
                    if (step === 0) gCtx.moveTo(p.x, p.y);
                    else gCtx.lineTo(p.x, p.y);
                }
                gCtx.stroke();
            });

            // Tilted orbital ring + orbiting pulse particle
            gCtx.save();
            gCtx.translate(CX, CY);
            gCtx.rotate(-0.34);
            gCtx.strokeStyle = `rgba(${rgb}, ${light ? 0.28 : 0.34})`;
            gCtx.lineWidth = 1.2;
            gCtx.beginPath();
            gCtx.ellipse(0, 0, RADIUS * 1.32, RADIUS * 0.44, 0, 0, Math.PI * 2);
            gCtx.stroke();

            const ox = Math.cos(orbitPhase) * RADIUS * 1.32;
            const oy = Math.sin(orbitPhase) * RADIUS * 0.44;
            gCtx.fillStyle = `rgba(${rgb}, 0.95)`;
            gCtx.beginPath();
            gCtx.arc(ox, oy, 3.6, 0, Math.PI * 2);
            gCtx.fill();
            gCtx.restore();

            // Dotted Fibonacci sphere
            const projected = sphereDots.map((d) => ({ p: project(d), land: d.land }));
            projected.sort((a, b) => a.p.z - b.p.z);

            projected.forEach(({ p, land }) => {
                const depth = (p.z + 1) * 0.5; // 0 back -> 1 front
                const alpha = (land ? 0.2 + depth * 0.8 : 0.07 + depth * 0.28) * (light ? 0.85 : 1);
                const radius = (land ? 1.45 + depth * 1.45 : 0.8 + depth * 0.7) * p.scale;
                gCtx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
                gCtx.beginPath();
                gCtx.arc(p.x, p.y, radius, 0, Math.PI * 2);
                gCtx.fill();
            });

            // Kampala glowing pulsing beacon
            const kp = project(kampalaDot);
            if (kp.z > -0.15) {
                const pulse = 5 + Math.sin(orbitPhase * 3) * 3;
                gCtx.strokeStyle = `rgba(${rgb}, 0.7)`;
                gCtx.lineWidth = 1.5;
                gCtx.beginPath();
                gCtx.arc(kp.x, kp.y, pulse + 3, 0, Math.PI * 2);
                gCtx.stroke();

                gCtx.fillStyle = '#ffffff';
                gCtx.beginPath();
                gCtx.arc(kp.x, kp.y, 3.6, 0, Math.PI * 2);
                gCtx.fill();
            }

            if (!prefersReducedMotion) {
                if (!dragging) {
                    rotY += velY;
                    velY += (0.0045 - velY) * 0.04;
                }
                orbitPhase += 0.018;
                window.requestAnimationFrame(drawGlobe);
            }
        }

        if (globeStage) {
            globeStage.addEventListener('pointerdown', (e) => {
                if (e.target.closest('a, button')) return;
                dragging = true;
                dragLastX = e.clientX;
                dragLastY = e.clientY;
            });

            window.addEventListener(
                'pointermove',
                (e) => {
                    if (!dragging) return;
                    const dx = e.clientX - dragLastX;
                    const dy = e.clientY - dragLastY;
                    dragLastX = e.clientX;
                    dragLastY = e.clientY;
                    rotY += dx * 0.009;
                    rotX = Math.max(-0.9, Math.min(0.9, rotX + dy * 0.007));
                    velY = dx * 0.004;
                },
                { passive: true }
            );

            window.addEventListener('pointerup', () => {
                dragging = false;
            });
        }

        if ('IntersectionObserver' in window) {
            const obs = new IntersectionObserver(
                (entries) => {
                    const vis = entries[0] && entries[0].isIntersecting;
                    if (vis && !globeVisible) {
                        globeVisible = true;
                        window.requestAnimationFrame(drawGlobe);
                    } else if (!vis) {
                        globeVisible = false;
                    }
                },
                { threshold: 0.05 }
            );
            obs.observe(globeCanvas);
        }

        drawGlobe();
    }

    /* ======================================================================
       4. Interactive Eye-Tracking Cyber Robot Companion (SAM-BOT)
    ====================================================================== */
    const cyberBot = document.getElementById('cyberBot');
    const botEyesNormal = document.getElementById('botEyesNormal');
    const botParticles = document.getElementById('botParticles');
    const botBubble = document.getElementById('botBubble');
    const botBubbleText = document.getElementById('botBubbleText');
    const botCloseBtn = document.getElementById('botCloseBtn');

    if (cyberBot) {
        const BOT_TIPS = [
            "Hey! I'm SAM-BOT. Try pressing Ctrl+K for the Command Palette!",
            'Pro tip: drag the 3D holographic globe in the Contact section!',
            "Easter egg: type 'overdrive' in the interactive terminal!",
            'Click the speaker icon up top to tune Opera GX audio & accent colors.'
        ];
        let tipIndex = 0;

        function spawnBotHearts(count) {
            if (!botParticles || prefersReducedMotion) return;
            const glyphs = ['♥', '✦', '★', '♥'];
            const colors = ['#ff4d79', '#4ade80', '#fbbf24', '#38bdf8'];
            for (let i = 0; i < count; i++) {
                const span = document.createElement('span');
                span.className = 'bot-particle';
                span.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
                span.style.left = `${10 + Math.random() * 38}px`;
                span.style.color = colors[Math.floor(Math.random() * colors.length)];
                span.style.setProperty('--px', `${Math.round((Math.random() - 0.5) * 44)}px`);
                span.style.animationDelay = `${i * 75}ms`;
                botParticles.appendChild(span);
                setTimeout(() => span.remove(), 1250);
            }
        }

        // Real-time eye tracking toward mouse cursor
        if (botEyesNormal && finePointer && !prefersReducedMotion) {
            document.addEventListener(
                'pointermove',
                (e) => {
                    const rect = cyberBot.getBoundingClientRect();
                    const bx = rect.left + rect.width * 0.5;
                    const by = rect.top + rect.height * 0.5;
                    const angle = Math.atan2(e.clientY - by, e.clientX - bx);
                    const dist = Math.min(1, Math.hypot(e.clientX - bx, e.clientY - by) / 260);
                    const dx = Math.cos(angle) * 3.4 * dist;
                    const dy = Math.sin(angle) * 2.6 * dist;
                    botEyesNormal.setAttribute('transform', `translate(${dx.toFixed(1)}, ${dy.toFixed(1)})`);
                },
                { passive: true }
            );
        }

        let hoverBurstCooldown = 0;
        cyberBot.addEventListener('mouseenter', () => {
            const now = Date.now();
            if (now - hoverBurstCooldown > 900) {
                hoverBurstCooldown = now;
                spawnBotHearts(3);
            }
        });

        cyberBot.addEventListener('click', () => {
            cyberBot.classList.add('is-happy');
            setTimeout(() => cyberBot.classList.remove('is-happy'), 1200);
            spawnBotHearts(5);
            window.PortfolioSFX?.success();

            if (botBubble) {
                const opening = botBubble.hidden;
                botBubble.hidden = !opening;
                if (opening && botBubbleText) {
                    botBubbleText.textContent = BOT_TIPS[tipIndex];
                    tipIndex = (tipIndex + 1) % BOT_TIPS.length;
                }
            }
        });

        if (botCloseBtn && botBubble) {
            botCloseBtn.addEventListener('click', () => {
                botBubble.hidden = true;
                window.PortfolioSFX?.modalClose();
            });
        }
    }

    /* ======================================================================
       5. Interactive Cyber Alter-Ego Portrait (Laser Scan Wipe + 3D Tilt)
    ====================================================================== */
    const portraitStage = document.getElementById('cyberPortraitStage');
    const portraitCard = document.getElementById('cyberPortraitCard');
    const laserBeam = document.getElementById('cyberLaserBeam');

    if (portraitStage && portraitCard) {
        let isCyber = false;
        let lockedByTap = false;

        function triggerLaser(directionClass) {
            if (!laserBeam || prefersReducedMotion) return;
            laserBeam.classList.remove('scan-down', 'scan-up');
            // Force reflow so rapid re-hovers cleanly re-trigger the beam sweep
            void laserBeam.offsetWidth;
            laserBeam.classList.add(directionClass);
        }

        function setCyberMode(active, fromGesture) {
            if (isCyber === active) return;
            isCyber = active;
            portraitStage.classList.toggle('is-cyber', active);
            portraitStage.setAttribute('aria-pressed', String(active));
            triggerLaser(active ? 'scan-down' : 'scan-up');
            window.PortfolioSFX?.scan(active, Boolean(fromGesture));
            if (!active) {
                portraitCard.style.setProperty('--tilt-x', '0deg');
                portraitCard.style.setProperty('--tilt-y', '0deg');
            }
        }

        portraitStage.addEventListener('pointerenter', (e) => {
            if (e.pointerType === 'touch') return;
            setCyberMode(true, false);
        });

        portraitStage.addEventListener(
            'pointermove',
            (e) => {
                if (e.pointerType === 'touch' || prefersReducedMotion) return;
                const rect = portraitCard.getBoundingClientRect();
                const nx = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 .. 0.5
                const ny = (e.clientY - rect.top) / rect.height - 0.5;
                const tiltX = (-ny * 13).toFixed(2);
                const tiltY = (nx * 15).toFixed(2);
                portraitCard.style.setProperty('--tilt-x', `${tiltX}deg`);
                portraitCard.style.setProperty('--tilt-y', `${tiltY}deg`);
            },
            { passive: true }
        );

        portraitStage.addEventListener('pointerleave', (e) => {
            if (e.pointerType === 'touch') return;
            if (!lockedByTap) {
                setCyberMode(false, false);
            } else {
                portraitCard.style.setProperty('--tilt-x', '0deg');
                portraitCard.style.setProperty('--tilt-y', '0deg');
            }
        });

        // Click / Tap / Keyboard toggles cyber mode cleanly (mobile-friendly + desktop lock)
        portraitStage.addEventListener('click', (e) => {
            if (e.pointerType === 'touch') {
                setCyberMode(!isCyber, true);
            } else {
                lockedByTap = !lockedByTap;
                setCyberMode(lockedByTap, true);
            }
        });

        portraitStage.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                lockedByTap = !isCyber;
                setCyberMode(!isCyber, true);
            }
        });
    }
})();
