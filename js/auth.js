window.CrmAuth = (() => {
    const LEGACY_PIN_KEY = 'crm_vet_pin_4digits_v1';
    const PIN_CONFIG_KEY = 'crm_vet_pin_config_v2';
    const LOCKOUT_KEY = 'crm_vet_pin_lockout_v2';
    const AUTO_LOCK_MS = 5 * 60 * 1000;
    const MAX_ATTEMPTS = 5;
    const LOCKOUT_MS = 30 * 1000;

    let unlocked = false;
    let currentInput = '';
    let idleTimer = null;
    let keyHandlerAttached = false;
    let activityBound = false;
    let onUnlockCallback = null;
    let unlockCallbackRan = false;
    let failedAttempts = 0;
    let cooldownTimer = null;
    let mode = 'unlock'; // 'unlock' | 'setup' | 'change'
    let setupStep = 1;
    let setupFirstPin = '';

    function bytesToHex(bytes) {
        return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
    }

    function generateSalt() {
        const arr = new Uint8Array(16);
        if (window.crypto && window.crypto.getRandomValues) {
            window.crypto.getRandomValues(arr);
        } else {
            for (let i = 0; i < arr.length; i++) {
                arr[i] = Math.floor(Math.random() * 256);
            }
        }
        return bytesToHex(arr);
    }

    function fallbackHash(str) {
        let h1 = 0xdeadbeef ^ str.length;
        let h2 = 0x41c6ce57 ^ str.length;
        for (let i = 0; i < str.length; i++) {
            const ch = str.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
    }

    async function hashPin(pin, salt, forcedAlgo) {
        const input = `${salt}:${pin}`;
        if (forcedAlgo !== 'fallback' && window.crypto && window.crypto.subtle) {
            const enc = new TextEncoder().encode(input);
            const buf = await window.crypto.subtle.digest('SHA-256', enc);
            return { hash: bytesToHex(new Uint8Array(buf)), algo: 'sha256' };
        }
        return { hash: fallbackHash(input), algo: 'fallback' };
    }

    function loadConfig() {
        localStorage.removeItem(LEGACY_PIN_KEY);
        const raw = localStorage.getItem(PIN_CONFIG_KEY);
        if (!raw) return null;
        try {
            const cfg = JSON.parse(raw);
            if (cfg && cfg.disabled === true) return cfg;
            if (cfg && typeof cfg.hash === 'string' && typeof cfg.salt === 'string') return cfg;
        } catch (err) {
            return null;
        }
        return null;
    }

    function saveConfig(cfg) {
        localStorage.setItem(PIN_CONFIG_KEY, JSON.stringify(cfg));
    }

    function getLockoutUntil() {
        const val = Number(localStorage.getItem(LOCKOUT_KEY) || 0);
        return Number.isFinite(val) ? val : 0;
    }

    function setLockoutUntil(ts) {
        if (ts > 0) localStorage.setItem(LOCKOUT_KEY, String(ts));
        else localStorage.removeItem(LOCKOUT_KEY);
    }

    function setAppLockedUi(isLocked) {
        document.body.classList.toggle('crm-locked', isLocked);
    }

    function runOnUnlock() {
        setAppLockedUi(false);
        if (!unlockCallbackRan && typeof onUnlockCallback === 'function') {
            unlockCallbackRan = true;
            onUnlockCallback();
        }
        resetIdleTimer();
    }

    function removeOverlay() {
        if (cooldownTimer) {
            clearInterval(cooldownTimer);
            cooldownTimer = null;
        }
        document.getElementById('crm-pin-overlay')?.remove();
    }

    function updateDots() {
        const dotsEl = document.getElementById('pin-dots');
        if (!dotsEl) return;
        const cfg = loadConfig();
        const targetLen = mode === 'unlock' && cfg && cfg.length ? cfg.length : 6;
        const filled = '●'.repeat(currentInput.length);
        const empty = '○'.repeat(Math.max(0, targetLen - currentInput.length));
        dotsEl.textContent = filled + empty;
    }

    function setPinError(msg) {
        const el = document.getElementById('pin-error');
        if (el) el.textContent = msg || '';
    }

    function updateCooldownDisplay() {
        const remainingMs = getLockoutUntil() - Date.now();
        const submitBtn = document.getElementById('pin-submit');
        if (remainingMs > 0) {
            const secs = Math.ceil(remainingMs / 1000);
            setPinError(`Muitas tentativas. Aguarde ${secs}s.`);
            if (submitBtn) submitBtn.disabled = true;
            if (!cooldownTimer) {
                cooldownTimer = setInterval(() => {
                    const left = getLockoutUntil() - Date.now();
                    if (left <= 0) {
                        clearInterval(cooldownTimer);
                        cooldownTimer = null;
                        setLockoutUntil(0);
                        failedAttempts = 0;
                        setPinError('');
                        const btn = document.getElementById('pin-submit');
                        if (btn) btn.disabled = false;
                    } else {
                        setPinError(`Muitas tentativas. Aguarde ${Math.ceil(left / 1000)}s.`);
                    }
                }, 500);
            }
            return true;
        }
        if (submitBtn) submitBtn.disabled = false;
        return false;
    }

    async function handleSubmit() {
        if (mode === 'unlock') {
            if (updateCooldownDisplay()) return;
            const cfg = loadConfig();
            if (!cfg || cfg.disabled) {
                unlocked = true;
                currentInput = '';
                removeOverlay();
                runOnUnlock();
                return;
            }
            if (currentInput.length < 4) {
                setPinError('Digite pelo menos 4 dígitos.');
                return;
            }
            const res = await hashPin(currentInput, cfg.salt, cfg.algo);
            if (res.hash === cfg.hash) {
                failedAttempts = 0;
                setLockoutUntil(0);
                unlocked = true;
                currentInput = '';
                removeOverlay();
                runOnUnlock();
            } else {
                failedAttempts += 1;
                currentInput = '';
                updateDots();
                if (failedAttempts >= MAX_ATTEMPTS) {
                    setLockoutUntil(Date.now() + LOCKOUT_MS);
                    updateCooldownDisplay();
                } else {
                    const restantes = MAX_ATTEMPTS - failedAttempts;
                    setPinError(`PIN incorreto. Restam ${restantes} tentativa(s).`);
                }
            }
            return;
        }

        // setup or change
        if (setupStep === 1) {
            if (currentInput.length < 4 || currentInput.length > 6) {
                setPinError('Escolha um PIN de 4 a 6 dígitos.');
                return;
            }
            setupFirstPin = currentInput;
            setupStep = 2;
            currentInput = '';
            updateDots();
            setPinError('');
            const titleEl = document.getElementById('pin-title');
            const descEl = document.getElementById('pin-desc');
            if (titleEl) titleEl.textContent = 'Confirmar PIN';
            if (descEl) descEl.textContent = 'Digite o mesmo PIN novamente para confirmar.';
            return;
        }

        if (currentInput !== setupFirstPin) {
            setupStep = 1;
            setupFirstPin = '';
            currentInput = '';
            updateDots();
            const titleEl = document.getElementById('pin-title');
            const descEl = document.getElementById('pin-desc');
            if (titleEl) titleEl.textContent = mode === 'change' ? 'Definir Novo PIN' : 'Criar PIN de Acesso';
            if (descEl) descEl.textContent = 'Digite um PIN de 4 a 6 dígitos (não use datas óbvias).';
            setPinError('Os PINs não coincidiram. Comece novamente.');
            return;
        }

        const salt = generateSalt();
        const { hash, algo } = await hashPin(currentInput, salt);
        saveConfig({ hash, salt, algo, length: currentInput.length, disabled: false });
        unlocked = true;
        currentInput = '';
        setupFirstPin = '';
        setupStep = 1;
        removeOverlay();
        runOnUnlock();
        window.CrmUtil?.toast?.('PIN salvo com sucesso!', 'success');
    }

    function renderOverlay(nextMode = 'unlock') {
        mode = nextMode;
        setupStep = 1;
        setupFirstPin = '';
        currentInput = '';
        removeOverlay();

        const isSetup = mode === 'setup';
        const isChange = mode === 'change';
        const title = isSetup
            ? 'Configurar Proteção por PIN'
            : isChange
                ? 'Definir Novo PIN'
                : 'Acesso Protegido por PIN';
        const desc = isSetup
            ? 'Primeiro acesso: crie um PIN de 4 a 6 dígitos para proteger o CRM neste dispositivo.'
            : isChange
                ? 'Digite um novo PIN de 4 a 6 dígitos.'
                : 'Dr. James Barbosa Andrade • CRMV-MS 6923 — Digite seu PIN para desbloquear.';

        const overlay = document.createElement('div');
        overlay.id = 'crm-pin-overlay';
        overlay.className = 'pin-overlay';
        overlay.innerHTML = `
            <div class="pin-box" role="dialog" aria-modal="true" aria-labelledby="pin-title">
                <h2 id="pin-title">${title}</h2>
                <p id="pin-desc">${desc}</p>
                <div id="pin-dots" class="pin-display" aria-live="polite">○○○○○○</div>
                <div id="pin-error" class="pin-error"></div>
                <div class="pin-keypad">
                    ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button type="button" class="pin-key" data-digit="${n}">${n}</button>`).join('')}
                    <button type="button" class="pin-key" id="pin-clear">Limpar</button>
                    <button type="button" class="pin-key" data-digit="0">0</button>
                    <button type="button" class="pin-key" id="pin-backspace">⌫</button>
                </div>
                <button type="button" class="btn-primary" id="pin-submit" style="width:100%;">
                    ${isSetup || isChange ? 'Continuar' : 'Desbloquear'}
                </button>
                ${isSetup ? `<button type="button" class="btn-link" id="pin-skip" style="margin-top:10px;">Continuar sem PIN neste dispositivo</button>` : ''}
                ${isChange ? `<button type="button" class="btn-link" id="pin-cancel-change" style="margin-top:10px;">Cancelar</button>` : ''}
                ${isChange ? `<button type="button" class="btn-link" id="pin-disable" style="margin-top:6px;color:#b91c1c;">Remover bloqueio por PIN</button>` : ''}
            </div>
        `;
        document.body.appendChild(overlay);
        updateDots();

        if (mode === 'unlock') {
            updateCooldownDisplay();
        }

        overlay.querySelectorAll('[data-digit]').forEach((btn) => {
            btn.addEventListener('click', () => {
                if (mode === 'unlock' && getLockoutUntil() > Date.now()) return;
                const cfg = loadConfig();
                const maxLen = mode === 'unlock' && cfg && cfg.length ? cfg.length : 6;
                if (currentInput.length >= maxLen) return;
                currentInput += btn.getAttribute('data-digit');
                setPinError('');
                updateDots();
                if (mode === 'unlock' && cfg && cfg.length && currentInput.length === cfg.length) {
                    handleSubmit();
                }
            });
        });

        overlay.querySelector('#pin-clear')?.addEventListener('click', () => {
            currentInput = '';
            setPinError('');
            updateDots();
        });

        overlay.querySelector('#pin-backspace')?.addEventListener('click', () => {
            currentInput = currentInput.slice(0, -1);
            updateDots();
        });

        overlay.querySelector('#pin-submit')?.addEventListener('click', handleSubmit);

        overlay.querySelector('#pin-skip')?.addEventListener('click', () => {
            saveConfig({ disabled: true });
            unlocked = true;
            removeOverlay();
            runOnUnlock();
            window.CrmUtil?.toast?.('Bloqueio por PIN desativado. Você pode ativá-lo depois em "PIN".', 'info');
        });

        overlay.querySelector('#pin-cancel-change')?.addEventListener('click', () => {
            unlocked = true;
            removeOverlay();
            resetIdleTimer();
        });

        overlay.querySelector('#pin-disable')?.addEventListener('click', () => {
            saveConfig({ disabled: true });
            unlocked = true;
            removeOverlay();
            runOnUnlock();
            window.CrmUtil?.toast?.('Bloqueio por PIN removido.', 'info');
        });
    }

    function bindGlobalKeyHandler() {
        if (keyHandlerAttached) return;
        keyHandlerAttached = true;
        document.addEventListener('keydown', (e) => {
            if (!document.getElementById('crm-pin-overlay')) return;
            if (e.ctrlKey || e.metaKey || e.altKey) return;
            if (/^[0-9]$/.test(e.key)) {
                if (mode === 'unlock' && getLockoutUntil() > Date.now()) return;
                const cfg = loadConfig();
                const maxLen = mode === 'unlock' && cfg && cfg.length ? cfg.length : 6;
                if (currentInput.length < maxLen) {
                    currentInput += e.key;
                    setPinError('');
                    updateDots();
                    if (mode === 'unlock' && cfg && cfg.length && currentInput.length === cfg.length) {
                        handleSubmit();
                    }
                }
            } else if (e.key === 'Backspace') {
                currentInput = currentInput.slice(0, -1);
                updateDots();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                handleSubmit();
            }
        });
    }

    function resetIdleTimer() {
        if (idleTimer) clearTimeout(idleTimer);
        const cfg = loadConfig();
        if (!unlocked || !cfg || cfg.disabled) return;
        idleTimer = setTimeout(() => {
            lock();
        }, AUTO_LOCK_MS);
    }

    function lock() {
        const cfg = loadConfig();
        if (!cfg || cfg.disabled) {
            renderOverlay('setup');
            return;
        }
        unlocked = false;
        currentInput = '';
        setAppLockedUi(true);
        renderOverlay('unlock');
    }

    function abrirTrocaPin() {
        renderOverlay('change');
    }

    function initLock(callback) {
        onUnlockCallback = typeof callback === 'function' ? callback : null;
        unlockCallbackRan = false;
        bindGlobalKeyHandler();

        if (!activityBound) {
            activityBound = true;
            ['click', 'keydown', 'touchstart'].forEach((evt) => {
                document.addEventListener(evt, resetIdleTimer, { passive: true });
            });
        }

        const cfg = loadConfig();
        if (cfg && cfg.disabled) {
            unlocked = true;
            runOnUnlock();
            return;
        }

        unlocked = false;
        setAppLockedUi(true);
        if (!cfg) {
            renderOverlay('setup');
        } else {
            renderOverlay('unlock');
        }
    }

    return {
        initLock,
        lock,
        abrirTrocaPin,
        isUnlocked: () => unlocked,
        hasPin: () => {
            const cfg = loadConfig();
            return Boolean(cfg && !cfg.disabled);
        }
    };
})();
