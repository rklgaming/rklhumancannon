/* Stunt Cannon guide - the interactive parts.
   The practice range follows the script's own rules (shared/util.lua + client/ride.lua): the power bar, the fuse, the exact
   flight arc, the poses, the Air Combo and the stunt roll. Its numbers come from data.js (made from config.lua). */
(() => {
    'use strict';
    const SC = window.SC;
    if (!SC) return;
    const $ = (id) => document.getElementById(id);
    const clone = (o) => JSON.parse(JSON.stringify(o));
    const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
    const lerp = (a, b, t) => a + (b - a) * t;
    const rad = (d) => (d * Math.PI) / 180;
    const fmt = (n, d = 0) => Number(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const store = {
        get(k, d) { try { const v = localStorage.getItem('sc_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
        set(k, v) { try { localStorage.setItem('sc_' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
    };

    const DEF = clone(SC.config);          // the script's defaults
    const CFG = clone(SC.config);          // live: the settings builder changes these, the practice range reads them
    const KINDS = SC.kinds;
    const KIND = Object.fromEntries(KINDS.map((k) => [k.key, k]));
    $('verTag').textContent = 'v' + SC.version;

    // ------------------------------------------------------------------------------------------- the script's maths
    const M = {
        speed(k, p, perfect, mult) {
            p = Math.max(clamp(p, 0, 1), CFG.Power.MinPower || 0);
            let v = lerp(k.speedMin, k.speedMax, p);
            if (perfect) v *= CFG.Power.PerfectBonus || 1;
            return v * (mult || 1);
        },
        launch(k, pitch) {
            const dx = Math.cos(rad(pitch)), dz = Math.sin(rad(pitch));
            const pz = k.deck + k.trunnion;
            const m = { x: dx * k.muzzle, z: pz + dz * k.muzzle };
            const s = { x: m.x + dx * k.ahead, z: m.z + dz * k.ahead };
            return { m, s, dx, dz, pz };
        },
        // the aim card's number: the full arc down to the ground, measured from the muzzle
        preview(k, pitch, v) {
            const L = M.launch(k, pitch), g = CFG.Gravity;
            const vz = v * L.dz, vh = v * L.dx;
            const t = (vz + Math.sqrt(vz * vz + 2 * g * L.s.z)) / g;
            return { dist: L.s.x + vh * t - L.m.x, t, peak: L.s.z + (vz * vz) / (2 * g) - L.s.z, top: L.s.z + (vz * vz) / (2 * g) };
        },
        powerAt(sec, barSpeed) { const ph = (Math.max(sec, 0) * (barSpeed || 1)) % 2; return ph <= 1 ? ph : 2 - ph; },
        flightLimit(mult) { return (CFG.MaxFlight || 15) * Math.max(1, mult || 1); },
        comboScore(chains, landing) {
            const AC = CFG.AirCombo, P = AC.Points, fins = new Set(AC.Finishers);
            let raw = 0;
            for (const ch of chains || []) {
                let row = 1, pos = 0;
                for (const n of ch) {
                    if (fins.has(n)) { raw += (AC.RowBonus || 500) * row; row++; pos = 0; } else { pos++; raw += (P[Math.min(pos, P.length) - 1] || 0) * row; }
                }
            }
            const mult = landing ? ((AC.Land || {})[landing] ?? 1) : 1;
            return { pts: Math.floor(raw * mult + 0.5), raw, mult };
        },
        count(chains) { return (chains || []).reduce((n, c) => n + c.length, 0); },
    };

    // ------------------------------------------------------------------------------------------- copy buttons
    function flashCopy(btn) { btn.classList.add('done'); const t = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => { btn.classList.remove('done'); btn.textContent = t; }, 1200); }
    function copyText(text, btn) {
        const done = () => btn && flashCopy(btn);
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => fallback());
        else fallback();
        function fallback() { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) { /* no clipboard */ } ta.remove(); }
    }
    document.querySelectorAll('.code').forEach((box) => {
        if (box.querySelector('.copy')) return;
        const b = document.createElement('button'); b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
        box.appendChild(b);
    });
    document.addEventListener('click', (e) => {
        const b = e.target.closest('.copy');
        if (b) { const pre = b.dataset.target ? $(b.dataset.target) : b.parentElement.querySelector('pre'); copyText(pre.textContent, b); return; }
        const c = e.target.closest('.cmd');
        if (c) { copyText(c.dataset.copy || c.textContent, null); c.style.background = 'var(--ok)'; setTimeout(() => { c.style.background = ''; }, 700); }
    });

    // ------------------------------------------------------------------------------------------- nav highlight
    const navLinks = [...document.querySelectorAll('#nav a')];
    const io = new IntersectionObserver((ents) => {
        ents.forEach((en) => { if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id)); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('section.sec').forEach((s) => io.observe(s));

    // ------------------------------------------------------------------------------------------- cannon cards
    (function cards() {
        const box = $('cards');
        KINDS.forEach((k) => {
            const full = M.preview(k, 45, M.speed(k, 1, false, 1)).dist, perf = M.preview(k, 45, M.speed(k, 1, true, 1)).dist;
            const c = document.createElement('article');
            c.className = 'card panel'; c.style.setProperty('--kc', k.colour);
            c.innerHTML = `<div class="art"><span class="badge">${esc(k.badge)}</span><img src="img/card_${k.key}.webp" alt="${esc(k.label)}" loading="lazy"></div>
                <div class="body"><div class="short">${esc(k.short)}</div><h3>${esc(k.label)}</h3><p>${esc(k.text.replace(' - ', ', '))}</p>
                <div class="stats"><div class="stat"><i>Turn</i><b>&plusmn;${k.yaw}&deg;</b></div><div class="stat"><i>Angle</i><b>${k.pitchMin}-${k.pitchMax}&deg;</b></div>
                <div class="stat"><i>Range</i><b>~${fmt(full)} m</b></div></div>
                <p class="small" style="margin-top:-4px">Speed ${k.speedMin}-${k.speedMax} m/s &middot; PERFECT ~${fmt(perf)} m &middot; fuse ${k.fuse} s</p>
                <a class="btn btn--sm" href="#try" data-kind="${k.key}">&#9654; Fire the ${esc(k.short)}</a></div>`;
            box.appendChild(c);
        });
        box.addEventListener('click', (e) => { const b = e.target.closest('[data-kind]'); if (b) Sim.setKind(b.dataset.kind, true); });
    })();

    // ------------------------------------------------------------------------------------------- sound (optional)
    const Snd = (() => {
        let ac = null;
        const on = () => $('simSound').checked;
        function ctx() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } return ac; }
        function tone(f, dur, type = 'square', vol = 0.05, slide = 0) {
            if (!on() || !ctx()) return;
            const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
            o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
            g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
        }
        function noise(dur, vol = 0.2, freq = 900) {
            if (!on() || !ctx()) return;
            const n = Math.floor(ac.sampleRate * dur), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
            for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
            const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
            f.type = 'lowpass'; f.frequency.value = freq; g.gain.value = vol; s.buffer = b; s.connect(f).connect(g).connect(ac.destination); s.start();
        }
        return {
            tick: () => tone(900, 0.04, 'square', 0.03), lock: () => tone(520, 0.12, 'triangle', 0.08),
            perfect: () => { tone(880, 0.12, 'triangle', 0.08); setTimeout(() => tone(1320, 0.18, 'triangle', 0.08), 90); },
            boom: () => { noise(0.9, 0.5, 600); tone(90, 0.5, 'sine', 0.25, -50); }, fuse: () => noise(0.12, 0.05, 4000),
            hit: () => tone(1050, 0.07, 'square', 0.04), fin: () => { tone(660, 0.1, 'triangle', 0.07); setTimeout(() => tone(990, 0.16, 'triangle', 0.07), 80); },
            miss: () => tone(160, 0.25, 'sawtooth', 0.05, -60), cue: () => tone(1400, 0.05, 'sine', 0.05),
            roll: () => noise(0.35, 0.12, 1200), thud: () => { noise(0.3, 0.3, 300); tone(70, 0.25, 'sine', 0.2); }, splash: () => noise(0.7, 0.25, 2200),
        };
    })();

    // ============================================================================================ RANGE CHART
    const Chart = {
        draw() {
            const svg = $('chart'); if (!svg || !Sim) return;
            const mult = Number($('simPow').value) / 100, cur = Math.round(Sim.pitch);
            const W = 640, H = 300, L = 54, R = 16, Tt = 14, B = 38;
            const a0 = 10, a1 = 70;
            let ymax = 0;
            const lines = KINDS.map((k) => {
                const pts = [];
                for (let a = k.pitchMin; a <= k.pitchMax; a += 1) { const d = M.preview(k, a, M.speed(k, 1, false, mult)).dist; pts.push([a, d]); ymax = Math.max(ymax, d); }
                return { k, pts };
            });
            const nice = [50, 100, 200, 250, 500, 1000].find((s) => ymax / s <= 6) || 1000;
            ymax = Math.ceil(ymax / nice) * nice;
            const X = (a) => L + ((a - a0) / (a1 - a0)) * (W - L - R), Y = (d) => H - B - (d / ymax) * (H - B - Tt);
            let s = '';
            for (let d = 0; d <= ymax; d += nice) s += `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(d)}" y2="${Y(d)}"/><text x="${L - 8}" y="${Y(d) + 4}" text-anchor="end">${fmt(d)} m</text>`;
            for (let a = a0; a <= a1; a += 10) s += `<text x="${X(a)}" y="${H - B + 18}" text-anchor="middle">${a}&deg;</text>`;
            s += `<line class="ax" x1="${L}" x2="${W - R}" y1="${H - B}" y2="${H - B}"/><text x="${(W + L) / 2}" y="${H - 6}" text-anchor="middle">barrel angle</text>`;
            s += `<line class="cur" x1="${X(cur)}" x2="${X(cur)}" y1="${Tt}" y2="${H - B}"/>`;
            lines.forEach(({ k, pts }) => {
                s += `<polyline fill="none" stroke="${k.colour === '#5f6b34' ? '#8b9a4c' : k.colour}" stroke-width="3" stroke-linejoin="round" points="${pts.map(([a, d]) => `${X(a).toFixed(1)},${Y(d).toFixed(1)}`).join(' ')}"/>`;
                const [la, ld] = pts[pts.length - 1];
                s += `<text x="${X(la) + 4}" y="${Y(ld) - 13}" text-anchor="end" style="fill:${k.colour === '#5f6b34' ? '#a9b86a' : k.colour};font-weight:800">${esc(k.short)}</text>`;
                if (cur >= k.pitchMin && cur <= k.pitchMax) { const d = M.preview(k, cur, M.speed(k, 1, false, mult)).dist; s += `<circle cx="${X(cur)}" cy="${Y(d)}" r="4.5" fill="#ffc61a" stroke="#15171b" stroke-width="1.5"/>`; }
            });
            svg.innerHTML = s;
            // the table
            $('rtAng').textContent = cur; $('rtPow').textContent = Math.round(mult * 100);
            let t = '<tr><th>Cannon</th><th>Full</th><th>Perfect</th><th>Weakest</th><th>Air</th></tr>';
            KINDS.forEach((k) => {
                const a = clamp(cur, k.pitchMin, k.pitchMax);
                const f = M.preview(k, a, M.speed(k, 1, false, mult)), p = M.preview(k, a, M.speed(k, 1, true, mult)), w = M.preview(k, a, M.speed(k, 0, false, mult));
                t += `<tr><td><span class="badge" style="--kc:${k.colour};min-width:0;height:18px;font-size:.58rem">${esc(k.badge)}</span> ${esc(k.short)}${a !== cur ? ` <span class="muted small">(${a}&deg;)</span>` : ''}</td>
                      <td><b>${fmt(f.dist)} m</b></td><td>${fmt(p.dist)} m</td><td>${fmt(w.dist)} m</td><td>${fmt(f.t, 1)} s</td></tr>`;
            });
            $('rtable').innerHTML = t;
        },
    };
    // ============================================================================================ THE PRACTICE RANGE
    let Sim = null;
    Sim = (() => {
        const stage = $('stage'), cv = $('cv'), cx = cv.getContext('2d');
        const H = {
            aim: $('hAim'), power: $('hPower'), flight: $('hFlight'), combo: $('hCombo'), cue: $('hCue'), tips: $('hTips'),
            result: $('hResult'), start: $('hStart'), toast: $('hToast'),
        };
        const S = {
            kind: 'showtime', k: KIND.showtime || KINDS[0], pitch: 0, phase: 'aim', mult: 1, T: 0,
            held: new Set(), pressed: [], focused: false, cam: null, f: null, fx: [], toastUntil: 0, started: false,
        };
        S.pitch = S.k.pitchRest;
        const bests = store.get('bests', {});

        // ---- controls
        const kindsBox = $('simKinds');
        KINDS.forEach((k) => {
            const b = document.createElement('button'); b.type = 'button'; b.dataset.kind = k.key; b.style.setProperty('--kc', k.colour);
            b.innerHTML = `<span class="badge" style="--kc:${k.colour};min-width:0;height:16px;font-size:.56rem;padding:0 6px;background:rgba(0,0,0,.25)">${esc(k.badge)}</span>${esc(k.short)}`;
            kindsBox.appendChild(b);
        });
        kindsBox.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setKind(b.dataset.kind); });
        $('simPow').addEventListener('input', () => {
            S.mult = Number($('simPow').value) / 100; $('simPowOut').textContent = $('simPow').value + '%';
            if (S.phase === 'result') toAim(); Chart.draw();
        });

        function setKind(key, scroll) {
            if (!KIND[key]) return;
            S.kind = key; S.k = KIND[key]; S.pitch = S.k.pitchRest;
            kindsBox.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.kind === key));
            stage.style.setProperty('--kc', S.k.colour);
            $('aBadge').textContent = S.k.badge; $('aBadge').style.setProperty('--kc', S.k.colour); $('aName').textContent = S.k.label;
            toAim();
            if (scroll) { $('try').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => stage.focus({ preventScroll: true }), 450); }
            Chart.draw(); showBests();
        }

        function toAim() {
            S.phase = 'aim'; S.f = null; S.fx = []; S.power = 0; S.perfect = false;
            hideAll(); H.aim.classList.remove('hidden'); H.power.classList.remove('hidden');
            setPowerIdle();
        }
        function hideAll() { ['aim', 'power', 'flight', 'combo', 'cue', 'tips', 'result'].forEach((n) => H[n].classList.add('hidden')); }

        // ---- keys (only while the range has focus, so the page still scrolls)
        const KEYMAP = { ' ': 'space', Spacebar: 'space', w: 'up', W: 'up', s: 'down', S: 'down', ArrowUp: 'aup', ArrowDown: 'adown',
            ArrowLeft: 'aleft', ArrowRight: 'aright', Backspace: 'back', r: 'again', R: 'again', Shift: 'shift', a: 'left', A: 'left', d: 'right', D: 'right' };
        function press(name) { if (!name) return; if (!S.held.has(name)) S.pressed.push(name); S.held.add(name); }
        function release(name) { S.held.delete(name); }
        stage.addEventListener('keydown', (e) => {
            const n = KEYMAP[e.key]; if (!n) return;
            e.preventDefault(); if (e.repeat) return; press(n);
        });
        stage.addEventListener('keyup', (e) => { const n = KEYMAP[e.key]; if (n) { e.preventDefault(); release(n); } });
        stage.addEventListener('focus', () => { S.focused = true; S.started = true; });
        stage.addEventListener('blur', () => { S.focused = false; S.held.clear(); });
        H.start.addEventListener('click', () => stage.focus({ preventScroll: true }));
        document.querySelectorAll('.touch button').forEach((b) => {
            const n = KEYMAP[b.dataset.k];
            b.addEventListener('pointerdown', (e) => { e.preventDefault(); stage.focus({ preventScroll: true }); press(n); });
            ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, () => release(n)));
        });
        const held = (...n) => n.some((x) => S.held.has(x));

        // ---- the HUD
        function setPowerIdle() {
            H.power.classList.remove('perfect');
            $('pLbl').textContent = 'Power'; $('pPct').innerHTML = '0<small>%</small>';
            $('pFill').style.width = '0%'; $('pTick').style.left = '0%';
            $('pZone').style.width = ((1 - (CFG.Power.Perfect || 0.93)) * 100).toFixed(1) + '%';
            $('pFuse').classList.add('hidden');
            $('pHint').innerHTML = '<kbd>SPACE</kbd> start the power bar';
        }
        function toast(text, red, ms = 900) { H.toast.textContent = text; H.toast.classList.toggle('red', !!red); H.toast.classList.add('show'); S.toastUntil = performance.now() + ms; }

        // ---- one frame
        let last = performance.now();
        function frame(now) {
            // small fixed steps: the timing windows stay in real time even when frames come slowly
            let left = Math.min((now - last) / 1000, 0.5) * ($('simSlow').checked ? 0.5 : 1); last = now;
            while (left > 1e-6) {
                const dt = Math.min(left, 1 / 60);
                S.T += dt; update(dt); left -= dt;
                S.pressed.length = 0;                        // a key press counts in the first step only
            }
            draw();
            if (S.toastUntil && now > S.toastUntil) { H.toast.classList.remove('show'); S.toastUntil = 0; }
            H.start.classList.toggle('hidden', S.focused || S.phase !== 'aim');
            requestAnimationFrame(frame);
        }

        function was(n) { return S.pressed.includes(n); }

        function update(dt) {
            const k = S.k, T = S.T;
            if (was('again') && S.phase !== 'aim') { toAim(); return; }
            if (S.phase === 'aim') {
                const sp = k.aimSpeed * (held('shift') ? 2 : 1) * dt;
                let p = S.pitch;
                if (held('up', 'aup')) p += sp;
                if (held('down', 'adown')) p -= sp;
                p = clamp(p, k.pitchMin, k.pitchMax);
                if (Math.floor(p) !== Math.floor(S.pitch)) Snd.tick();
                S.pitch = p;
                if (was('space')) {
                    S.phase = 'power'; S.powerT0 = T;
                    $('pHint').innerHTML = '<kbd>SPACE</kbd> stop the bar &nbsp;<kbd>BACKSPACE</kbd> back to aiming';
                }
            } else if (S.phase === 'power') {
                const secs = T - S.powerT0, p = M.powerAt(secs, k.barSpeed);
                if (was('space') || secs >= (CFG.Power.AutoStop || 6)) {
                    S.power = p; S.perfect = p >= (CFG.Power.Perfect || 0.93);
                    S.phase = 'fuse'; S.fuseT0 = T; S.fuseEnd = T + (k.fuse || 1);
                    if (S.perfect) { Snd.perfect(); toast('Perfect!'); H.power.classList.add('perfect'); $('pLbl').textContent = 'Perfect!'; } else Snd.lock();
                    $('pFuse').classList.remove('hidden'); $('pHint').innerHTML = 'the fuse burns...';
                } else if (was('back')) { S.phase = 'aim'; setPowerIdle(); }
                showPower(p);
            } else if (S.phase === 'fuse') {
                const left = (S.fuseEnd - T) / (k.fuse || 1);
                $('pSpark').style.left = (clamp(1 - left, 0, 1) * 100).toFixed(1) + '%';
                if (Math.random() < 0.06) Snd.fuse();
                if (T >= S.fuseEnd) startFlight();
            } else if (S.phase === 'flight') {
                flight(dt);
            } else if (S.phase === 'result') {
                if (was('space')) toAim();
            }
            // effects
            S.fx = S.fx.filter((p) => { p.age += dt; p.x += p.vx * dt; p.z += p.vz * dt; p.vz -= (p.g || 0) * dt; return p.age < p.life; });
        }

        function showPower(p) {
            $('pFill').style.width = (p * 100).toFixed(1) + '%'; $('pTick').style.left = (p * 100).toFixed(1) + '%';
            $('pPct').innerHTML = Math.round(p * 100) + '<small>%</small>';
        }

        // ---- the flight (client/ride.lua flightLoop)
        function startFlight() {
            const k = S.k, L = M.launch(k, S.pitch), v = M.speed(k, S.power, S.perfect, S.mult);
            S.phase = 'flight';
            S.f = { t: 0, L, v, x: L.s.x, z: L.s.z, vx: v * L.dx, vz: v * L.dz, peak: L.s.z, travelled: 0, pose: 'ball', poseAt: 0, openAt: null,
                combo: null, armedUntil: -1, lockUntil: -1, missShown: false, ttg: null, trail: [], bodyPitch: S.pitch, arrow: null, cueBeep: 0 };
            hideAll(); H.flight.classList.remove('hidden'); H.tips.classList.remove('hidden');
            $('fPerf').classList.toggle('hidden', !S.perfect);
            Snd.boom(); blast(L);
            S.camTarget = frameFor(S.k, S.pitch, v, true);
        }

        function blast(L) {
            const k = S.k, n = k.key === 'howitzer' ? 34 : 24;
            for (let i = 0; i < n; i++) {
                const a = rad(S.pitch) + (Math.random() - 0.5) * 0.9, sp = 4 + Math.random() * 10;
                let col = k.key === 'showtime' ? (['#ff4a3d', '#3a6bff', '#ffffff', '#ffc61a'][i % 4]) : k.key === 'junker' ? (i % 3 ? '#ffd56a' : '#ffffff') : (i % 2 ? '#c9c4b5' : '#ffb347');
                S.fx.push({ x: L.m.x, z: L.m.z, vx: Math.cos(a) * sp, vz: Math.sin(a) * sp, g: 6, age: 0, life: 0.6 + Math.random() * 0.7, r: k.key === 'howitzer' ? 0.5 : 0.25, col });
            }
            if (k.key === 'showtime') for (let i = 0; i < 26; i++) S.fx.push({ x: L.m.x, z: L.m.z + 1, vx: (Math.random() - 0.3) * 8, vz: 3 + Math.random() * 7, g: 3, age: 0, life: 1.6, r: 0.18, col: ['#ff4a3d', '#3a6bff', '#ffc61a', '#36a447', '#fff'][i % 5], conf: true });
            const smoke = k.key === 'howitzer' ? 10 : 5;
            for (let i = 0; i < smoke; i++) S.fx.push({ x: L.m.x, z: L.m.z, vx: Math.cos(rad(S.pitch)) * (1 + Math.random() * 3), vz: 0.5 + Math.random(), age: 0, life: 1.2 + Math.random(), r: 1 + Math.random() * 1.4, col: 'rgba(220,220,215,0.5)', smoke: true });
        }

        function ttgFeet(f) { // seconds until the feet (0.9 m under the body) reach the ground; nil over water or out of reach
            if ($('simWater').checked && f.x > waterFrom()) return null;
            const g = CFG.Gravity, lead = (CFG.Landing.Cue && CFG.Landing.Cue.Lead) || 1.6;
            const h = f.z - 0.9; if (h <= 0) return 0;
            const t = (f.vz + Math.sqrt(f.vz * f.vz + 2 * g * h)) / g;
            return t <= lead + 0.3 ? t : null;
        }
        const waterFrom = () => 7;

        function flight(dt) {
            const f = S.f, g = CFG.Gravity, P = CFG.FlightPoses, T = S.T;
            f.t += dt;
            const x = f.L.s.x + f.L.dx * f.v * f.t, z = f.L.s.z + f.L.dz * f.v * f.t - 0.5 * g * f.t * f.t;
            const vx = f.L.dx * f.v, vz = f.L.dz * f.v - g * f.t;
            f.travelled += Math.hypot(x - f.x, z - f.z); f.vx = vx; f.vz = vz;
            for (const a of ['aup', 'adown', 'aleft', 'aright']) if (was(a)) f.arrow = { aup: 'up', adown: 'down', aleft: 'left', aright: 'right' }[a];
            // pose (choosePose)
            let want = f.pose;
            const pitchNow = Math.atan2(vz, Math.abs(vx)) * 180 / Math.PI;
            if (f.pose === 'ball') {
                const open = (f.t >= (P.BallMin || 0.5) && vz <= (P.OpenSpeed || 6)) || f.t >= (P.BallMax || 1.6);
                if (open) {
                    if (f.openAt == null) f.openAt = f.t;
                    const ph = ((f.t - f.poseAt) / 0.8) % 1;
                    if (ph >= 0.9 || ph <= 0.05 || f.t - f.openAt > 0.9) want = 'fly';
                }
            } else if (f.pose === 'fly' && vz < 0 && pitchNow < (P.FallPitch || -32)) want = 'fall';
            const water = $('simWater').checked && x > waterFrom();
            if (want !== 'brace' && f.pose !== 'brace' && vz < 0 && f.t > 0.3 && !water) {
                const Tb = P.BraceTime || 0.5, az = z + vz * Tb - 0.5 * g * Tb * Tb;
                if (az - 0.9 <= 0) want = 'brace';
            }
            f.ttg = ttgFeet({ x, z, vz });
            if (f.combo && f.combo.move && want === 'brace') { f.combo.move = null; f.combo.queue = []; }
            if (!(f.combo && f.combo.move) && want !== f.pose) setPose(f, want);
            comboTick(f, f.t);
            f.arrow = null;
            // touching down?
            const drop = f.pose === 'brace' ? 0.9 : 0.3;
            if (f.travelled > 1.5 && z - drop <= 0) {
                const zPrev = f.z - drop, zCur = z - drop, k = zPrev > zCur ? zPrev / (zPrev - zCur) : 1;
                const hx = f.x + (x - f.x) * clamp(k, 0, 1);
                return land(water ? 'water' : 'ground', hx);
            }
            if (f.t > M.flightLimit(S.mult)) return land('timeout', x);
            f.x = x; f.z = z; if (z > f.peak) f.peak = z;
            const tp = f.pose === 'brace' ? 0 : pitchNow;
            f.bodyPitch += (tp - f.bodyPitch) * Math.min(1, dt * 9);
            // stunt roll
            const L = CFG.Landing;
            if (was('space') && f.t >= f.lockUntil && vz < 0) {
                f.armedUntil = f.t + (L.RollWindow || 0.8); f.lockUntil = f.armedUntil + (L.RollLockout || 1); f.missShown = false;
            }
            if (f.armedUntil > 0 && f.t > f.armedUntil && !f.missShown) { f.missShown = true; toast('Too early', true); Snd.miss(); }
            // trail
            f.trail.push({ x, z, t: T });
            if (f.trail.length > 400) f.trail.shift();
            hudFlight(f);
        }

        function setPose(f, name) { f.pose = name; f.poseAt = f.t; }

        // ---- the Air Combo (client/ride.lua comboTick)
        const DIRS = ['up', 'down', 'left', 'right'];
        const ARW = { up: '↑', down: '↓', left: '←', right: '→' };
        const secsOf = (n) => (CFG.AirCombo.Seconds || {})[n] || 0.6;
        function newRow(c, t) {
            const AC = CFG.AirCombo; c.row = [];
            for (let i = 0; i < (AC.RowSize || 4); i++) c.row.push(DIRS[Math.floor(Math.random() * 4)]);
            c.i = 0; c.rowDone = false; c.deadline = t + (AC.StepWindow || 1.2);
        }
        function startMove(f, c, name, t, fin) {
            c.move = { name, until: t + secsOf(name), fin: !!fin, t0: t };
            c.chain.push(name); setPose(f, name);
            if (fin) { Snd.fin(); toast((CFG.AirCombo.Names || {})[name] || name); }
        }
        function comboTick(f, t) {
            const AC = CFG.AirCombo;
            if (!AC.Enabled) return;
            let c = f.combo;
            const locked = f.pose === 'brace' || (f.ttg != null && f.ttg <= (AC.Lock || 1.3));
            if (!c) {
                if (f.pose === 'ball' || locked) return;            // it starts once the cannonball opens
                c = f.combo = { chains: [[]], fin: 0, queue: [], rowNo: 1 }; c.chain = c.chains[0];
                newRow(c, t); H.combo.classList.remove('hidden');
            }
            if (c.move && t >= c.move.until) {
                c.move = null;
                const nxt = c.queue.shift();
                if (nxt && !locked) startMove(f, c, nxt.name, t, nxt.fin);
                else {
                    c.queue = [];
                    if (f.pose !== 'brace') setPose(f, 'fly');
                    if (c.rowDone && !c.broken && !locked) { c.rowNo++; newRow(c, t); }
                }
            }
            if (locked) { if (!c.locked) { c.locked = true; c.queue = []; } return; }
            if (c.broken) {
                if (c.retryAt != null && t >= c.retryAt && !c.move && c.queue.length === 0) {
                    c.broken = false; c.retryAt = null; c.chain = []; c.chains.push(c.chain); c.rowNo = 1; newRow(c, t);
                }
                return;
            }
            if (c.rowDone) return;
            const d = f.arrow;
            if (d && d === c.row[c.i]) {
                c.i++;
                const name = AC.Moves[d];
                if (c.move) c.queue.push({ name }); else startMove(f, c, name, t);
                if (c.i >= c.row.length) {
                    c.fin = (c.fin % AC.Finishers.length) + 1;
                    const fin = AC.Finishers[c.fin - 1];
                    if (c.move) c.queue.push({ name: fin, fin: true }); else startMove(f, c, fin, t, true);
                    c.rowDone = true;
                }
                let busy = c.move ? c.move.until : t;
                for (const q of c.queue) busy += secsOf(q.name);
                c.deadline = busy + (AC.StepWindow || 1.2);
                Snd.hit();
            } else if (d || t > c.deadline) {
                c.broken = true; c.badAt = c.i; c.retryAt = t + (AC.Retry || 0.8); Snd.miss();
            }
        }

        function hudFlight(f) {
            const dist = f.x - f.L.m.x, spd = Math.hypot(f.vx, f.vz) * 3.6;
            $('fDist').innerHTML = fmt(Math.max(0, dist), 1) + '<small>m</small>';
            $('fH').textContent = Math.round(f.z - f.L.s.z) + ' m'; $('fS').textContent = Math.round(spd) + ' km/h';
            const c = f.combo, AC = CFG.AirCombo;
            if (c) {
                const sc = M.comboScore(c.chains);
                $('cX').textContent = 'x' + M.count(c.chains); $('cPts').textContent = '+' + fmt(sc.pts);
                $('cRow').classList.toggle('hidden', c.rowNo < 2); $('cRow').textContent = `row ${c.rowNo} x${c.rowNo}`;
                const keys = c.row.map((d, i) => {
                    let cls = 'k5';
                    if (i < c.i) cls += ' done';
                    else if (c.broken && i === c.badAt) cls += ' bad';
                    else if (i === c.i && !c.broken && !c.locked) cls += ' cur';
                    const ring = (i === c.i && !c.broken && !c.locked && !c.rowDone)
                        ? `<span class="ring" style="--p:${clamp((c.deadline - f.t) / (AC.StepWindow || 1.2), 0, 1).toFixed(3)}"></span>` : '';
                    return `<div class="${cls}">${ring}${ARW[d]}</div>`;
                });
                keys.push(`<div class="k5 fin${c.rowDone ? ' done' : ''}">Finisher</div>`);
                $('cKeys').innerHTML = keys.join('');
                const mv = $('cMove');
                H.combo.classList.toggle('broken', !!c.broken); H.combo.classList.toggle('locked', !!c.locked);
                if (c.locked) { mv.textContent = 'Locked: get ready to roll'; mv.classList.remove('fin'); }
                else if (c.broken) { mv.textContent = 'Combo broken!'; mv.classList.remove('fin'); }
                else if (c.move) { mv.textContent = (AC.Names || {})[c.move.name] || c.move.name; mv.classList.toggle('fin', c.move.fin); }
                else { mv.innerHTML = '&nbsp;'; mv.classList.remove('fin'); }
            }
            // the SPACE cue
            const Cue = CFG.Landing.Cue || {}, win = CFG.Landing.RollWindow || 0.8, lead = Cue.Lead || 1.6;
            const cue = H.cue, show = Cue.Enabled !== false && f.vz < 0 && f.ttg != null && f.ttg <= lead;
            cue.classList.toggle('hidden', !show);
            if (show) {
                const armed = f.t <= f.armedUntil, lockedOut = f.t > f.armedUntil && f.t < f.lockUntil;
                let st = '', txt = 'Get ready', p = clamp((f.ttg - win) / Math.max(0.01, lead - win), 0, 1);
                if (armed) { const left = f.armedUntil - f.t; if (f.ttg <= left + 0.1) { st = 'ready'; txt = 'Roll ready'; } else { st = 'early'; txt = 'Too early'; } p = 1; }
                else if (lockedOut) { st = 'early'; txt = 'Too early'; p = 1; }
                else if (f.ttg <= win) { st = 'now'; txt = 'Now!'; p = 0; if (!f.cueBeep) { f.cueBeep = 1; if (Cue.Sound !== false) Snd.cue(); } }
                cue.className = st; $('cueTxt').textContent = txt; $('cueRing').style.setProperty('--p', (1 - p).toFixed(3));
            }
        }

        // ---- landing (client/ride.lua land)
        function land(how, hx) {
            const f = S.f, k = S.k;
            const stunt = how === 'ground' && f.t <= f.armedUntil;
            const landing = stunt ? 'stunt' : how === 'water' ? 'water' : 'ground';
            const dist = hx - f.L.m.x, air = f.t, peak = f.peak - f.L.s.z;
            const chains = (f.combo ? f.combo.chains : []).filter((c) => c.length);
            const sc = M.comboScore(chains, landing);
            f.x = hx; if (f.combo) f.combo.move = null;
            if (how === 'water') { f.pose = 'brace'; f.z = -0.5; f.bodyPitch = 0; }
            else if (stunt) { f.pose = 'brace'; f.z = 0.95; f.bodyPitch = 0; }
            else { f.pose = 'fly'; f.z = 0.18; f.bodyPitch = 0; }
            S.phase = 'result'; S.landX = hx; S.landHow = landing;
            if (how === 'water') { Snd.splash(); toast('Splash!'); for (let i = 0; i < 40; i++) S.fx.push({ x: hx, z: 0, vx: (Math.random() - 0.5) * 6, vz: 3 + Math.random() * 7, g: 9.8, age: 0, life: 1.2, r: 0.2, col: '#cfe8ff' }); }
            else {
                if (stunt) { Snd.roll(); toast('Stunt roll!'); } else Snd.thud();
                for (let i = 0; i < 16; i++) S.fx.push({ x: hx, z: 0.2, vx: (Math.random() - 0.3) * 5, vz: Math.random() * 2.5, age: 0, life: 1 + Math.random(), r: 0.6 + Math.random(), col: 'rgba(190,170,140,0.55)', smoke: true });
            }
            // the result card (local bests stand in for the server's records)
            const fair = !(CFG.Records.OnlyStandardPower && Math.abs(S.mult - 1) > 1e-6);
            const b = bests[S.kind] || (bests[S.kind] = { dist: 0, combo: 0 });
            let newBest = false, newCombo = false;
            if (fair && dist > b.dist) { b.dist = dist; newBest = true; }
            if (fair && chains.length && sc.pts > b.combo) { b.combo = sc.pts; newCombo = true; }
            store.set('bests', bests);
            const tags = [];
            if (newBest) tags.push(['New best', '']);
            if (S.perfect) tags.push(['Perfect', '']);
            if (stunt) tags.push(['Stunt roll', 'r']);
            else if (how === 'water') tags.push(['Water landing', 'g']);
            else tags.push(['Tumble', 'g']);
            if (chains.length) tags.push([`Air Combo x${M.count(chains)}: ${fmt(sc.pts)} pts`, '']);
            if (newCombo) tags.push(['Best combo', '']);
            if (!fair) tags.push([`Power ${Math.round(S.mult * 100)}%: not on the board`, 'g']);
            hideAll(); H.result.classList.remove('hidden');
            $('rKind').textContent = k.label; $('rDist').innerHTML = fmt(dist, 1) + '<small>m</small>';
            $('rTags').innerHTML = tags.map(([t, c]) => `<span class="${c}">${esc(t)}</span>`).join('');
            const st = [['In the air', fmt(air, 1) + ' s'], ['Highest', Math.round(peak) + ' m'], ['Power', Math.round(S.power * 100) + '%'],
                ['Your best', b.dist ? fmt(b.dist, 1) + ' m' : '-'],
                ['Air tricks', chains.length ? `${fmt(sc.raw)} x${sc.mult}` : '-']];
            $('rStats').innerHTML = st.map(([l, v]) => `<div><div class="lbl">${l}</div><div class="big">${v}</div></div>`).join('');
            showBests();
        }

        function showBests() {
            $('bests').innerHTML = KINDS.map((k) => {
                const b = bests[k.key]; if (!b || !b.dist) return '';
                return `<span>${esc(k.short)}: <b>${fmt(b.dist, 1)} m</b>${b.combo ? ` &middot; <b>${fmt(b.combo)}</b> pts` : ''}</span>`;
            }).join('') || '<span class="muted">Your bests show here (saved in this browser).</span>';
        }

        // ---- drawing
        function frameFor(k, pitch, v, actual) {
            const pv = M.preview(k, pitch, v), x0 = -Math.max(9, k.breech + 6);
            const x1 = Math.max(pv.dist + M.launch(k, pitch).m.x, 20) * 1.07 + 10;
            const top = Math.max(pv.top * 1.12 + 4, 14);
            return { x0, x1, top, actual };
        }
        let W = 0, Hh = 0, DPR = 1;
        function resize() {
            const r = stage.getBoundingClientRect(); DPR = Math.min(window.devicePixelRatio || 1, 2);
            W = r.width; Hh = r.height; cv.width = Math.round(W * DPR); cv.height = Math.round(Hh * DPR);
        }
        new ResizeObserver(resize).observe(stage);
        const sky = []; for (let i = 0; i < 40; i++) sky.push({ x: 0.3 + (i / 40) * 0.7 + Math.random() * 0.01, w: 0.008 + Math.random() * 0.02, h: 0.02 + Math.random() * (i % 6 === 0 ? 0.11 : 0.05) });

        function view() {
            const tgt = S.phase === 'flight' || S.phase === 'result'
                ? (S.camTarget || frameFor(S.k, S.pitch, M.speed(S.k, 1, true, S.mult)))
                : frameFor(S.k, S.pitch, M.speed(S.k, 1, true, S.mult));
            if (!S.cam) S.cam = { ...tgt };
            for (const key of ['x0', 'x1', 'top']) S.cam[key] += (tgt[key] - S.cam[key]) * 0.08;
            const gy = Hh * 0.82;                                         // ground line on screen
            const sc = Math.min(W / (S.cam.x1 - S.cam.x0), (gy - Hh * 0.4) / S.cam.top);
            const spare = W - (S.cam.x1 - S.cam.x0) * sc;
            const ox = -S.cam.x0 * sc + Math.max(0, spare) * 0.35;
            return { sc, gy, X: (x) => ox + x * sc, Y: (z) => gy - z * sc };
        }

        function draw() {
            if (!W) resize();
            const c = cx; c.setTransform(DPR, 0, 0, DPR, 0, 0);
            const V = view(), k = S.k;
            // sky: a Los Santos evening
            const gr = c.createLinearGradient(0, 0, 0, V.gy);
            gr.addColorStop(0, '#3d5f8f'); gr.addColorStop(0.55, '#8fa6c1'); gr.addColorStop(0.86, '#e9b483'); gr.addColorStop(1, '#f4c58f');
            c.fillStyle = gr; c.fillRect(0, 0, W, V.gy);
            const sun = c.createRadialGradient(W * 0.82, V.gy - 40, 4, W * 0.82, V.gy - 40, 160);
            sun.addColorStop(0, 'rgba(255,236,190,0.95)'); sun.addColorStop(0.15, 'rgba(255,214,150,0.6)'); sun.addColorStop(1, 'rgba(255,200,140,0)');
            c.fillStyle = sun; c.fillRect(0, 0, W, V.gy);
            // far city + hills
            c.fillStyle = 'rgba(70,82,104,0.42)';
            for (const b of sky) c.fillRect(b.x * W, V.gy - b.h * Hh * 0.9 - 6, b.w * W, b.h * Hh * 0.9 + 6);
            c.fillStyle = 'rgba(78,92,84,0.9)';
            c.beginPath(); c.moveTo(0, V.gy); for (let x = 0; x <= W; x += 20) c.lineTo(x, V.gy - 10 - 8 * Math.sin(x / 90) - 5 * Math.sin(x / 31)); c.lineTo(W, V.gy); c.fill();
            // ground / water
            const water = $('simWater').checked;
            c.fillStyle = '#5c6b4c'; c.fillRect(0, V.gy, W, Hh - V.gy);
            c.fillStyle = '#4b5840'; c.fillRect(0, V.gy, W, 4);
            if (water) {
                const wx = V.X(waterFrom());
                const wg = c.createLinearGradient(0, V.gy, 0, Hh); wg.addColorStop(0, '#3f86b8'); wg.addColorStop(1, '#1d4f78');
                c.fillStyle = wg; c.fillRect(wx, V.gy, W - wx, Hh - V.gy);
                c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 1.5;
                for (let x = wx + 8; x < W; x += 26) { c.beginPath(); c.moveTo(x, V.gy + 3 + Math.sin(S.T * 2 + x) * 1.2); c.lineTo(x + 12, V.gy + 3 + Math.sin(S.T * 2 + x) * 1.2); c.stroke(); }
                c.fillStyle = '#6b5a45'; c.fillRect(V.X(-12), V.gy - 3, wx - V.X(-12), 6);   // the pier
            }
            // distance posts from the muzzle
            const L = M.launch(k, S.pitch);
            const mx = S.f ? S.f.L.m.x : L.m.x;
            const span = (S.cam.x1 - S.cam.x0), steps = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000];
            const step = steps.find((s) => span / s <= 9 && s * V.sc >= 58) || 1000;
            c.font = '700 11px Montserrat, sans-serif'; c.textAlign = 'center';
            for (let d = step; mx + d < S.cam.x1; d += step) {
                const x = V.X(mx + d);
                c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(x - 1, V.gy - 10, 2, 10);
                c.fillStyle = 'rgba(20,22,26,0.75)'; c.fillText(d + ' m', x + 1, V.gy + 17);
                c.fillStyle = 'rgba(255,255,255,0.92)'; c.fillText(d + ' m', x, V.gy + 16);
            }
            // best flag
            const b = bests[S.kind];
            if (b && b.dist) {
                const x = V.X(mx + b.dist);
                c.strokeStyle = '#15171b'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, V.gy); c.lineTo(x, V.gy - 34); c.stroke();
                c.fillStyle = '#ffc61a'; c.beginPath(); c.moveTo(x, V.gy - 34); c.lineTo(x + 30, V.gy - 28); c.lineTo(x, V.gy - 22); c.fill();
                c.fillStyle = '#15171b'; c.font = '800 italic 9px Montserrat, sans-serif'; c.textAlign = 'left'; c.fillText('BEST', x + 3, V.gy - 25.5);
            }
            // aim preview: the dotted full-power arc + where the weakest shot lands (the in-game preview)
            if (S.phase === 'aim' || S.phase === 'power' || S.phase === 'fuse') previewArc(V);
            drawCannon(V);
            // trail
            if (S.f) {
                const now = S.T, col = hexRgb(k.colour);
                for (const p of S.f.trail) {
                    const a = 1 - (now - p.t) / 2.6; if (a <= 0) continue;
                    c.fillStyle = `rgba(${col},${(a * 0.45).toFixed(3)})`;
                    c.beginPath(); c.arc(V.X(p.x), V.Y(p.z), Math.max(2, 0.5 * V.sc) * (1.6 - a * 0.6), 0, 7); c.fill();
                }
            }
            // effects
            for (const p of S.fx) {
                const a = 1 - p.age / p.life;
                if (p.smoke) { c.fillStyle = p.col.replace(/[\d.]+\)$/, (a * 0.5).toFixed(3) + ')'); c.beginPath(); c.arc(V.X(p.x), V.Y(p.z), Math.max(3, p.r * V.sc * (1.5 - a * 0.5)), 0, 7); c.fill(); }
                else { c.globalAlpha = Math.max(0, a); c.fillStyle = p.col; const r = Math.max(p.conf ? 2 : 1.6, p.r * V.sc); if (p.conf) c.fillRect(V.X(p.x) - r, V.Y(p.z) - r / 2, r * 2, r); else { c.beginPath(); c.arc(V.X(p.x), V.Y(p.z), r, 0, 7); c.fill(); } c.globalAlpha = 1; }
            }
            // the rider
            if (S.f) drawRider(V, S.f);
            // landing marker after the shot
            if (S.phase === 'result') {
                const x = V.X(S.landX);
                c.strokeStyle = '#ffc61a'; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(V.X(mx), V.gy + 26); c.lineTo(x, V.gy + 26); c.stroke(); c.setLineDash([]);
                c.fillStyle = '#ffc61a'; c.font = '900 italic 12px Montserrat, sans-serif'; c.textAlign = 'center';
                c.fillText(fmt(S.landX - mx, 1) + ' m', (V.X(mx) + x) / 2, V.gy + 40);
            }
        }
        function hexRgb(h) { const n = parseInt(h.slice(1), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; }

        function previewArc(V) {
            const c = cx, k = S.k, g = CFG.Gravity, L = M.launch(k, S.pitch);
            const vFull = M.speed(k, 1, false, S.mult), vLow = M.speed(k, 0, false, S.mult);
            const full = M.preview(k, S.pitch, vFull), low = M.preview(k, S.pitch, vLow);
            c.fillStyle = 'rgba(255,214,60,0.95)';
            const n = 46;
            for (let i = 1; i < n; i++) {
                const t = (full.t * i) / n, x = L.s.x + L.dx * vFull * t, z = L.s.z + L.dz * vFull * t - 0.5 * g * t * t;
                c.beginPath(); c.arc(V.X(x), V.Y(z), 2.2, 0, 7); c.fill();
            }
            const fx = V.X(L.m.x + full.dist), lx = V.X(L.m.x + low.dist);
            c.strokeStyle = '#ffc61a'; c.lineWidth = 3; c.beginPath(); c.ellipse(fx, V.gy, 10, 3.5, 0, 0, 7); c.stroke();
            c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(lx, V.gy, 7, 2.6, 0, 0, 7); c.stroke();
            $('aAng').innerHTML = Math.round(S.pitch) + '&deg;';
            $('aFull').innerHTML = fmt(full.dist) + '<small>m</small>'; $('aLow').innerHTML = fmt(low.dist) + '<small>m</small>';
        }

        function drawCannon(V) {
            const c = cx, k = S.k, key = k.key;
            const pz = k.deck + k.trunnion, base = Math.max(2.2, k.useRadius * 0.55);
            const big = clamp(54 / ((pz + k.muzzle * 0.7) * V.sc), 1, 4), sc = V.sc * big;   // far away: drawn bigger
            const X = (x) => V.X(0) + x * sc, Y = (z) => V.gy - z * sc;
            // platform
            if (key === 'junker') { c.fillStyle = '#9b6b3c'; c.fillRect(X(-base), Y(k.deck), base * 2 * sc, k.deck * sc); c.fillStyle = '#222'; c.beginPath(); c.arc(X(-base * 0.7), Y(k.deck + 0.4), 0.45 * sc, 0, 7); c.fill(); }
            else if (key === 'showtime') {
                c.fillStyle = '#e9e7e2'; c.fillRect(X(-base), Y(k.deck), base * 2 * sc, k.deck * sc);
                c.fillStyle = '#d8262c'; for (let i = 0; i < 8; i++) if (i % 2 === 0) c.fillRect(X(-base + (i * base) / 4), Y(k.deck), (base / 4) * sc, k.deck * sc);
                c.fillStyle = '#2b4fa8'; c.fillRect(X(-base), Y(k.deck), base * 2 * sc, Math.max(1, 0.08 * sc));
            } else {
                c.fillStyle = '#c9b38a'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(X(-base + (i + 0.5) * (base * 2) / 5), Y(k.deck * 0.5), (base / 5) * sc, k.deck * 0.5 * sc, 0, 0, 7); c.fill(); }
                c.fillStyle = '#4a4f55'; c.fillRect(X(-base), Y(k.deck + 0.05), base * 2 * sc, 0.12 * sc);
            }
            // turret post
            const body = key === 'junker' ? '#e8731e' : key === 'showtime' ? '#2b4fa8' : '#5f6b34';
            c.fillStyle = body; c.fillRect(X(-0.55), Y(pz), 1.1 * sc, (pz - k.deck) * sc);
            // barrel
            const a = rad(S.pitch), dx = Math.cos(a), dz = Math.sin(a), r = (k.bore * 0.62);
            const p = (d, o) => [X(dx * d - dz * o), Y(pz + dz * d + dx * o)];
            const poly = (pts, fill) => { c.fillStyle = fill; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
            const bc = key === 'junker' ? '#a7adb3' : key === 'showtime' ? '#d8262c' : '#5f6b34';
            poly([p(-k.breech, -r), p(k.muzzle, -r), p(k.muzzle, r), p(-k.breech, r)], bc);
            if (key === 'showtime') {
                poly([p(k.muzzle - 0.5, -r), p(k.muzzle + 0.05, -r * 1.5), p(k.muzzle + 0.05, r * 1.5), p(k.muzzle - 0.5, r)], '#cfd4da');
                poly([p(0.2, -r), p(1.0, -r), p(1.0, r), p(0.2, r)], '#2b4fa8');
                c.fillStyle = '#ffc61a'; const [sx, sy] = p(0.6, 0); c.font = `${Math.max(8, r * 1.6 * sc)}px "Segoe UI Symbol", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★', sx, sy); c.textBaseline = 'alphabetic';
            } else if (key === 'junker') {
                poly([p(k.muzzle - 0.7, -r * 1.05), p(k.muzzle - 0.35, -r * 1.05), p(k.muzzle - 0.35, r * 1.05), p(k.muzzle - 0.7, r * 1.05)], '#e8731e');
                poly([p(k.muzzle - 0.12, -r * 1.12), p(k.muzzle, -r * 1.12), p(k.muzzle, r * 1.12), p(k.muzzle - 0.12, r * 1.12)], '#2a2a2a');
            } else {
                poly([p(k.muzzle - 0.45, -r * 1.12), p(k.muzzle, -r * 1.12), p(k.muzzle, r * 1.12), p(k.muzzle - 0.45, r * 1.12)], '#2b2f2a');
                c.fillStyle = '#23262a'; c.beginPath(); c.arc(X(0.2), Y(k.deck + 0.65), 0.65 * sc, 0, 7); c.fill();
            }
            c.fillStyle = 'rgba(0,0,0,0.35)'; c.beginPath(); c.arc(X(0), Y(pz), Math.max(1.5, 0.22 * sc), 0, 7); c.fill();
            if (big > 3.5) { // very far away: a badge so you can still find it
                c.fillStyle = k.colour; c.font = '800 italic 10px Montserrat, sans-serif'; c.textAlign = 'center';
                c.fillText(k.badge, X(0), Y(pz) - 14);
            }
        }

        // the rider: own stick figure in the script's poses (ball, fly, fall, brace + the 7 tricks)
        function drawRider(V, f) {
            const c = cx, sc = V.sc, Hp = Math.max(16, 1.8 * sc);
            const px = V.X(f.x), py = V.Y(f.z);
            let ang = rad(f.bodyPitch);                      // flight direction (world, counter-clockwise from +x)
            let r = ang - Math.PI / 2, squash = 1;          // upright figure turned so the head points along the flight
            const mv = f.combo && f.combo.move, prog = mv ? clamp((f.t - mv.t0) / Math.max(0.01, mv.until - mv.t0), 0, 1) : 0;
            const pose = f.pose, wob = Math.sin(f.t * 14);
            let J;   // joints in upright units (H): hip at 0,0
            const base = { head: [0, 0.5], neck: [0, 0.36], hip: [0, 0] };
            if (pose === 'ball') {
                r -= ((f.t - f.poseAt) / 0.8) * Math.PI * 2;
                c.save(); c.translate(px, py); c.rotate(-r);
                c.fillStyle = '#f2f2ee'; c.strokeStyle = '#15171b'; c.lineWidth = 2;
                c.beginPath(); c.arc(0, 0, Hp * 0.22, 0, 7); c.fill(); c.stroke();
                c.fillStyle = '#e0312b'; c.beginPath(); c.arc(0, -Hp * 0.17, Hp * 0.1, 0, 7); c.fill(); c.stroke();
                c.strokeStyle = '#e0312b'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, Hp * 0.13, 0.3, 2.6); c.stroke();
                c.restore(); return;
            }
            if (pose === 'brace') { r = 0; J = { ...base, le: [-0.16, 0.26], lh: [-0.34, 0.3], re: [0.16, 0.26], rh: [0.34, 0.3], lk: [0.14, -0.22], lf: [0.04, -0.45], rk: [0.18, -0.2], rf: [0.1, -0.45] }; }
            else if (pose === 'star') { J = { ...base, le: [-0.2, 0.46], lh: [-0.38, 0.6], re: [0.2, 0.46], rh: [0.38, 0.6], lk: [-0.14, -0.24], lf: [-0.28, -0.46], rk: [0.14, -0.24], rf: [0.28, -0.46] }; r = ang - Math.PI / 2 + Math.PI / 2 * 0.8 * Math.sin(prog * Math.PI); }
            else if (pose === 'guitar') {
                const s = Math.sin(prog * Math.PI * 8) * 0.06;
                r = ang - Math.PI / 2 + 1.2 * Math.sin(prog * Math.PI);
                J = { ...base, le: [0.2, 0.3], lh: [0.42, 0.34], re: [0.1, 0.18], rh: [0.14, 0.05 + s], lk: [0.08, -0.24], lf: [0.02, -0.48], rk: [-0.04, -0.24], rf: [-0.02, -0.48] };
            } else if (pose === 'pitch') {
                const a = -2.6 + prog * 4.2;                     // the throwing arm from behind the back over the top
                J = { ...base, le: [0.14, 0.24], lh: [0.3, 0.16], re: [0.18 * Math.cos(a), 0.36 + 0.18 * Math.sin(a)], rh: [0.38 * Math.cos(a), 0.36 + 0.38 * Math.sin(a)], lk: [0.12, -0.24], lf: [0.0, -0.46], rk: [-0.08, -0.24], rf: [-0.16, -0.44] };
                r = ang - Math.PI / 2 + 0.9 * Math.sin(prog * Math.PI);
            } else {
                // fly / fall / flips / corkscrews: the cannonball pose (fists forward, legs together)
                const fall = pose === 'fall';
                const aw = fall ? f.t * 9 : 0;
                J = { ...base,
                    le: fall ? [0.16 * Math.cos(aw), 0.36 + 0.16 * Math.sin(aw)] : [0.03, 0.56], lh: fall ? [0.32 * Math.cos(aw), 0.36 + 0.32 * Math.sin(aw)] : [0.04, 0.74],
                    re: fall ? [0.16 * Math.cos(aw + 3.1), 0.36 + 0.16 * Math.sin(aw + 3.1)] : [-0.03, 0.56], rh: fall ? [0.32 * Math.cos(aw + 3.1), 0.36 + 0.32 * Math.sin(aw + 3.1)] : [-0.04, 0.74],
                    lk: [0.02 + (fall ? wob * 0.05 : 0), -0.24], lf: [0.02 + (fall ? wob * 0.1 : 0), -0.5], rk: [-0.02 - (fall ? wob * 0.05 : 0), -0.24], rf: [-0.02 - (fall ? wob * 0.1 : 0), -0.5] };
                if (pose === 'flip_f') r -= prog * Math.PI * 2;
                if (pose === 'flip_b') r += prog * Math.PI * 2;
                if (pose === 'screw_l' || pose === 'screw_r') squash = Math.cos(prog * Math.PI * 2 * (pose === 'screw_l' ? 1 : -1));
            }
            const cr = Math.cos(r), sr = Math.sin(r);
            const P = ([lx, ly]) => { lx *= squash; return [px + (lx * cr - ly * sr) * Hp, py - (lx * sr + ly * cr) * Hp]; };
            const line = (a, b2, w, col) => { const [x1, y1] = P(a), [x2, y2] = P(b2); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
            c.lineCap = 'round';
            const out = Math.max(3.5, Hp * 0.13), inn = Math.max(2, Hp * 0.085);
            const limbs = [[J.hip, J.lk], [J.lk, J.lf], [J.hip, J.rk], [J.rk, J.rf], [J.neck, J.le], [J.le, J.lh], [J.neck, J.re], [J.re, J.rh], [J.hip, J.neck]];
            limbs.forEach(([a, b2]) => line(a, b2, out, '#15171b'));
            limbs.forEach(([a, b2], i) => line(a, b2, inn, i === 8 ? '#e0312b' : '#f2f2ee'));
            const [hx, hy] = P(J.head);
            c.fillStyle = '#f2f2ee'; c.strokeStyle = '#15171b'; c.lineWidth = 2; c.beginPath(); c.arc(hx, hy, Math.max(3.2, Hp * 0.1), 0, 7); c.fill(); c.stroke();
            c.fillStyle = '#e0312b'; c.beginPath(); c.arc(hx, hy, Math.max(3.2, Hp * 0.1), Math.PI * 0.9 + r, Math.PI * 1.9 + r, false); c.fill();
            if (pose === 'pitch' && prog > 0.75) { const [bx, by] = P([0.4 + (prog - 0.75) * 3, 0.5]); c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, Math.max(2, Hp * 0.05), 0, 7); c.fill(); }
        }

        // start
        setKind(S.kind);
        requestAnimationFrame(frame);
        return { setKind, get pitch() { return S.pitch; }, get mult() { return S.mult; }, onAngle: null };
    })();

    Chart.draw();
    let lastAng = -1;
    setInterval(() => { const a = Math.round(Sim.pitch); if (a !== lastAng) { lastAng = a; Chart.draw(); } }, 250);

    // ============================================================================================ TOURS
    const RIDE = [
        { t: 'Climb in', img: 'prompt', h: 'Walk up and climb in', p: 'Walk up to a cannon and press <kbd>E</kbd>, or use the ox_target eye. One rider per cannon; a closed cannon cannot be used.',
          pins: [[40.4, 81.2, 'The prompt', 'Press E to climb in. It names the cannon kind.'], [55.6, 85.4, 'The cannon\'s name', 'Admins give every placed cannon its own name.']] },
        { t: 'Aim', img: 'aim', h: 'Aim the barrel', p: '<kbd>A</kbd><kbd>D</kbd> turn, <kbd>W</kbd><kbd>S</kbd> angle, hold <kbd>SHIFT</kbd> for faster, <kbd>C</kbd> camera, <kbd>F</kbd> climb out.',
          pins: [[4.6, 70.3, 'The cannon you are in', 'With its badge: JUNK, SHOW or ARMY.'], [7.1, 78.5, 'Turn', 'How far left or right, up to the cannon\'s limit.'], [16.4, 78.5, 'Angle', 'The barrel\'s tilt. About 45&deg; throws the farthest.'],
                 [5.2, 87.2, 'Full power / weakest', 'Where a full-power shot lands, and the weakest one. The dotted arc is drawn in the world too.'], [3, 93.6, 'Keys', 'A reminder of the aiming keys.'], [50, 93.2, 'Ready?', 'SPACE starts the power bar.']] },
        { t: 'Power bar', img: 'power', h: 'Stop the power bar', p: 'The bar swings up and down by itself; each cannon has its own speed. <kbd>SPACE</kbd> stops it, <kbd>BACKSPACE</kbd> goes back to aiming.',
          pins: [[45.5, 89.6, 'The bar', 'Green to red as the power grows.'], [63.6, 85.6, 'The power now', 'What you get if you stop it this moment.'], [64.4, 89.6, 'Yellow zone', 'The top 7&nbsp;%: a PERFECT shot, 5&nbsp;% faster.'], [42, 93.3, 'Keys', 'SPACE stops the bar, BACKSPACE goes back.']] },
        { t: 'PERFECT', img: 'fuse_perfect', h: 'PERFECT and the fuse', p: 'Stopped in the yellow zone: PERFECT! The fuse burns for 1 to 1.6 seconds, then BOOM.',
          pins: [[36.9, 86.3, 'PERFECT!', 'The cannon launches 5&nbsp;% faster: about 10&nbsp;% farther.'], [49, 93.4, 'The fuse', 'A spark runs along it. Then you fly.']] },
        { t: 'Flight', img: 'flight', h: 'In the air', p: 'Out of the barrel as a spinning cannonball, then flying with fists forward, a head-first dive on a steep drop, and a brace just before the ground. Everyone sees the flight.',
          pins: [[50, 6.8, 'Distance', 'From the muzzle, live, with your height and speed.'], [50, 13.3, 'PERFECT LAUNCH', 'Shows when you hit the yellow zone.'], [50, 93.6, 'Reminder', 'SPACE just before you land = stunt roll; A D steer; arrows = tricks.']] },
        { t: 'Air Combo', img: 'combo_mid', h: 'The Air Combo', p: 'When the cannonball opens, a row of 4 arrows shows. Press them in order: every key is a trick.',
          pins: [[50, 18.2, 'Tricks and points', 'How many tricks so far, and the points.'], [42.7, 22.2, 'The row', 'Done keys turn yellow. The ring runs out on the key to press.'], [56.1, 22.2, 'Finisher', 'A full row unlocks it.'], [50, 26.3, 'Playing now', 'The trick on screen.']] },
        { t: 'Finisher', img: 'combo_fin', h: 'A clean row: the finisher', p: 'Star Spread, Air Guitar and Fastball take turns. Then the next row counts double, then triple.',
          pins: [[56.8, 18.3, 'Row 2 x2', 'Every row after a finisher multiplies its points.'], [56.3, 22.2, 'Finisher lit', 'All 4 keys right.'], [50, 26.6, 'Its name', 'Star Spread, Air Guitar or Fastball.']] },
        { t: 'Stunt roll', img: 'cue_now', h: 'Land it: the stunt roll', p: 'Press <kbd>SPACE</kbd> within 0.8&nbsp;s of touching down to land with a roll instead of a tumble. It doubles your trick points.',
          pins: [[50, 81.8, 'The SPACE cue', 'Shows 1.6&nbsp;s before you touch down; a ring closes on the key.'], [50, 88, 'NOW!', 'Press now. After a press: green "Roll ready", or red "Too early" (SPACE then locks for 1&nbsp;s).']] },
        { t: 'Result', img: 'result', h: 'The result card', p: 'Distance, tags and your place. Then climb in again.',
          pins: [[50, 18.6, 'Distance', 'The big number, with the cannon kind above.'], [50, 24.2, 'Tags', 'New best, places on the boards, stunt roll, PERFECT, Air Combo points.'], [50, 33.3, 'Numbers', 'Air time, height, power, your best, air tricks.'], [50, 40.8, 'Top flights', 'The best flights of this cannon kind; you are highlighted.']] },
    ];
    const ADMIN = [
        { t: 'Cannons', img: 'admin_list', h: '/cannonadmin: Cannons', p: 'Every placed cannon in one list. Changes save at once and every player sees them.',
          pins: [[35.4, 25.9, 'Tabs', 'Cannons, Place new, Records, Boards.'], [25.3, 33.9, 'A cannon', 'Its badge, number and name (click the name to rename it).'], [33.6, 34.3, 'Kind', 'Swap it for another cannon kind.'],
                 [33.6, 37, 'Power', '30-300&nbsp;% for this cannon, with the range it gives.'], [48.6, 37, 'In use', 'Who is in it right now.'], [62.6, 33.9, 'Open / closed', 'A closed cannon cannot be used.'], [69.8, 33.9, 'Go to, Move, Remove', 'Move opens the gizmo.'], [87.6, 5.6, 'Notes', 'Every change is confirmed.']] },
        { t: 'Place new', img: 'admin_place', h: '/cannonadmin: Place new', p: 'Pick a cannon, then put it down with the gizmo.',
          pins: [[31.8, 38.6, 'The cannons', 'Junker, Showtime, Howitzer.'], [31.8, 59.6, 'Its numbers', 'Turn, angle range and full-power range.'], [31.8, 64.6, 'Place this cannon', 'Opens the placing gizmo.']] },
        { t: 'The gizmo', img: 'gizmo_board', h: 'Placing with the gizmo', p: 'The same gizmo for cannons and billboards. Click the ground or drag the arrows, turn with the ring or <kbd>Q</kbd> / <kbd>E</kbd>, <kbd>G</kbd> drops it on the ground, <kbd>ENTER</kbd> places it.',
          pins: [[12, 16.7, 'The steps', 'Always on screen while placing.'], [50, 59.5, 'Arrows', 'Drag them to move it; blue lifts it.'], [50, 90, 'Tools', 'Move, Turn, 15&deg; steps, Ground.'], [50, 94.6, 'Place or Cancel', 'ENTER places it, ESC cancels.']] },
        { t: 'Records', img: 'admin_records', h: '/cannonadmin: Records', p: 'The distance board and the Air Combo board of each cannon kind.',
          pins: [[56.3, 31.8, 'Clear one', 'Clears the records of one cannon kind.'], [44, 36.3, 'Farthest flights', 'Per cannon kind.'], [67.8, 46.3, 'Air Combo', 'The best combos.'], [72.6, 55.8, 'Clear all', 'Every board at once.']] },
        { t: 'Boards', img: 'admin_boards', h: '/cannonadmin: Boards', p: 'Put records billboards where players gather. Up to 40.',
          pins: [[41, 41.2, 'Place a board', 'Opens the gizmo, 4&nbsp;m in front of you.'], [36.8, 51.2, 'Opens on', 'All cannons, or one cannon kind.'], [69.8, 49.7, 'Go to, Move, Remove', 'Like the cannons.']] },
        { t: 'Billboard', img: 'board_records', h: 'What players read', p: 'Players walk up to a billboard and press <kbd>E</kbd>. Only names and numbers are sent, never identifiers.',
          pins: [[46.9, 29.6, 'One tab per cannon', 'The arrow keys flip through them.'], [37.5, 46.4, 'Farthest flights', 'The top 10.'], [62.5, 46.4, 'Air Combo', 'The top 10.'], [31.2, 76.6, 'Your bests', 'And your places.'], [64.2, 76.6, 'Fair records', 'Only shots from a cannon at 100&nbsp;% power count.']] },
    ];
    function tour(stepsId, tourId, steps) {
        const sb = $(stepsId), tb = $(tourId);
        sb.innerHTML = steps.map((s, i) => `<button type="button" data-i="${i}"><i>${i + 1}</i>${esc(s.t)}</button>`).join('');
        function show(i) {
            const s = steps[i];
            sb.querySelectorAll('button').forEach((b, j) => b.classList.toggle('on', j === i));
            tb.innerHTML = `<div class="shot"><img src="img/${s.img}.webp" alt="${esc(s.h)}" width="1600" height="900">${s.pins.map((p, j) => `<button type="button" class="pin" style="left:${p[0]}%;top:${p[1]}%" data-j="${j}" aria-label="${esc(p[2])}">${j + 1}</button>`).join('')}</div>
                <div class="tour-side panel pad"><h3>${esc(s.h)}</h3><p class="muted small">${s.p}</p>
                <ul class="pins-list">${s.pins.map((p, j) => `<li data-j="${j}"><b>${j + 1}</b><span><b>${p[2]}</b><span class="muted small">${p[3]}</span></span></li>`).join('')}</ul>
                <div style="display:flex;gap:8px;margin-top:12px">${i > 0 ? `<button class="btn btn--ghost btn--sm" type="button" data-go="${i - 1}">&larr; ${esc(steps[i - 1].t)}</button>` : ''}${i < steps.length - 1 ? `<button class="btn btn--sm" type="button" data-go="${i + 1}">${esc(steps[i + 1].t)} &rarr;</button>` : ''}</div></div>`;
        }
        function mark(j) { tb.querySelectorAll('[data-j]').forEach((e) => e.classList.toggle('on', e.dataset.j === String(j))); }
        sb.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); });
        tb.addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) { show(+g.dataset.go); return; } const p = e.target.closest('[data-j]'); if (p) mark(p.dataset.j); });
        tb.addEventListener('mouseover', (e) => { const p = e.target.closest('[data-j]'); if (p) mark(p.dataset.j); });
        show(0);
    }
    tour('rideSteps', 'rideTour', RIDE);
    tour('adminSteps', 'adminTour', ADMIN);

    // ============================================================================================ COMBO CALCULATOR
    function calc() {
        const rows = +$('cRows').value, extra = +$('cExtra').value, land = $('cLand').value, AC = CFG.AirCombo;
        const chain = [];
        for (let r = 0; r < rows; r++) { ['flip_f', 'flip_b', 'screw_l', 'screw_r'].forEach((m) => chain.push(m)); chain.push(AC.Finishers[r % AC.Finishers.length]); }
        for (let i = 0; i < extra; i++) chain.push('flip_f');
        const sc = M.comboScore([chain], land);
        $('cOut').textContent = fmt(sc.pts) + ' pts';
        const per = AC.Points.reduce((a, b) => a + b, 0) + AC.RowBonus;
        const rowsTxt = rows ? `${rows} clean row${rows === 1 ? '' : 's'} (${[...Array(rows)].map((_, i) => `${fmt(per)} &times; ${i + 1}`).join(' + ')})` : 'no clean row';
        $('cBreak').innerHTML = rowsTxt + (extra ? ` + ${extra} key${extra > 1 ? 's' : ''} of row ${rows + 1}` : '') + ` = ${fmt(sc.raw)}, &times; ${sc.mult} for the landing. ${M.count([chain])} tricks, at least ${fmt(chain.reduce((t, n) => t + ((AC.Seconds || {})[n] || 0.6), 0), 1)} s in the air.`;
    }
    ['cRows', 'cExtra', 'cLand'].forEach((id) => $(id).addEventListener('input', calc));
    calc();
    $('kRoll').textContent = CFG.Landing.RollWindow; $('kStep').textContent = CFG.AirCombo.StepWindow;

    // ============================================================================================ INSTALL CHECKLIST
    (function checklist() {
        const done = store.get('check', {});
        document.querySelectorAll('#checklist > li').forEach((li) => {
            const cb = li.querySelector('input'), id = li.dataset.id;
            cb.checked = !!done[id]; li.classList.toggle('done', cb.checked);
            cb.addEventListener('change', () => { done[id] = cb.checked; li.classList.toggle('done', cb.checked); store.set('check', done); });
        });
    })();

    // ============================================================================================ ADMIN CHECK (server/bridge.lua adminCheck)
    function adminCheck() {
        const fw = $('acFw').value, A = CFG.Admin, lines = [];
        let hit = false;
        const NAMES = { esx: 'ESX', qb: 'QBCore', qbx: 'Qbox', none: 'none' };
        $('acEsxF').classList.toggle('hidden', fw !== 'esx'); $('acQbF').classList.toggle('hidden', !(fw === 'qb' || fw === 'qbx'));
        A.AllCommands = $('acAllCmd').checked;
        A.QBCore = { ...(A.QBCore || {}), mod: $('acMod').checked };
        const say = (t, cls = 'dim') => lines.push(`<span class="${cls}">${esc(t)}</span>`);
        const rule = (t, yes) => { lines.push(`${esc(t)}: <span class="${yes ? 'y' : 'n'}">${yes ? 'yes' : 'no'}</span>`); if (yes) hit = true; };
        lines.push(esc(`player 1 (You), framework ${NAMES[fw]}${fw === 'none' ? ' (no framework found)' : ''}`));
        rule(`ACE ${A.Ace}`, $('acAce').checked);
        if ((A.SharedAces || []).length) rule($('acShared').checked ? 'ACE rklpropplacer.admin (another RKL script)' : 'ACE of the other RKL scripts (prop placer, tattoo shop, monsters ...)', $('acShared').checked);
        if (A.AllCommands !== false) rule('allowed every command (the "command" ACE)', $('acCmd').checked);
        else say('allowed every command: not checked (Config.Admin.AllCommands = false)');
        if (fw === 'esx') {
            const g = $('acGroup').value;
            rule('ESX xPlayer.isAdmin()', g === 'admin' || g === 'owner');
            rule(`ESX group ${g}`, !!(A.Groups || {})[g]);
        } else if (fw === 'qb' || fw === 'qbx') {
            const perm = $('acPerm').value, names = Object.keys(A.QBCore).filter((p) => A.QBCore[p]).sort();
            names.forEach((p) => rule(`${NAMES[fw]} permission ${p} (HasPermission ${perm === p})`, perm === p));
        } else say('framework: none - only the ACE rules count');
        lines.push(`=> admin: <span class="${hit ? 'y' : 'n'}">${hit ? 'yes' : 'no'}</span>`);
        $('acReport').innerHTML = lines.join('\n');
        const v = $('acVerdict'); v.className = 'verdict ' + (hit ? 'y' : 'n');
        v.textContent = hit ? 'Admin: /cannonadmin opens' : '"Admins only": /cannonadmin is refused';
        const fix = $('acFix'); fix.classList.toggle('hidden', hit);
        if (!hit) {
            const tips = { esx: 'give the player an admin group (<code>/setgroup &lt;id&gt; admin</code>), or',
                qb: 'give the player a permission (<code>/addpermission &lt;id&gt; admin</code>), or', qbx: 'give the player a permission (<code>/addpermission &lt;id&gt; admin</code>), or', none: '' };
            $('acFixTxt').innerHTML = `${tips[fw]} add one line to server.cfg for a group the player is in: <code>add_ace group.admin rklstuntcannon.admin allow</code>`;
        }
    }
    ['acFw', 'acGroup', 'acPerm', 'acAce', 'acShared', 'acCmd', 'acAllCmd', 'acMod'].forEach((id) => $(id).addEventListener('input', adminCheck));
    ['acAce', 'acShared', 'acCmd', 'acAllCmd', 'acMod'].forEach((id) => $(id).addEventListener('change', adminCheck));
    adminCheck();

    // ============================================================================================ SETTINGS BUILDER
    const GROUPS = [
        ['Money and timing', [
            ['Fee.Amount', 'Fee per shot (0 = free), paid when the cannon fires', 'num', 0, 1000000, 10],
            ['Fee.Account', 'Paid from', 'sel', ['money', 'bank']],
            ['Fee.Label', 'Money sign before the amount ("A shot costs $50")', 'txt'],
            ['Cooldown.Cannon', 'Cannon reload, ms', 'num', 0, 600000, 500],
            ['Cooldown.Player', 'Wait per player before the next shot, ms (0 = none)', 'num', 0, 3600000, 1000]]],
        ['Getting in', [
            ['Interact.Mode', 'both = E prompt and target eye; auto = the eye when ox_target runs', 'sel', ['both', 'auto', 'target', 'key']],
            ['StreamDistance', 'Cannons show within this many metres', 'num', 40, 1000, 10]]],
        ['Power bar', [
            ['Power.Perfect', 'The yellow zone starts here (0.93 = the top 7 %)', 'num', 0.5, 0.99, 0.01],
            ['Power.PerfectBonus', 'A PERFECT shot launches this much faster', 'num', 1, 1.5, 0.01],
            ['Power.AutoStop', 'The bar stops by itself after (s)', 'num', 1, 30, 0.5],
            ['Power.MinPower', 'The weakest shot (bar at the bottom)', 'num', 0, 0.5, 0.01],
            ['Power.AdminMin', 'Lowest admin Power per cannon (0.3 = 30 %)', 'num', 0.1, 1, 0.05],
            ['Power.AdminMax', 'Highest admin Power per cannon (3.0 = 300 %)', 'num', 1, 5, 0.1]]],
        ['Flight', [
            ['MaxFlight', 'Longest flight (s), then you drop safely; times the Power above 100 %', 'num', 5, 60, 1],
            ['AirSteer', 'Sideways steering in the air (m/s, 0 = none)', 'num', 0, 10, 0.5],
            ['AimPreview', 'Show the dotted arc and the landing marks while aiming', 'bool']]],
        ['Landing', [
            ['Landing.Safe', 'Nobody is hurt by a flight', 'bool'],
            ['Landing.RollWindow', 'Stunt roll: press SPACE within this many seconds of touching down', 'num', 0.2, 2, 0.05],
            ['Landing.RollLockout', 'After a press that was too early, SPACE waits (s)', 'num', 0, 3, 0.1],
            ['Landing.Cue.Enabled', 'Show the SPACE cue', 'bool'],
            ['Landing.Cue.Lead', 'The cue shows this many seconds before touching down', 'num', 0.5, 4, 0.1],
            ['Landing.Cue.Sound', 'The cue beeps', 'bool'],
            ['Landing.RagdollMs', 'A landing without a roll: tumble for (ms)', 'num', 0, 10000, 100],
            ['Landing.HurtSpeed', 'When Safe is off: impact speed that starts to hurt (m/s)', 'num', 0, 100, 1],
            ['Landing.DamagePerMs', 'When Safe is off: health lost per m/s above it', 'num', 0, 100, 1]]],
        ['Air Combo', [
            ['AirCombo.Enabled', 'The Air Combo is on', 'bool'],
            ['AirCombo.StepWindow', 'Seconds for each key', 'num', 0.3, 5, 0.1],
            ['AirCombo.Lock', 'No new tricks this many seconds before the ground', 'num', 0, 4, 0.1],
            ['AirCombo.Retry', 'After a broken row, a new one comes after (s)', 'num', 0, 5, 0.1],
            ['AirCombo.Points', 'Points for the 1st to 4th key of a row', 'list'],
            ['AirCombo.RowBonus', 'Points for a finisher (times the row)', 'num', 0, 100000, 50],
            ['AirCombo.Land.stunt', 'Landing multiplier: stunt roll', 'num', 0, 10, 0.1],
            ['AirCombo.Land.water', 'Landing multiplier: water', 'num', 0, 10, 0.1],
            ['AirCombo.Land.ground', 'Landing multiplier: ground (tumble)', 'num', 0, 10, 0.1],
            ['AirCombo.Land.wall', 'Landing multiplier: wall', 'num', 0, 10, 0.1]]],
        ['Records and billboards', [
            ['Records.Enabled', 'Keep records', 'bool'],
            ['Records.Keep', 'Rows kept per board', 'num', 1, 100, 1],
            ['Records.OnlyStandardPower', 'Only shots from a cannon at 100 % Power count', 'bool'],
            ['Boards.Enabled', 'Records billboards are on', 'bool'],
            ['Boards.Label', 'The name a new billboard gets', 'txt'],
            ['Boards.Max', 'Billboards at most', 'num', 1, 200, 1],
            ['Boards.Show', 'Rows shown in each list', 'num', 1, 50, 1],
            ['Boards.UseRadius', 'E works within (m)', 'num', 1, 10, 0.1],
            ['Boards.Name3D', 'The name floats above it within (m, 0 = never)', 'num', 0, 100, 1]]],
        ['Admins and commands', [
            ['Framework', 'auto finds ESX, Qbox or QBCore by itself', 'sel', ['auto', 'esx', 'qb', 'none']],
            ['Admin.AllCommands', 'Anyone allowed every command is an admin (txAdmin admins)', 'bool'],
            ['Admin.QBCore.mod', 'QBCore / Qbox "mod" permission counts as admin', 'bool'],
            ['Commands.Admin', 'The admin panel command', 'txt'],
            ['Commands.Place', 'Place a cannon', 'txt'],
            ['Commands.Remove', 'Remove a cannon', 'txt'],
            ['Commands.List', 'List the cannons', 'txt'],
            ['Commands.Board', 'Place a billboard', 'txt'],
            ['Commands.Check', 'The admin check', 'txt']]],
    ];
    const getP = (o, path) => path.split('.').reduce((a, k) => (a == null ? undefined : a[k]), o);
    const setP = (o, path, v) => { const ks = path.split('.'); let a = o; ks.slice(0, -1).forEach((k) => { if (a[k] == null) a[k] = {}; a = a[k]; }); a[ks[ks.length - 1]] = v; };
    const luaVal = (v, type) => {
        if (type === 'bool') return v ? 'true' : 'false';
        if (type === 'list') return `{ ${v.join(', ')} }`;
        if (typeof v === 'number') return String(+v.toFixed(4));
        return `'${String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
    };
    const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    function cfgBuild() {
        const box = $('cfgGroups');
        box.innerHTML = GROUPS.map(([g, rows], gi) => `<details${gi < 2 ? ' open' : ''}><summary>${esc(g)}<span class="cnt hidden" data-g="${gi}"></span></summary>` + rows.map(([path, desc, type, a, b, step]) => {
            const v = getP(CFG, path) ?? (type === 'bool' ? false : '');
            let input;
            if (type === 'num') input = `<input type="number" min="${a}" max="${b}" step="${step}" value="${v}">`;
            else if (type === 'sel') input = `<select>${a.map((o) => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('')}</select>`;
            else if (type === 'bool') input = `<input type="checkbox"${v ? ' checked' : ''}>`;
            else if (type === 'list') input = `<input type="text" value="${esc(v.join(', '))}">`;
            else input = `<input type="text" value="${esc(v)}" maxlength="40">`;
            return `<div class="cfg-row" data-path="${path}" data-type="${type}"><div><div class="d">${esc(desc)}</div><div class="k">Config.${path}</div></div>${input}</div>`;
        }).join('') + '</details>').join('');
    }
    $('cfgGroups').addEventListener('change', onCfg); $('cfgGroups').addEventListener('input', onCfg);
    function onCfg(e) {
        const row = e.target.closest('.cfg-row'); if (!row) return;
        const path = row.dataset.path, type = row.dataset.type, inp = e.target;
        let v;
        if (type === 'bool') v = inp.checked;
        else if (type === 'num') { v = parseFloat(inp.value); if (!isFinite(v)) return; v = clamp(v, +inp.min, +inp.max); if (e.type === 'change') inp.value = v; }
        else if (type === 'list') { v = inp.value.split(/[,\s]+/).filter(Boolean).map(Number); if (v.length !== 4 || v.some((n) => !isFinite(n) || n < 0)) return; }
        else if (type === 'sel') v = inp.value;
        else { v = inp.value.replace(/[<>\u0000-\u001f]/g, '').trim(); if (path.startsWith('Commands.')) v = v.replace(/[^A-Za-z0-9_]/g, ''); if (!v) return; }
        setP(CFG, path, v);
        cfgOut();
        if (path === 'Power.Perfect') $('pZone').style.width = ((1 - v) * 100).toFixed(1) + '%';
        if (path === 'Landing.RollWindow') $('kRoll').textContent = v;
        if (path === 'AirCombo.StepWindow') $('kStep').textContent = v;
        if (path.startsWith('AirCombo')) calc();
        if (path === 'Admin.AllCommands') { $('acAllCmd').checked = v; adminCheck(); }
        if (path === 'Admin.QBCore.mod') { $('acMod').checked = v; adminCheck(); }
    }
    function cfgOut() {
        const out = [], counts = {};
        GROUPS.forEach(([, rows], gi) => rows.forEach(([path, , type]) => {
            const v = getP(CFG, path), d = getP(DEF, path) ?? (type === 'bool' ? false : undefined);
            const changed = !same(v ?? (type === 'bool' ? false : undefined), d);
            const row = document.querySelector(`.cfg-row[data-path="${path}"]`); if (row) row.classList.toggle('changed', changed);
            if (changed) { out.push(`Config.${path} = ${luaVal(v, type)}`); counts[gi] = (counts[gi] || 0) + 1; }
        }));
        document.querySelectorAll('.cnt').forEach((s) => { const n = counts[s.dataset.g]; s.classList.toggle('hidden', !n); s.textContent = n ? `${n} changed` : ''; });
        $('cfgOut').textContent = out.length ? '-- my settings (keep at the end of config.lua)\n' + out.join('\n') : '-- nothing changed yet';
    }
    $('cfgReset').addEventListener('click', () => {
        const fresh = clone(DEF);
        Object.keys(CFG).forEach((k) => { CFG[k] = fresh[k]; });
        cfgBuild(); cfgOut(); calc(); adminCheck();
        $('pZone').style.width = ((1 - CFG.Power.Perfect) * 100).toFixed(1) + '%';
        $('kRoll').textContent = CFG.Landing.RollWindow; $('kStep').textContent = CFG.AirCombo.StepWindow;
    });
    // the admin check's switches are settings too
    function syncRow(path, v) { const r = document.querySelector(`.cfg-row[data-path="${path}"] input`); if (r) r.checked = v; }
    $('acAllCmd').addEventListener('change', () => { syncRow('Admin.AllCommands', $('acAllCmd').checked); cfgOut(); });
    $('acMod').addEventListener('change', () => { syncRow('Admin.QBCore.mod', $('acMod').checked); cfgOut(); });
    cfgBuild(); cfgOut();
})();
