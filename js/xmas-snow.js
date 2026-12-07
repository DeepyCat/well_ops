(() => {
    'use strict';

    if (window.__OPS_XMAS_SNOW_INIT__) return;
    try {
        if (window.self !== window.top) return;
    } catch (e) {
        return;
    }
    window.__OPS_XMAS_SNOW_INIT__ = true;

    const XMAS_KEY = 'selectedXmasMode';
    const STATE_KEY = 'ops_xmas_snow_state_v1';
    const MAX_STATE_AGE_MS = 10 * 60 * 1000;
    const MAX_CATCHUP_MS = 2500;
    const CHECKPOINT_INTERVAL_MS = 1500;

    // Exact react-snowfall@2.4.0 configuration from frengp_nas-Online
    const SNOW_CFG = {
        snowflakeCount: 240,
        color: 'rgba(228, 228, 231, 0.78)',
        radius: [1.0, 3.2],
        speed: [0.5, 1.6],
        wind: [0, 0.7],
        changeFrequency: 200
    };
    const TARGET_FRAME_TIME = 1000 / 60;
    const TWO_PI = Math.PI * 2;

    const random = (min, max) => Math.random() * (max - min) + min;
    const lerp = (start, end, normal) => (1 - normal) * start + normal * end;

    function isStoredEnabled() {
        try {
            const v = localStorage.getItem(XMAS_KEY);
            return v !== 'off' && v !== 'false';
        } catch (e) {
            return true;
        }
    }

    function boot() {
        if (!document.body) return;

        if (!document.getElementById('ops-xmas-snow-style')) {
            const st = document.createElement('style');
            st.id = 'ops-xmas-snow-style';
            st.textContent =
                '#xmas-snow{' +
                'position:fixed!important;top:0!important;left:0!important;' +
                'width:100vw!important;height:100vh!important;' +
                'pointer-events:none!important;user-select:none!important;' +
                'z-index:99990!important;background:transparent!important;display:none;' +
                '}' +
                'body.xmas #xmas-snow{display:block!important;}';
            (document.head || document.documentElement).appendChild(st);
        }

        let $snow = document.getElementById('xmas-snow');
        if (!$snow) {
            $snow = document.createElement('canvas');
            $snow.id = 'xmas-snow';
            $snow.className = 'xmas-snow';
            $snow.setAttribute('aria-hidden', 'true');
            document.body.appendChild($snow);
        }

        const ctx = $snow.getContext ? $snow.getContext('2d') : null;
        let offsetWidth = 0;
        let offsetHeight = 0;
        let rafId = 0;
        let lastUpdate = Date.now();
        let lastCheckpoint = 0;
        let snowflakes = [];

        function createFlake(spreadAcrossScreen) {
            const w = Math.max(offsetWidth, 320);
            const h = Math.max(offsetHeight, 400);
            return {
                x: random(0, w),
                y: spreadAcrossScreen ? random(-h * 0.1, h) : random(-h, 0),
                radius: random(SNOW_CFG.radius[0], SNOW_CFG.radius[1]),
                speed: random(SNOW_CFG.speed[0], SNOW_CFG.speed[1]),
                wind: random(SNOW_CFG.wind[0], SNOW_CFG.wind[1]),
                nextSpeed: random(SNOW_CFG.speed[0], SNOW_CFG.speed[1]),
                nextWind: random(SNOW_CFG.wind[0], SNOW_CFG.wind[1]),
                changeFrequency: random(SNOW_CFG.changeFrequency, SNOW_CFG.changeFrequency * 1.5),
                framesSinceLastUpdate: 0
            };
        }

        function measureCanvas() {
            offsetWidth = $snow.offsetWidth || window.innerWidth || 1024;
            offsetHeight = $snow.offsetHeight || window.innerHeight || 768;
            if ($snow.width !== offsetWidth) $snow.width = offsetWidth;
            if ($snow.height !== offsetHeight) $snow.height = offsetHeight;
        }

        function updateFlake(f, framesPassed) {
            const wrapW = offsetWidth + f.radius * 2;
            const wrapH = offsetHeight + f.radius * 2;

            f.x = (f.x + f.wind * framesPassed) % wrapW;
            if (f.x > offsetWidth + f.radius) f.x = -f.radius;
            else if (f.x < -f.radius) f.x = offsetWidth + f.radius;

            f.y = (f.y + f.speed * framesPassed) % wrapH;
            if (f.y > offsetHeight + f.radius) f.y = -f.radius;
            else if (f.y < -offsetHeight - f.radius) f.y = -f.radius;

            f.speed = lerp(f.speed, f.nextSpeed, 0.01);
            f.wind = lerp(f.wind, f.nextWind, 0.01);

            f.framesSinceLastUpdate += framesPassed;
            if (f.framesSinceLastUpdate > f.changeFrequency) {
                f.nextSpeed = random(SNOW_CFG.speed[0], SNOW_CFG.speed[1]);
                f.nextWind = random(SNOW_CFG.wind[0], SNOW_CFG.wind[1]);
                f.framesSinceLastUpdate = 0;
            }
        }

        function drawSnow() {
            if (!ctx || !offsetWidth || !offsetHeight) return;
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, offsetWidth, offsetHeight);
            ctx.beginPath();
            for (let i = 0; i < snowflakes.length; i++) {
                const f = snowflakes[i];
                ctx.moveTo(f.x, f.y);
                ctx.arc(f.x, f.y, f.radius, 0, TWO_PI);
            }
            ctx.fillStyle = SNOW_CFG.color;
            ctx.fill();
        }

        function saveSnowState(alsoLocal) {
            if (!snowflakes.length || !offsetWidth || !offsetHeight) return;
            if (!document.body.classList.contains('xmas')) return;
            const payload = JSON.stringify({
                ts: Date.now(),
                w: offsetWidth,
                h: offsetHeight,
                f: snowflakes.map(s => [
                    +s.x.toFixed(2),
                    +s.y.toFixed(2),
                    +s.radius.toFixed(2),
                    +s.speed.toFixed(3),
                    +s.wind.toFixed(3),
                    +s.nextSpeed.toFixed(3),
                    +s.nextWind.toFixed(3),
                    Math.round(s.changeFrequency),
                    Math.round(s.framesSinceLastUpdate)
                ])
            });
            try { sessionStorage.setItem(STATE_KEY, payload); } catch (e) {}
            if (alsoLocal) {
                try { localStorage.setItem(STATE_KEY, payload); } catch (e) {}
            }
        }

        function readLatestSnapshot() {
            const now = Date.now();
            let best = null;
            for (const store of [
                () => { try { return sessionStorage.getItem(STATE_KEY); } catch (e) { return null; } },
                () => { try { return localStorage.getItem(STATE_KEY); } catch (e) { return null; } }
            ]) {
                const raw = store();
                if (!raw) continue;
                try {
                    const parsed = JSON.parse(raw);
                    if (
                        parsed &&
                        typeof parsed.ts === 'number' &&
                        now - parsed.ts >= -5000 &&
                        now - parsed.ts <= MAX_STATE_AGE_MS &&
                        parsed.w > 0 &&
                        parsed.h > 0 &&
                        Array.isArray(parsed.f) &&
                        parsed.f.length > 0
                    ) {
                        if (!best || parsed.ts > best.ts) best = parsed;
                    }
                } catch (e) {}
            }
            return best;
        }

        function restoreOrInitSnowflakes() {
            measureCanvas();
            const snap = readLatestSnapshot();
            if (snap) {
                const sx = offsetWidth / snap.w;
                const sy = offsetHeight / snap.h;
                const catchupMs = Math.max(0, Math.min(MAX_CATCHUP_MS, Date.now() - snap.ts));
                const catchupFrames = catchupMs / TARGET_FRAME_TIME;

                snowflakes = snap.f.slice(0, SNOW_CFG.snowflakeCount).map(arr => ({
                    x: Number(arr[0]) * sx,
                    y: Number(arr[1]) * sy,
                    radius: Number(arr[2]) || 1.8,
                    speed: Number(arr[3]) || 1.0,
                    wind: Number(arr[4]) || 0.2,
                    nextSpeed: Number(arr[5]) || 1.0,
                    nextWind: Number(arr[6]) || 0.2,
                    changeFrequency: Number(arr[7]) || 240,
                    framesSinceLastUpdate: Number(arr[8]) || 0
                }));
                while (snowflakes.length < SNOW_CFG.snowflakeCount) {
                    snowflakes.push(createFlake(true));
                }
                if (catchupFrames > 0) {
                    for (let i = 0; i < snowflakes.length; i++) {
                        updateFlake(snowflakes[i], catchupFrames);
                    }
                }
                return true;
            }

            snowflakes = [];
            for (let i = 0; i < SNOW_CFG.snowflakeCount; i++) {
                snowflakes.push(createFlake(true));
            }
            return false;
        }

        function resizeSnow() {
            if (!ctx) return;
            const prevW = offsetWidth;
            const prevH = offsetHeight;
            measureCanvas();
            if (prevW > 0 && prevH > 0 && snowflakes.length > 0 && (prevW !== offsetWidth || prevH !== offsetHeight)) {
                const sx = offsetWidth / prevW;
                const sy = offsetHeight / prevH;
                for (let i = 0; i < snowflakes.length; i++) {
                    snowflakes[i].x *= sx;
                    snowflakes[i].y *= sy;
                }
            }
            while (snowflakes.length < SNOW_CFG.snowflakeCount) {
                snowflakes.push(createFlake(true));
            }
            if (snowflakes.length > SNOW_CFG.snowflakeCount) {
                snowflakes.length = SNOW_CFG.snowflakeCount;
            }
        }

        function loop() {
            rafId = 0;
            if (!ctx || !document.body.classList.contains('xmas') || document.hidden) return;
            const now = Date.now();
            const msPassed = Math.max(4, Math.min(100, now - lastUpdate));
            lastUpdate = now;

            const framesPassed = msPassed / TARGET_FRAME_TIME;
            for (let i = 0; i < snowflakes.length; i++) {
                updateFlake(snowflakes[i], framesPassed);
            }
            drawSnow();

            if (now - lastCheckpoint >= CHECKPOINT_INTERVAL_MS) {
                lastCheckpoint = now;
                saveSnowState(false);
            }

            rafId = requestAnimationFrame(loop);
        }

        function syncToggleButton(enabled) {
            const $btn = document.getElementById('xmas-btn');
            if (!$btn) return;
            $btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
            $btn.title = enabled ? 'Vypnout vánoční efekty' : 'Zapnout vánoční efekty';
        }

        function syncSnowLoop(restoreFirst) {
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
            }
            if (document.body.classList.contains('xmas') && !document.hidden) {
                if (restoreFirst || snowflakes.length === 0) {
                    restoreOrInitSnowflakes();
                } else {
                    resizeSnow();
                }
                drawSnow();
                lastUpdate = Date.now();
                lastCheckpoint = lastUpdate;
                rafId = requestAnimationFrame(loop);
            } else if (ctx && offsetWidth && offsetHeight) {
                ctx.clearRect(0, 0, offsetWidth, offsetHeight);
            }
        }

        function setEnabled(enabled, persist = true) {
            const on = Boolean(enabled);
            if (!on) saveSnowState(true);
            document.body.classList.toggle('xmas', on);
            syncToggleButton(on);
            if (persist) {
                try { localStorage.setItem(XMAS_KEY, on ? 'on' : 'off'); } catch (e) {}
            }
            syncSnowLoop(on && snowflakes.length === 0);
        }

        // Save exact snowflake coordinates right on link click & page unload
        document.addEventListener('click', e => {
            const link = e.target && typeof e.target.closest === 'function' ? e.target.closest('a[href]') : null;
            if (link) saveSnowState(true);
        }, true);

        window.addEventListener('pagehide', () => saveSnowState(true));
        window.addEventListener('beforeunload', () => saveSnowState(true));

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                saveSnowState(true);
                syncSnowLoop(false);
            } else {
                syncSnowLoop(false);
            }
        });

        window.addEventListener('pageshow', e => {
            const enabled = isStoredEnabled();
            document.body.classList.toggle('xmas', enabled);
            syncToggleButton(enabled);
            if (e && e.persisted) {
                syncSnowLoop(true);
            } else if (!rafId && enabled) {
                syncSnowLoop(false);
            }
        });

        window.addEventListener('focus', () => {
            if (!rafId && document.body.classList.contains('xmas')) syncSnowLoop(false);
        });

        window.addEventListener('storage', e => {
            if (e && e.key === XMAS_KEY) {
                setEnabled(e.newValue !== 'off' && e.newValue !== 'false', false);
            }
        });

        if (typeof ResizeObserver === 'function') {
            new ResizeObserver(() => {
                if (document.body.classList.contains('xmas')) resizeSnow();
            }).observe($snow);
        }
        window.addEventListener('resize', () => {
            if (document.body.classList.contains('xmas')) resizeSnow();
        });

        window.OPS_XMAS = {
            isEnabled: () => document.body.classList.contains('xmas'),
            setEnabled: on => setEnabled(on, true),
            toggle: () => setEnabled(!document.body.classList.contains('xmas'), true),
            saveState: () => saveSnowState(true),
            restoreState: () => syncSnowLoop(true)
        };

        setEnabled(isStoredEnabled(), false);
    }

    if (document.body) {
        boot();
    } else {
        document.addEventListener('DOMContentLoaded', boot, { once: true });
    }
})();
