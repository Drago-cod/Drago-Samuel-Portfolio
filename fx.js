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

    function getAccentTuple() {
        const parts = getAccentRGB()
            .split(',')
            .map((v) => parseFloat(v.trim()) / 255);
        if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
            return parts;
        }
        return [0.133, 0.773, 0.369];
    }

    function isLightTheme() {
        return document.documentElement.getAttribute('data-theme') === 'light';
    }

    /* ======================================================================
       1A. Real-Time WebGL Navier-Stokes Fluid Plasma Cursor Simulation
           (Vorticity Curl + Pressure Projection + HDR Core + Soft Bloom)
           With Automatic 2D Canvas Plasma Fallback if WebGL Is Unavailable
    ====================================================================== */
    const trailCanvas = document.getElementById('cursorTrailCanvas');
    const sparkCanvas = document.getElementById('cursorSparkCanvas');
    const cursorDot = document.getElementById('cursorDot');
    const snapReticle = document.getElementById('snapReticle');
    const reticleRing = document.getElementById('reticleRing');

    let fluidController = null;
    let sparkController = null;

    function createFluidColor(timeSec, intensityBoost) {
        const accent = document.documentElement.getAttribute('data-accent') || 'emerald';
        const light = isLightTheme();
        const boost = intensityBoost || 1;
        const wave = 0.5 + 0.5 * Math.sin(timeSec * 1.55);

        let r, g, b;
        if (accent === 'emerald') {
            // Bioluminescent cyber emerald <-> electric mint-cyan (exact reference hue)
            r = (0.04 + 0.03 * (1 - wave)) * (light ? 0.45 : 1.0);
            g = (0.98 - 0.04 * wave) * (light ? 0.72 : 1.0);
            b = (0.44 + 0.30 * wave) * (light ? 0.65 : 1.0);
        } else {
            const [ar, ag, ab] = getAccentTuple();
            const shimmer = 0.86 + 0.14 * wave;
            r = Math.min(1, ar * shimmer + (1 - wave) * 0.06);
            g = Math.min(1, ag * shimmer + wave * 0.08);
            b = Math.min(1, ab * shimmer + wave * 0.1);
        }

        const gain = (light ? 0.22 : 0.32) * boost;
        return { r: r * gain, g: g * gain, b: b * gain };
    }

    function initWebGLFluid(canvas) {
        const params = {
            alpha: true,
            depth: false,
            stencil: false,
            antialias: false,
            preserveDrawingBuffer: false,
            premultipliedAlpha: true
        };

        let gl = canvas.getContext('webgl2', params);
        const isWebGL2 = Boolean(gl);
        if (!isWebGL2) {
            gl = canvas.getContext('webgl', params) || canvas.getContext('experimental-webgl', params);
        }
        if (!gl) return null;

        let halfFloatExt = null;
        let supportLinearFiltering = null;

        if (isWebGL2) {
            gl.getExtension('EXT_color_buffer_float');
            supportLinearFiltering = gl.getExtension('OES_texture_float_linear');
        } else {
            halfFloatExt = gl.getExtension('OES_texture_half_float');
            supportLinearFiltering = gl.getExtension('OES_texture_half_float_linear');
        }

        const halfFloatTexType = isWebGL2
            ? gl.HALF_FLOAT
            : halfFloatExt
              ? halfFloatExt.HALF_FLOAT_OES
              : null;

        if (!halfFloatTexType) return null;

        function supportRenderTextureFormat(internalFormat, format, type) {
            const tex = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, format, type, null);

            const fbo = gl.createFramebuffer();
            gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
            const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);

            gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            gl.deleteFramebuffer(fbo);
            gl.deleteTexture(tex);
            return status === gl.FRAMEBUFFER_COMPLETE;
        }

        function getSupportedFormat(internalFormat, format, type) {
            if (!supportRenderTextureFormat(internalFormat, format, type)) {
                if (isWebGL2) {
                    if (internalFormat === gl.R16F) return getSupportedFormat(gl.RG16F, gl.RG, type);
                    if (internalFormat === gl.RG16F) return getSupportedFormat(gl.RGBA16F, gl.RGBA, type);
                }
                return null;
            }
            return { internalFormat, format };
        }

        const formatRGBA = isWebGL2
            ? getSupportedFormat(gl.RGBA16F, gl.RGBA, halfFloatTexType)
            : getSupportedFormat(gl.RGBA, gl.RGBA, halfFloatTexType);
        const formatRG = isWebGL2
            ? getSupportedFormat(gl.RG16F, gl.RG, halfFloatTexType)
            : formatRGBA;
        const formatR = isWebGL2
            ? getSupportedFormat(gl.R16F, gl.RED, halfFloatTexType)
            : formatRGBA;

        if (!formatRGBA || !formatRG || !formatR) return null;

        const config = {
            SIM_RESOLUTION: 128,
            DYE_RESOLUTION: 1024,
            DENSITY_DISSIPATION: 2.25,
            VELOCITY_DISSIPATION: 1.15,
            PRESSURE: 0.8,
            PRESSURE_ITERATIONS: 18,
            CURL: 21,
            SPLAT_RADIUS: 0.00038,
            VELOCITY_RADIUS: 0.00085,
            SPLAT_FORCE: 3200
        };

        function compileShader(type, source, keywords) {
            let prefix = '';
            if (keywords && keywords.length) {
                prefix = keywords.map((k) => `#define ${k}\n`).join('');
            }
            const shader = gl.createShader(type);
            gl.shaderSource(shader, prefix + source);
            gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
                gl.deleteShader(shader);
                return null;
            }
            return shader;
        }

        function createProgram(vertexShader, fragmentShader) {
            if (!vertexShader || !fragmentShader) return null;
            const program = gl.createProgram();
            gl.attachShader(program, vertexShader);
            gl.attachShader(program, fragmentShader);
            gl.bindAttribLocation(program, 0, 'aPosition');
            gl.linkProgram(program);
            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
                gl.deleteProgram(program);
                return null;
            }
            const uniforms = {};
            const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
            for (let i = 0; i < count; i++) {
                const info = gl.getActiveUniform(program, i);
                if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
            }
            return { program, uniforms };
        }

        const baseVertexShader = compileShader(
            gl.VERTEX_SHADER,
            `
            precision highp float;
            attribute vec2 aPosition;
            varying vec2 vUv;
            varying vec2 vL;
            varying vec2 vR;
            varying vec2 vT;
            varying vec2 vB;
            uniform vec2 texelSize;
            void main () {
                vUv = aPosition * 0.5 + 0.5;
                vL = vUv - vec2(texelSize.x, 0.0);
                vR = vUv + vec2(texelSize.x, 0.0);
                vT = vUv + vec2(0.0, texelSize.y);
                vB = vUv - vec2(0.0, texelSize.y);
                gl_Position = vec4(aPosition, 0.0, 1.0);
            }
            `
        );

        const copyShader = compileShader(
            gl.FRAGMENT_SHADER,
            `
            precision mediump float;
            precision mediump sampler2D;
            varying highp vec2 vUv;
            uniform sampler2D uTexture;
            void main () {
                gl_FragColor = texture2D(uTexture, vUv);
            }
            `
        );

        const clearShader = compileShader(
            gl.FRAGMENT_SHADER,
            `
            precision mediump float;
            precision mediump sampler2D;
            varying highp vec2 vUv;
            uniform sampler2D uTexture;
            uniform float value;
            void main () {
                gl_FragColor = value * texture2D(uTexture, vUv);
            }
            `
        );

        const splatShader = compileShader(
            gl.FRAGMENT_SHADER,
            `
            precision highp float;
            precision highp sampler2D;
            varying vec2 vUv;
            uniform sampler2D uTarget;
            uniform float aspectRatio;
            uniform vec3 color;
            uniform vec2 point;
            uniform float radius;
            void main () {
                vec2 p = vUv - point.xy;
                p.x *= aspectRatio;
                vec3 splat = exp(-dot(p, p) / radius) * color;
                vec3 base = texture2D(uTarget, vUv).xyz;
                gl_FragColor = vec4(base + splat, 1.0);
            }
            `
        );

        const advectionShader = compileShader(
            gl.FRAGMENT_SHADER,
            `
            precision highp float;
            precision highp sampler2D;
            varying vec2 vUv;
            uniform sampler2D uVelocity;
            uniform sampler2D uSource;
            uniform vec2 texelSize;
            uniform vec2 dyeTexelSize;
            uniform float dt;
            uniform float dissipation;

            vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
                vec2 st = uv / tsize - 0.5;
                vec2 iuv = floor(st);
                vec2 fuv = fract(st);
                vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
                vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
                vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
                vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
                return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
            }

            void main () {
                #ifdef MANUAL_FILTERING
                    vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
                    vec4 result = bilerp(uSource, coord, dyeTexelSize);
                #else
                    vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
                    vec4 result = texture2D(uSource, coord);
                #endif
                float decay = 1.0 + dissipation * dt;
                gl_FragColor = result / decay;
            }
            `,
            supportLinearFiltering ? null : ['MANUAL_FILTERING']
        );

        const divergenceShader = compileShader(
            gl.FRAGMENT_SHADER,
            `
            precision mediump float;
            precision mediump sampler2D;
            varying highp vec2 vUv;
            varying highp vec2 vL;
            varying highp vec2 vR;
            varying highp vec2 vT;
            varying highp vec2 vB;
            uniform sampler2D uVelocity;
            void main () {
                float L = texture2D(uVelocity, vL).x;
                float R = texture2D(uVelocity, vR).x;
                float T = texture2D(uVelocity, vT).y;
                float B = texture2D(uVelocity, vB).y;
                vec2 C = texture2D(uVelocity, vUv).xy;
                if (vL.x < 0.0) { L = -C.x; }
                if (vR.x > 1.0) { R = -C.x; }
                if (vT.y > 1.0) { T = -C.y; }
                if (vB.y < 0.0) { B = -C.y; }
                float div = 0.5 * (R - L + T - B);
                gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
            }
            `
        );

        const curlShader = compileShader(
            gl.FRAGMENT_SHADER,
            `
            precision mediump float;
            precision mediump sampler2D;
            varying highp vec2 vUv;
            varying highp vec2 vL;
            varying highp vec2 vR;
            varying highp vec2 vT;
            varying highp vec2 vB;
            uniform sampler2D uVelocity;
            void main () {
                float L = texture2D(uVelocity, vL).y;
                float R = texture2D(uVelocity, vR).y;
                float T = texture2D(uVelocity, vT).x;
                float B = texture2D(uVelocity, vB).x;
                float vorticity = R - L - T + B;
                gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
            }
            `
        );

        const vorticityShader = compileShader(
            gl.FRAGMENT_SHADER,
            `
            precision highp float;
            precision highp sampler2D;
            varying vec2 vUv;
            varying vec2 vL;
            varying vec2 vR;
            varying vec2 vT;
            varying vec2 vB;
            uniform sampler2D uVelocity;
            uniform sampler2D uCurl;
            uniform float curl;
            uniform float dt;
            void main () {
                float L = texture2D(uCurl, vL).x;
                float R = texture2D(uCurl, vR).x;
                float T = texture2D(uCurl, vT).x;
                float B = texture2D(uCurl, vB).x;
                float C = texture2D(uCurl, vUv).x;
                vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
                force /= length(force) + 0.0001;
                force *= curl * C;
                force.y *= -1.0;
                vec2 velocity = texture2D(uVelocity, vUv).xy;
                velocity += force * dt;
                velocity = min(max(velocity, -1000.0), 1000.0);
                gl_FragColor = vec4(velocity, 0.0, 1.0);
            }
            `
        );

        const pressureShader = compileShader(
            gl.FRAGMENT_SHADER,
            `
            precision mediump float;
            precision mediump sampler2D;
            varying highp vec2 vUv;
            varying highp vec2 vL;
            varying highp vec2 vR;
            varying highp vec2 vT;
            varying highp vec2 vB;
            uniform sampler2D uPressure;
            uniform sampler2D uDivergence;
            void main () {
                float L = texture2D(uPressure, vL).x;
                float R = texture2D(uPressure, vR).x;
                float T = texture2D(uPressure, vT).x;
                float B = texture2D(uPressure, vB).x;
                float divergence = texture2D(uDivergence, vUv).x;
                float pressure = (L + R + B + T - divergence) * 0.25;
                gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
            }
            `
        );

        const gradientSubtractShader = compileShader(
            gl.FRAGMENT_SHADER,
            `
            precision mediump float;
            precision mediump sampler2D;
            varying highp vec2 vUv;
            varying highp vec2 vL;
            varying highp vec2 vR;
            varying highp vec2 vT;
            varying highp vec2 vB;
            uniform sampler2D uPressure;
            uniform sampler2D uVelocity;
            void main () {
                float L = texture2D(uPressure, vL).x;
                float R = texture2D(uPressure, vR).x;
                float T = texture2D(uPressure, vT).x;
                float B = texture2D(uPressure, vB).x;
                vec2 velocity = texture2D(uVelocity, vUv).xy;
                velocity.xy -= vec2(R - L, T - B);
                gl_FragColor = vec4(velocity, 0.0, 1.0);
            }
            `
        );

        const displayShader = compileShader(
            gl.FRAGMENT_SHADER,
            `
            precision highp float;
            precision highp sampler2D;
            varying vec2 vUv;
            varying vec2 vL;
            varying vec2 vR;
            varying vec2 vT;
            varying vec2 vB;
            uniform sampler2D uTexture;
            uniform vec2 texelSize;
            uniform float uLightMode;

            void main () {
                vec3 c = texture2D(uTexture, vUv).rgb;

                // Fluid volumetric edge relief
                vec3 lc = texture2D(uTexture, vL).rgb;
                vec3 rc = texture2D(uTexture, vR).rgb;
                vec3 tc = texture2D(uTexture, vT).rgb;
                vec3 bc = texture2D(uTexture, vB).rgb;
                float dx = length(rc) - length(lc);
                float dy = length(tc) - length(bc);
                vec3 n = normalize(vec3(dx, dy, length(texelSize)));
                float diffuse = clamp(dot(n, vec3(0.0, 0.0, 1.0)) + 0.72, 0.72, 1.0);

                // Balanced medium neon plasma halo
                vec2 s1 = texelSize * 3.0;
                vec2 s2 = texelSize * 6.8;
                vec3 glow1 = (
                    texture2D(uTexture, vUv + vec2(s1.x, 0.0)).rgb +
                    texture2D(uTexture, vUv - vec2(s1.x, 0.0)).rgb +
                    texture2D(uTexture, vUv + vec2(0.0, s1.y)).rgb +
                    texture2D(uTexture, vUv - vec2(0.0, s1.y)).rgb
                ) * 0.25;

                vec3 glow2 = (
                    texture2D(uTexture, vUv + vec2(s2.x, s2.y)).rgb +
                    texture2D(uTexture, vUv + vec2(-s2.x, s2.y)).rgb +
                    texture2D(uTexture, vUv + vec2(s2.x, -s2.y)).rgb +
                    texture2D(uTexture, vUv + vec2(-s2.x, -s2.y)).rgb
                ) * 0.25;

                vec3 col = c * diffuse + glow1 * 0.34 + glow2 * 0.16;

                // Saturated cyber emerald trail with crisp incandescent mint-white core
                float peak = max(c.r, max(c.g, c.b));
                float hotCore = smoothstep(0.62, 1.65, peak) * (1.0 - uLightMode * 0.6);
                col = mix(col, vec3(0.88, 1.0, 0.95), hotCore * 0.68);

                // Clean tonal rolloff (vivid without chalky blowout)
                col = col / (1.0 + col * 0.42);

                // Premultiplied-safe alpha
                float peakOut = max(col.r, max(col.g, col.b));
                float a = clamp(peakOut * (1.0 + uLightMode * 0.25), peakOut, 1.0);
                gl_FragColor = vec4(col, a);
            }
            `
        );

        const copyProgram = createProgram(baseVertexShader, copyShader);
        const clearProgram = createProgram(baseVertexShader, clearShader);
        const splatProgram = createProgram(baseVertexShader, splatShader);
        const advectionProgram = createProgram(baseVertexShader, advectionShader);
        const divergenceProgram = createProgram(baseVertexShader, divergenceShader);
        const curlProgram = createProgram(baseVertexShader, curlShader);
        const vorticityProgram = createProgram(baseVertexShader, vorticityShader);
        const pressureProgram = createProgram(baseVertexShader, pressureShader);
        const gradientSubtractProgram = createProgram(baseVertexShader, gradientSubtractShader);
        const displayProgram = createProgram(baseVertexShader, displayShader);

        if (
            !copyProgram ||
            !clearProgram ||
            !splatProgram ||
            !advectionProgram ||
            !divergenceProgram ||
            !curlProgram ||
            !vorticityProgram ||
            !pressureProgram ||
            !gradientSubtractProgram ||
            !displayProgram
        ) {
            return null;
        }

        const quadBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, -1, 1, 1, 1, 1, -1]), gl.STATIC_DRAW);

        const indexBuf = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuf);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enableVertexAttribArray(0);

        function blit(target, clear) {
            if (!target) {
                gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
                gl.bindFramebuffer(gl.FRAMEBUFFER, null);
            } else {
                gl.viewport(0, 0, target.width, target.height);
                gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
            }
            if (clear) {
                gl.clearColor(0.0, 0.0, 0.0, 0.0);
                gl.clear(gl.COLOR_BUFFER_BIT);
            }
            gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
        }

        function createFBO(w, h, internalFormat, format, type, param) {
            gl.activeTexture(gl.TEXTURE0);
            const texture = gl.createTexture();
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, param);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, param);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);

            const fbo = gl.createFramebuffer();
            gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
            gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
            gl.viewport(0, 0, w, h);
            gl.clear(gl.COLOR_BUFFER_BIT);

            return {
                texture,
                fbo,
                width: w,
                height: h,
                texelSizeX: 1.0 / w,
                texelSizeY: 1.0 / h,
                attach(id) {
                    gl.activeTexture(gl.TEXTURE0 + id);
                    gl.bindTexture(gl.TEXTURE_2D, texture);
                    return id;
                }
            };
        }

        function createDoubleFBO(w, h, internalFormat, format, type, param) {
            let fbo1 = createFBO(w, h, internalFormat, format, type, param);
            let fbo2 = createFBO(w, h, internalFormat, format, type, param);
            return {
                width: w,
                height: h,
                texelSizeX: fbo1.texelSizeX,
                texelSizeY: fbo1.texelSizeY,
                get read() {
                    return fbo1;
                },
                set read(val) {
                    fbo1 = val;
                },
                get write() {
                    return fbo2;
                },
                set write(val) {
                    fbo2 = val;
                },
                swap() {
                    const tmp = fbo1;
                    fbo1 = fbo2;
                    fbo2 = tmp;
                }
            };
        }

        function destroyFBO(target) {
            if (!target) return;
            if (target.fbo) gl.deleteFramebuffer(target.fbo);
            if (target.texture) gl.deleteTexture(target.texture);
        }

        function resizeFBO(target, w, h, internalFormat, format, type, param) {
            const next = createFBO(w, h, internalFormat, format, type, param);
            gl.useProgram(copyProgram.program);
            gl.uniform1i(copyProgram.uniforms.uTexture, target.attach(0));
            blit(next, false);
            destroyFBO(target);
            return next;
        }

        function resizeDoubleFBO(target, w, h, internalFormat, format, type, param) {
            if (target.width === w && target.height === h) return target;
            target.read = resizeFBO(target.read, w, h, internalFormat, format, type, param);
            destroyFBO(target.write);
            target.write = createFBO(w, h, internalFormat, format, type, param);
            target.width = w;
            target.height = h;
            target.texelSizeX = 1.0 / w;
            target.texelSizeY = 1.0 / h;
            return target;
        }

        function getResolution(resolution) {
            let aspectRatio = gl.drawingBufferWidth / Math.max(1, gl.drawingBufferHeight);
            if (aspectRatio < 1) aspectRatio = 1.0 / aspectRatio;
            const min = Math.round(resolution);
            const max = Math.round(resolution * aspectRatio);
            return gl.drawingBufferWidth > gl.drawingBufferHeight
                ? { width: max, height: min }
                : { width: min, height: max };
        }

        let dye = null;
        let velocity = null;
        let divergence = null;
        let curl = null;
        let pressure = null;

        function resizeCanvas() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            const w = Math.max(2, Math.floor(window.innerWidth * dpr));
            const h = Math.max(2, Math.floor(window.innerHeight * dpr));
            if (canvas.width !== w || canvas.height !== h) {
                canvas.width = w;
                canvas.height = h;
                return true;
            }
            return false;
        }

        function initFramebuffers() {
            const simRes = getResolution(config.SIM_RESOLUTION);
            const dyeRes = getResolution(config.DYE_RESOLUTION);
            const filtering = supportLinearFiltering ? gl.LINEAR : gl.NEAREST;

            gl.disable(gl.BLEND);
            if (!dye) {
                dye = createDoubleFBO(
                    dyeRes.width,
                    dyeRes.height,
                    formatRGBA.internalFormat,
                    formatRGBA.format,
                    halfFloatTexType,
                    filtering
                );
            } else {
                dye = resizeDoubleFBO(
                    dye,
                    dyeRes.width,
                    dyeRes.height,
                    formatRGBA.internalFormat,
                    formatRGBA.format,
                    halfFloatTexType,
                    filtering
                );
            }

            if (!velocity) {
                velocity = createDoubleFBO(
                    simRes.width,
                    simRes.height,
                    formatRG.internalFormat,
                    formatRG.format,
                    halfFloatTexType,
                    filtering
                );
            } else {
                velocity = resizeDoubleFBO(
                    velocity,
                    simRes.width,
                    simRes.height,
                    formatRG.internalFormat,
                    formatRG.format,
                    halfFloatTexType,
                    filtering
                );
            }

            destroyFBO(divergence);
            divergence = createFBO(
                simRes.width,
                simRes.height,
                formatR.internalFormat,
                formatR.format,
                halfFloatTexType,
                gl.NEAREST
            );
            destroyFBO(curl);
            curl = createFBO(
                simRes.width,
                simRes.height,
                formatR.internalFormat,
                formatR.format,
                halfFloatTexType,
                gl.NEAREST
            );
            if (pressure) {
                destroyFBO(pressure.read);
                destroyFBO(pressure.write);
            }
            pressure = createDoubleFBO(
                simRes.width,
                simRes.height,
                formatR.internalFormat,
                formatR.format,
                halfFloatTexType,
                gl.NEAREST
            );
        }

        resizeCanvas();
        initFramebuffers();
        window.addEventListener(
            'resize',
            () => {
                if (resizeCanvas()) initFramebuffers();
            },
            { passive: true }
        );

        function splat(x, y, dx, dy, color, radiusMul) {
            const mul = radiusMul || 1;
            const velRad = config.VELOCITY_RADIUS * mul;
            const dyeRad = config.SPLAT_RADIUS * mul;

            gl.disable(gl.BLEND);
            gl.useProgram(splatProgram.program);
            gl.uniform1i(splatProgram.uniforms.uTarget, velocity.read.attach(0));
            gl.uniform1f(splatProgram.uniforms.aspectRatio, canvas.width / Math.max(1, canvas.height));
            gl.uniform2f(splatProgram.uniforms.point, x, y);
            gl.uniform3f(splatProgram.uniforms.color, dx, dy, 0.0);
            gl.uniform1f(splatProgram.uniforms.radius, velRad);
            blit(velocity.write, false);
            velocity.swap();

            gl.uniform1i(splatProgram.uniforms.uTarget, dye.read.attach(0));
            gl.uniform3f(splatProgram.uniforms.color, color.r, color.g, color.b);
            gl.uniform1f(splatProgram.uniforms.radius, dyeRad);
            blit(dye.write, false);
            dye.swap();
        }

        function step(dt) {
            gl.disable(gl.BLEND);

            // Curl
            gl.useProgram(curlProgram.program);
            gl.uniform2f(curlProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
            gl.uniform1i(curlProgram.uniforms.uVelocity, velocity.read.attach(0));
            blit(curl, false);

            // Vorticity confinement (creates organic swirling tendrils)
            gl.useProgram(vorticityProgram.program);
            gl.uniform2f(vorticityProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
            gl.uniform1i(vorticityProgram.uniforms.uVelocity, velocity.read.attach(0));
            gl.uniform1i(vorticityProgram.uniforms.uCurl, curl.attach(1));
            gl.uniform1f(vorticityProgram.uniforms.curl, config.CURL);
            gl.uniform1f(vorticityProgram.uniforms.dt, dt);
            blit(velocity.write, false);
            velocity.swap();

            // Divergence
            gl.useProgram(divergenceProgram.program);
            gl.uniform2f(divergenceProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
            gl.uniform1i(divergenceProgram.uniforms.uVelocity, velocity.read.attach(0));
            blit(divergence, false);

            // Clear pressure
            gl.useProgram(clearProgram.program);
            gl.uniform1i(clearProgram.uniforms.uTexture, pressure.read.attach(0));
            gl.uniform1f(clearProgram.uniforms.value, config.PRESSURE);
            blit(pressure.write, false);
            pressure.swap();

            // Jacobi pressure solver
            gl.useProgram(pressureProgram.program);
            gl.uniform2f(pressureProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
            gl.uniform1i(pressureProgram.uniforms.uDivergence, divergence.attach(0));
            for (let i = 0; i < config.PRESSURE_ITERATIONS; i++) {
                gl.uniform1i(pressureProgram.uniforms.uPressure, pressure.read.attach(1));
                blit(pressure.write, false);
                pressure.swap();
            }

            // Gradient subtract (divergence-free velocity projection)
            gl.useProgram(gradientSubtractProgram.program);
            gl.uniform2f(gradientSubtractProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
            gl.uniform1i(gradientSubtractProgram.uniforms.uPressure, pressure.read.attach(0));
            gl.uniform1i(gradientSubtractProgram.uniforms.uVelocity, velocity.read.attach(1));
            blit(velocity.write, false);
            velocity.swap();

            // Advect velocity
            gl.useProgram(advectionProgram.program);
            gl.uniform2f(advectionProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
            if (!supportLinearFiltering) {
                gl.uniform2f(advectionProgram.uniforms.dyeTexelSize, velocity.texelSizeX, velocity.texelSizeY);
            }
            const velId = velocity.read.attach(0);
            gl.uniform1i(advectionProgram.uniforms.uVelocity, velId);
            gl.uniform1i(advectionProgram.uniforms.uSource, velId);
            gl.uniform1f(advectionProgram.uniforms.dt, dt);
            gl.uniform1f(advectionProgram.uniforms.dissipation, config.VELOCITY_DISSIPATION);
            blit(velocity.write, false);
            velocity.swap();

            // Advect dye
            if (!supportLinearFiltering) {
                gl.uniform2f(advectionProgram.uniforms.dyeTexelSize, dye.texelSizeX, dye.texelSizeY);
            }
            gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.read.attach(0));
            gl.uniform1i(advectionProgram.uniforms.uSource, dye.read.attach(1));
            gl.uniform1f(advectionProgram.uniforms.dissipation, config.DENSITY_DISSIPATION);
            blit(dye.write, false);
            dye.swap();
        }

        function render() {
            gl.disable(gl.BLEND);
            gl.useProgram(displayProgram.program);
            gl.uniform2f(
                displayProgram.uniforms.texelSize,
                1.0 / Math.max(1, canvas.width),
                1.0 / Math.max(1, canvas.height)
            );
            gl.uniform1i(displayProgram.uniforms.uTexture, dye.read.attach(0));
            gl.uniform1f(displayProgram.uniforms.uLightMode, isLightTheme() ? 1.0 : 0.0);
            blit(null, true);
        }

        let running = false;
        let lastTime = performance.now();
        let lastActivity = 0;

        function wake() {
            lastActivity = performance.now();
            if (!running) {
                running = true;
                lastTime = performance.now();
                window.requestAnimationFrame(loop);
            }
        }

        function loop(now) {
            if (document.hidden) {
                running = false;
                return;
            }
            const dt = Math.min((now - lastTime) / 1000, 0.01667);
            lastTime = now;

            step(dt);
            render();

            if (now - lastActivity < 3400) {
                window.requestAnimationFrame(loop);
            } else {
                // Fully settled: clear display buffer and sleep at 0% GPU
                gl.bindFramebuffer(gl.FRAMEBUFFER, null);
                gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
                gl.clearColor(0.0, 0.0, 0.0, 0.0);
                gl.clear(gl.COLOR_BUFFER_BIT);
                running = false;
            }
        }

        function injectStroke(x0, y0, x1, y1) {
            const w = Math.max(1, window.innerWidth);
            const h = Math.max(1, window.innerHeight);
            const dist = Math.hypot(x1 - x0, y1 - y0);
            if (dist < 0.25) return;

            const steps = Math.max(1, Math.min(14, Math.ceil(dist / 6)));
            const aspect = w / h;
            let rawDx = (x1 - x0) / w;
            let rawDy = -(y1 - y0) / h;
            if (aspect < 1) rawDx *= aspect;
            else rawDy /= aspect;

            const maxStepVel = 170;
            const overlapNorm = 1 / Math.min(steps, 3.0);
            const vx = Math.max(-maxStepVel, Math.min(maxStepVel, rawDx * config.SPLAT_FORCE * overlapNorm));
            const vy = Math.max(-maxStepVel, Math.min(maxStepVel, rawDy * config.SPLAT_FORCE * overlapNorm));

            const speedBoost = 0.85 + Math.min(dist * 0.013, 0.7);
            const dyeAtten = 1 / Math.max(1, steps * 0.48);
            const color = createFluidColor(performance.now() * 0.001, speedBoost * dyeAtten);
            const radiusMul = 0.9 + Math.min(dist * 0.005, 0.4);

            for (let i = 1; i <= steps; i++) {
                const t = i / steps;
                const px = (x0 + (x1 - x0) * t) / w;
                const py = 1.0 - (y0 + (y1 - y0) * t) / h;
                splat(px, py, vx, vy, color, radiusMul);
            }
            wake();
        }

        function injectBurst(clientX, clientY) {
            const w = Math.max(1, window.innerWidth);
            const h = Math.max(1, window.innerHeight);
            const px = clientX / w;
            const py = 1.0 - clientY / h;
            const col = createFluidColor(performance.now() * 0.001, 0.95);

            for (let i = 0; i < 4; i++) {
                const a = (i / 4) * Math.PI * 2 + Math.random() * 0.7;
                const force = 85 + Math.random() * 45;
                splat(px, py, Math.cos(a) * force, Math.sin(a) * force, col, 1.05);
            }
            wake();
        }

        return { injectStroke, injectBurst };
    }

    function init2DFallbackTrail(canvas) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        const points = [];
        let running = false;

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(window.innerWidth * dpr);
            canvas.height = Math.floor(window.innerHeight * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        resize();
        window.addEventListener('resize', resize, { passive: true });

        function render() {
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            for (let i = points.length - 1; i >= 0; i--) {
                const p = points[i];
                p.life -= 0.024;
                p.x += p.vx;
                p.y += p.vy;
                p.vx *= 0.94;
                p.vy *= 0.94;
                if (p.life <= 0) points.splice(i, 1);
            }

            if (points.length > 2) {
                const rgb = getAccentRGB();
                ctx.save();
                ctx.lineCap = 'round';
                ctx.lineJoin = 'round';
                ctx.globalCompositeOperation = isLightTheme() ? 'source-over' : 'lighter';
                for (let i = 1; i < points.length; i++) {
                    const prev = points[i - 1];
                    const curr = points[i];
                    const t = curr.life;
                    if (t <= 0) continue;
                    const mx = (prev.x + curr.x) * 0.5;
                    const my = (prev.y + curr.y) * 0.5;

                    ctx.beginPath();
                    ctx.moveTo(prev.x, prev.y);
                    ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
                    ctx.strokeStyle = `rgba(${rgb}, ${(t * 0.24).toFixed(3)})`;
                    ctx.lineWidth = Math.max(2, t * 26);
                    ctx.stroke();

                    ctx.beginPath();
                    ctx.moveTo(prev.x, prev.y);
                    ctx.quadraticCurveTo(prev.x, prev.y, mx, my);
                    ctx.strokeStyle = `rgba(220, 255, 240, ${(t * 0.78).toFixed(3)})`;
                    ctx.lineWidth = Math.max(0.8, t * 3.2);
                    ctx.stroke();
                }
                ctx.restore();
            }

            if (points.length > 0) window.requestAnimationFrame(render);
            else running = false;
        }

        return {
            injectStroke(x0, y0, x1, y1) {
                const vx = Math.max(-3, Math.min(3, (x1 - x0) * 0.09));
                const vy = Math.max(-3, Math.min(3, (y1 - y0) * 0.09));
                points.push({ x: x1, y: y1, vx, vy, life: 1 });
                if (points.length > 48) points.shift();
                if (!running) {
                    running = true;
                    window.requestAnimationFrame(render);
                }
            },
            injectBurst(x, y) {
                for (let i = 0; i < 6; i++) {
                    const a = (i / 6) * Math.PI * 2;
                    points.push({ x, y, vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 2.4, life: 0.85 });
                }
                if (!running) {
                    running = true;
                    window.requestAnimationFrame(render);
                }
            }
        };
    }

    function initMicroSparks(canvas) {
        const ctx = canvas.getContext('2d');
        if (!ctx) return null;
        const sparks = [];
        let running = false;

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.floor(window.innerWidth * dpr);
            canvas.height = Math.floor(window.innerHeight * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        resize();
        window.addEventListener('resize', resize, { passive: true });

        function loop() {
            ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
            const rgb = getAccentRGB();

            for (let i = sparks.length - 1; i >= 0; i--) {
                const s = sparks[i];
                s.x += s.vx;
                s.y += s.vy;
                s.vx *= 0.96;
                s.vy *= 0.96;
                s.life -= s.decay;
                if (s.life <= 0) {
                    sparks.splice(i, 1);
                    continue;
                }
                const a = Math.min(1, s.life);
                ctx.fillStyle = `rgba(${rgb}, ${(a * 0.45).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r * 2.4, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = `rgba(232, 255, 244, ${(a * 0.95).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
            }

            if (sparks.length > 0 && !document.hidden) {
                window.requestAnimationFrame(loop);
            } else {
                running = false;
            }
        }

        function spawn(x, y, vx, vy, count) {
            for (let i = 0; i < count; i++) {
                if (sparks.length > 36) sparks.shift();
                const spread = (Math.random() - 0.5) * 1.9;
                sparks.push({
                    x: x + (Math.random() - 0.5) * 10,
                    y: y + (Math.random() - 0.5) * 10,
                    vx: vx * 0.08 + (Math.random() - 0.5) * 1.4 + spread * 0.35,
                    vy: vy * 0.08 + (Math.random() - 0.5) * 1.4 - 0.15,
                    r: 0.9 + Math.random() * 1.25,
                    life: 0.8 + Math.random() * 0.4,
                    decay: 0.018 + Math.random() * 0.018
                });
            }
            if (!running) {
                running = true;
                window.requestAnimationFrame(loop);
            }
        }

        return { spawn };
    }

    if (trailCanvas && finePointer && !prefersReducedMotion) {
        try {
            fluidController = initWebGLFluid(trailCanvas);
        } catch (e) {
            fluidController = null;
        }
        if (!fluidController) {
            fluidController = init2DFallbackTrail(trailCanvas);
        }
    }

    if (sparkCanvas && finePointer && !prefersReducedMotion) {
        sparkController = initMicroSparks(sparkCanvas);
    }

    /* ======================================================================
       1B. Precision Center Dot + Rotating & Snapping 4-Corner Target Cursor
           (Continuous Diamond Rotation While Free, Seamless Lock on Hover)
    ====================================================================== */
    if (finePointer && !prefersReducedMotion && (fluidController || snapReticle)) {
        const SNAP_SELECTOR =
            '[data-reticle], a, button, .acc-panel, .skill-domain-tab, .service-card, .note-card, .repo-card, .profile-pill, .accent-swatch';

        let lastPtrX = 0;
        let lastPtrY = 0;
        let hasPtr = false;

        let targetEl = null;
        let curX = -100;
        let curY = -100;
        let curW = 28;
        let curH = 28;
        let destX = -100;
        let destY = -100;
        let destW = 28;
        let destH = 28;
        let mouseX = -100;
        let mouseY = -100;
        let ringAngle = 0;
        let ringScale = 1;
        let targetScale = 1;
        let reticleRunning = false;
        let reticleVisible = false;
        let prevFrameTime = performance.now();
        let sparkThrottle = 0;

        function updateReticleFrame(now) {
            const dt = Math.min((now - prevFrameTime) / 1000, 0.05);
            prevFrameTime = now;
            const lerp = 1 - Math.pow(0.0005, dt);

            if (targetEl && document.body.contains(targetEl)) {
                const r = targetEl.getBoundingClientRect();
                const pad = 7;
                const cx = r.left + r.width * 0.5;
                const cy = r.top + r.height * 0.5;
                const magX = Math.max(-4, Math.min(4, (mouseX - cx) * 0.06));
                const magY = Math.max(-4, Math.min(4, (mouseY - cy) * 0.06));
                destX = r.left - pad + magX;
                destY = r.top - pad + magY;
                destW = r.width + pad * 2;
                destH = r.height + pad * 2;

                // Smoothly lock rotation onto nearest 90° right-angle axis
                const lockAngle = Math.round(ringAngle / 90) * 90;
                ringAngle += (lockAngle - ringAngle) * lerp;
            } else {
                destW = 28;
                destH = 28;
                destX = mouseX - 14;
                destY = mouseY - 14;
                // Continuous smooth tactical radar spin when free
                ringAngle = (ringAngle + dt * 135) % 36000;
            }

            curX += (destX - curX) * lerp;
            curY += (destY - curY) * lerp;
            curW += (destW - curW) * lerp;
            curH += (destH - curH) * lerp;
            ringScale += (targetScale - ringScale) * lerp;

            if (snapReticle) {
                snapReticle.style.width = `${curW.toFixed(1)}px`;
                snapReticle.style.height = `${curH.toFixed(1)}px`;
                snapReticle.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
            }
            if (reticleRing) {
                reticleRing.style.transform = `rotate(${ringAngle.toFixed(1)}deg) scale(${ringScale.toFixed(3)})`;
            }

            if (reticleVisible && !document.hidden) {
                window.requestAnimationFrame(updateReticleFrame);
            } else {
                reticleRunning = false;
            }
        }

        document.addEventListener(
            'pointermove',
            (e) => {
                if (e.pointerType === 'touch') return;

                document.documentElement.classList.add('has-custom-cursor');
                mouseX = e.clientX;
                mouseY = e.clientY;

                // Instant zero-latency tracking for precision center dot
                if (cursorDot) {
                    cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
                    cursorDot.classList.add('is-visible');
                }

                // Inject continuous WebGL Navier-Stokes fluid plasma stroke + micro-sparks
                if (hasPtr) {
                    fluidController?.injectStroke(lastPtrX, lastPtrY, mouseX, mouseY);
                    const dist = Math.hypot(mouseX - lastPtrX, mouseY - lastPtrY);
                    const now = performance.now();
                    if (sparkController && dist > 6 && now - sparkThrottle > 42) {
                        sparkThrottle = now;
                        sparkController.spawn(mouseX, mouseY, mouseX - lastPtrX, mouseY - lastPtrY, dist > 26 ? 2 : 1);
                    }
                } else {
                    hasPtr = true;
                    curX = mouseX - 14;
                    curY = mouseY - 14;
                    fluidController?.injectStroke(mouseX - 2, mouseY - 2, mouseX, mouseY);
                }
                lastPtrX = mouseX;
                lastPtrY = mouseY;

                // Tactical bracket snapping (exclude portrait stage which has its own frame brackets)
                let hit = e.target && e.target.closest ? e.target.closest(SNAP_SELECTOR) : null;
                if (hit && hit.id === 'cyberPortraitStage') hit = null;
                if (hit && hit.closest && hit.closest('#cyberPortraitStage')) hit = null;

                if (hit) {
                    targetEl = hit;
                    snapReticle?.classList.add('is-snapped');
                } else {
                    targetEl = null;
                    snapReticle?.classList.remove('is-snapped');
                }

                if (!reticleVisible) {
                    reticleVisible = true;
                    snapReticle?.classList.add('is-visible');
                }
                if (!reticleRunning) {
                    reticleRunning = true;
                    prevFrameTime = performance.now();
                    window.requestAnimationFrame(updateReticleFrame);
                }
            },
            { passive: true }
        );

        document.addEventListener(
            'pointerdown',
            (e) => {
                if (e.pointerType === 'touch') return;
                targetScale = 0.82;
                cursorDot?.classList.add('is-pressed');
                fluidController?.injectBurst(e.clientX, e.clientY);
                sparkController?.spawn(e.clientX, e.clientY, 0, 0, 5);
            },
            { passive: true }
        );

        window.addEventListener(
            'pointerup',
            () => {
                targetScale = 1;
                cursorDot?.classList.remove('is-pressed');
            },
            { passive: true }
        );

        document.addEventListener('pointerleave', () => {
            reticleVisible = false;
            targetEl = null;
            hasPtr = false;
            snapReticle?.classList.remove('is-visible', 'is-snapped');
            cursorDot?.classList.remove('is-visible', 'is-pressed');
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

    // 2B. About Statement Rotating Typewriter Word ("I engineer trust. |")
    const aboutTypeword = document.getElementById('aboutTypeword');
    if (aboutTypeword && !prefersReducedMotion) {
        const ABOUT_WORDS = ['trust.', 'systems.', 'clarity.', 'impact.'];
        let awIdx = 0;
        let charIdx = ABOUT_WORDS[0].length;
        let deleting = false;

        function tickTypeword() {
            if (document.hidden) {
                setTimeout(tickTypeword, 600);
                return;
            }
            const word = ABOUT_WORDS[awIdx];
            if (!deleting) {
                if (charIdx < word.length) {
                    charIdx += 1;
                    aboutTypeword.textContent = word.slice(0, charIdx);
                    setTimeout(tickTypeword, 85);
                } else {
                    deleting = true;
                    setTimeout(tickTypeword, 2400);
                }
            } else {
                if (charIdx > 0) {
                    charIdx -= 1;
                    aboutTypeword.textContent = word.slice(0, charIdx);
                    setTimeout(tickTypeword, 48);
                } else {
                    deleting = false;
                    awIdx = (awIdx + 1) % ABOUT_WORDS.length;
                    setTimeout(tickTypeword, 260);
                }
            }
        }

        setTimeout(() => {
            deleting = true;
            tickTypeword();
        }, 2800);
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

            const halo = gCtx.createRadialGradient(CX, CY, RADIUS * 0.2, CX, CY, RADIUS * 1.42);
            halo.addColorStop(0, `rgba(${rgb}, ${light ? 0.14 : 0.22})`);
            halo.addColorStop(0.65, `rgba(${rgb}, ${light ? 0.06 : 0.09})`);
            halo.addColorStop(1, 'rgba(0,0,0,0)');
            gCtx.fillStyle = halo;
            gCtx.beginPath();
            gCtx.arc(CX, CY, RADIUS * 1.42, 0, Math.PI * 2);
            gCtx.fill();

            gCtx.strokeStyle = `rgba(${rgb}, ${light ? 0.45 : 0.55})`;
            gCtx.lineWidth = 1.6;
            gCtx.beginPath();
            gCtx.arc(CX, CY, RADIUS, 0, Math.PI * 2);
            gCtx.stroke();

            gCtx.strokeStyle = `rgba(${rgb}, ${light ? 0.14 : 0.16})`;
            gCtx.lineWidth = 1;
            [-0.5, 0, 0.5].forEach((lat) => {
                const rLat = Math.sqrt(1 - lat * lat);
                gCtx.beginPath();
                for (let stepIdx = 0; stepIdx <= 48; stepIdx++) {
                    const a = (stepIdx / 48) * Math.PI * 2;
                    const p = project({ x: Math.cos(a) * rLat, y: lat, z: Math.sin(a) * rLat });
                    if (stepIdx === 0) gCtx.moveTo(p.x, p.y);
                    else gCtx.lineTo(p.x, p.y);
                }
                gCtx.stroke();
            });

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

            const projected = sphereDots.map((d) => ({ p: project(d), land: d.land }));
            projected.sort((a, b) => a.p.z - b.p.z);

            projected.forEach(({ p, land }) => {
                const depth = (p.z + 1) * 0.5;
                const alpha = (land ? 0.2 + depth * 0.8 : 0.07 + depth * 0.28) * (light ? 0.85 : 1);
                const radius = (land ? 1.45 + depth * 1.45 : 0.8 + depth * 0.7) * p.scale;
                gCtx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
                gCtx.beginPath();
                gCtx.arc(p.x, p.y, radius, 0, Math.PI * 2);
                gCtx.fill();
            });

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
                const nx = (e.clientX - rect.left) / rect.width - 0.5;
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
