window.CrmUtil = {
    VET_PERFIL: {
        nome: 'Dr. James Barbosa Andrade',
        titulo: 'Médico Veterinário',
        crmv: 'CRMV-MS 6923',
        especialidade: 'Pós-graduação em Clínica e Cirurgia de Pequenos Animais',
        modalidade: 'Atendimento Domiciliar',
        telefone: '(67) 99943-4907',
        email: 'jamesbarbosaandrade@gmail.com',
        logoSrc: 'assets/logo-animado.gif'
    },

    escapeHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    },

    formatarMoeda(valor) {
        const num = Number(valor) || 0;
        return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    },

    formatarDataBr(isoDate) {
        if (!isoDate) return '';
        const partes = String(isoDate).split('-');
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

    normalizarTelefoneWhatsapp(tel) {
        let digits = String(tel || '').replace(/\D/g, '');
        if (!digits) return '';
        if (digits.startsWith('0')) digits = digits.slice(1);
        if (digits.length <= 11 && !digits.startsWith('55')) {
            digits = '55' + digits;
        }
        return digits;
    },

    gerarLinkWhatsapp(telefone, mensagem) {
        const phone = this.normalizarTelefoneWhatsapp(telefone);
        const encoded = encodeURIComponent(mensagem || '');
        return phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
    },

    gerarId(prefixo = 'id') {
        return `${prefixo}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    }
};
window.VET_PERFIL = window.CrmUtil.VET_PERFIL;
