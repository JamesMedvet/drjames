window.CrmAuth = (() => {
    const PIN_KEY = 'crm_vet_pin_4digits_v1';
    const DEFAULT_PIN = '0723';
    const AUTO_LOCK_MS = 5 * 60 * 1000; // 5 minutes

    let unlocked = false;
    let currentInput = '';
    let idleTimer = null;

    function getStoredPin() {
        const saved = localStorage.getItem(PIN_KEY);
        if (!saved) {
            localStorage.setItem(PIN_KEY, DEFAULT_PIN);
            return DEFAULT_PIN;
        }
        return saved;
    }

    function renderOverlay() {
        if (document.getElementById('crm-pin-overlay')) return;
        const overlay = document.createElement('div');
        overlay.id = 'crm-pin-overlay';
        overlay.className = 'pin-overlay';
        overlay.innerHTML = `
            <div class="pin-box" role="dialog" aria-modal="true" aria-labelledby="pin-title">
                <h2 id="pin-title">Acesso Protegido por PIN</h2>
                <p>Dr. James Barbosa Andrade • CRMV-MS 6923<br>Digite seu PIN de 4 dígitos para desbloquear</p>
                <div id="pin-dots" class="pin-display" aria-live="polite">••••</div>
                <div id="pin-error" class="pin-error"></div>
                <div class="pin-keypad">
                    ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" class="pin-key" data-digit="${n}">${n}</button>`).join('')}
                    <button type="button" class="pin-key" id="pin-clear">Limpar</button>
                    <button type="button" class="pin-key" data-digit="0">0</button>
                    <button type="button" class="pin-key" id="pin-backspace">⌫</button>
                </div>
                <button type="button" class="btn-primary" id="pin-submit" style="width:100%;">Desbloquear</button>
            </div>
        `;
        document.body.appendChild(overlay);

        const updateDots = () => {
            const dotsEl = document.getElementById('pin-dots');
            if (!dotsEl) return;
            const filled = '●'.repeat(currentInput.length);
            const empty = '○'.repeat(Math.max(0, 4 - currentInput.length));
            dotsEl.textContent = filled + empty;
        };

        const tentarDesbloquear = () => {
            const errEl = document.getElementById('pin-error');
            if (currentInput === getStoredPin()) {
                unlocked = true;
                currentInput = '';
                overlay.remove();
                resetIdleTimer();
            } else {
                currentInput = '';
                updateDots();
                if (errEl) errEl.textContent = 'PIN incorreto. Tente novamente.';
            }
        };

        overlay.querySelectorAll('[data-digit]').forEach(btn => {
            btn.addEventListener('click', () => {
                if (currentInput.length >= 4) return;
                currentInput += btn.getAttribute('data-digit');
                const errEl = document.getElementById('pin-error');
                if (errEl) errEl.textContent = '';
                updateDots();
                if (currentInput.length === 4) {
                    tentarDesbloquear();
                }
            });
        });

        document.getElementById('pin-clear')?.addEventListener('click', () => {
            currentInput = '';
            updateDots();
        });

        document.getElementById('pin-backspace')?.addEventListener('click', () => {
            currentInput = currentInput.slice(0, -1);
            updateDots();
        });

        document.getElementById('pin-submit')?.addEventListener('click', tentarDesbloquear);

        document.addEventListener('keydown', function onKeyDown(e) {
            if (unlocked) {
                document.removeEventListener('keydown', onKeyDown);
                return;
            }
            if (/^[0-9]$/.test(e.key) && currentInput.length < 4) {
                currentInput += e.key;
                updateDots();
                if (currentInput.length === 4) tentarDesbloquear();
            } else if (e.key === 'Backspace') {
                currentInput = currentInput.slice(0, -1);
                updateDots();
            } else if (e.key === 'Enter') {
                tentarDesbloquear();
            }
        });
    }

    function resetIdleTimer() {
        if (idleTimer) clearTimeout(idleTimer);
        if (!unlocked) return;
        idleTimer = setTimeout(() => {
            lock();
        }, AUTO_LOCK_MS);
    }

    function lock() {
        unlocked = false;
        currentInput = '';
        renderOverlay();
    }

    function initLock() {
        getStoredPin();
        unlocked = false;
        renderOverlay();
        ['click', 'keydown', 'touchstart', 'mousemove'].forEach(evt => {
            document.addEventListener(evt, resetIdleTimer, { passive: true });
        });
    }

    return {
        initLock,
        lock,
        isUnlocked: () => unlocked
    };
})();
