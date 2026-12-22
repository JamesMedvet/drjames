window.CrmUtil = {
    VET_PERFIL: {
        nome: 'Dr. James Barbosa Andrade',
        titulo: 'Médico Veterinário',
        crmv: 'CRMV-MS 6923',
        especialidade: 'Pós-graduação em Clínica e Cirurgia de Pequenos Animais',
        modalidade: 'Atendimento Domiciliar',
        telefone: '(67) 99943-4907',
        email: 'jamesbarbosaandrade@gmail.com',
        cidadePadrao: 'Campo Grande / MS',
        dddPadrao: '67',
        logoSrc: 'assets/logo.webp',
        logoFallback: 'assets/logo.png'
    },

    escapeHtml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    },

    escaparCelulaCsv(valor) {
        let s = String(valor ?? '');
        if (/^[=+\-@\t\r]/.test(s)) {
            s = "'" + s;
        }
        return `"${s.replace(/"/g, '""')}"`;
    },

    normalizarTextoBusca(str) {
        return String(str ?? '')
            .normalize('NFKD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^\p{L}\p{N}\s./-]/gu, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .toLowerCase();
    },

    formatarMoeda(valor) {
        const num = Number(valor) || 0;
        return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    },

    formatarDataBr(isoDate) {
        if (!isoDate) return '';
        const partes = String(isoDate).slice(0, 10).split('-');
        if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
        return String(isoDate);
    },

    hojeIso() {
        const d = new Date();
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    },

    diasEntreIso(isoInicio, isoFim) {
        if (!isoInicio || !isoFim) return null;
        const a = new Date(String(isoInicio).slice(0, 10) + 'T00:00:00');
        const b = new Date(String(isoFim).slice(0, 10) + 'T00:00:00');
        if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return null;
        return Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24));
    },

    separarTelefones(tel) {
        const raw = String(tel ?? '').trim();
        if (!raw) return { principal: '', secundario: '' };
        const partes = raw.split(/\s*(?:\/|;|\bou\b)\s*/i).map((p) => p.trim()).filter(Boolean);
        return {
            principal: partes[0] || '',
            secundario: partes.slice(1).join(' / ')
        };
    },

    normalizarTelefoneWhatsapp(tel, dddPadrao) {
        const ddd = dddPadrao || this.VET_PERFIL.dddPadrao || '67';
        const { principal } = this.separarTelefones(tel);
        let digits = principal.replace(/\D/g, '');
        if (!digits) return '';
        if (digits.startsWith('00')) digits = digits.slice(2);
        if (digits.startsWith('0')) digits = digits.slice(1);

        if (digits.length === 8 || digits.length === 9) {
            digits = '55' + ddd + digits;
        } else if (digits.length === 10 || digits.length === 11) {
            digits = '55' + digits;
        }

        if (digits.startsWith('55') && (digits.length === 12 || digits.length === 13)) {
            return digits;
        }
        return '';
    },

    gerarLinkWhatsapp(telefone, mensagem) {
        const phone = this.normalizarTelefoneWhatsapp(telefone);
        const encoded = encodeURIComponent(mensagem || '');
        if (!phone) return `https://wa.me/?text=${encoded}`;
        return `https://wa.me/${phone}?text=${encoded}`;
    },

    gerarId(prefixo = 'id') {
        return `${prefixo}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    },

    toast(mensagem, tipo = 'info', duracao = 3200) {
        if (typeof document === 'undefined') return;
        let container = document.getElementById('crm-toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'crm-toast-container';
            container.className = 'toast-container';
            container.setAttribute('aria-live', 'polite');
            document.body.appendChild(container);
        }
        const el = document.createElement('div');
        el.className = `toast toast-${tipo}`;
        el.textContent = String(mensagem ?? '');
        container.appendChild(el);
        requestAnimationFrame(() => el.classList.add('show'));
        setTimeout(() => {
            el.classList.remove('show');
            setTimeout(() => el.remove(), 250);
        }, duracao);
    },

    confirmar({ titulo = 'Confirmação', mensagem = 'Deseja continuar?', textoConfirmar = 'Confirmar', textoCancelar = 'Cancelar', perigo = false } = {}) {
        if (typeof document === 'undefined') return Promise.resolve(false);
        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.className = 'crm-modal-overlay';
            overlay.innerHTML = `
                <div class="crm-modal-box" role="dialog" aria-modal="true" aria-labelledby="crm-confirm-title">
                    <h3 id="crm-confirm-title">${this.escapeHtml(titulo)}</h3>
                    <p>${this.escapeHtml(mensagem)}</p>
                    <div class="crm-modal-actions">
                        <button type="button" class="btn-secondary" data-action="cancel">${this.escapeHtml(textoCancelar)}</button>
                        <button type="button" class="${perigo ? 'btn-danger' : 'btn-primary'}" data-action="ok">${this.escapeHtml(textoConfirmar)}</button>
                    </div>
                </div>
            `;
            const fechar = (valor) => {
                document.removeEventListener('keydown', onEsc);
                overlay.remove();
                resolve(valor);
            };
            const onEsc = (e) => {
                if (e.key === 'Escape') fechar(false);
            };
            overlay.querySelector('[data-action="cancel"]').addEventListener('click', () => fechar(false));
            overlay.querySelector('[data-action="ok"]').addEventListener('click', () => fechar(true));
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) fechar(false);
            });
            document.addEventListener('keydown', onEsc);
            document.body.appendChild(overlay);
            overlay.querySelector('[data-action="ok"]').focus();
        });
    },

    async compartilharOuBaixar({ nomeArquivo, conteudo, mimeType }) {
        const blob = new Blob([conteudo], { type: mimeType });
        if (typeof navigator !== 'undefined' && navigator.canShare) {
            try {
                const file = new File([blob], nomeArquivo, { type: mimeType });
                if (navigator.canShare({ files: [file] })) {
                    await navigator.share({ files: [file], title: nomeArquivo });
                    return 'shared';
                }
            } catch (err) {
                if (err && err.name === 'AbortError') return 'cancelled';
            }
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = nomeArquivo;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return 'downloaded';
    },

    registrarServiceWorker(swPath = './service-worker.js') {
        if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
        if (window.location.protocol !== 'https:' && window.location.protocol !== 'http:') return;
        window.addEventListener('load', () => {
            navigator.serviceWorker.register(swPath).catch(() => {});
        });
    }
};
window.VET_PERFIL = window.CrmUtil.VET_PERFIL;
