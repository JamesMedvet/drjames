window.CrmUtil = {
    gerarId(prefixo = 'reg') {
        return `${prefixo}_` + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
    },

    hojeISO() {
        const agora = new Date();
        const offset = agora.getTimezoneOffset() * 60000;
        return new Date(agora.getTime() - offset).toISOString().split('T')[0];
    },

    formatarDataBR(dataISO) {
        if (!dataISO) return '-';
        const partes = dataISO.split('-');
        if (partes.length !== 3) return dataISO;
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    },

    formatarMoeda(valor) {
        const num = Number(valor) || 0;
        return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    },

    formatarPeso(peso) {
        if (peso === '' || peso === null || peso === undefined) return 'Peso não informado';
        const num = Number(peso);
        if (Number.isNaN(num)) return `${peso} kg`;
        return `${num.toFixed(2).replace('.', ',')} kg`;
    },

    limparTelefone(telefone) {
        return String(telefone || '').replace(/\D/g, '');
    },

    linkWhatsApp(telefone, texto = '') {
        let nums = this.limparTelefone(telefone);
        if (!nums) return '';
        if (nums.length <= 11 && !nums.startsWith('55')) {
            nums = '55' + nums;
        }
        const query = texto ? `?text=${encodeURIComponent(texto)}` : '';
        return `https://wa.me/${nums}${query}`;
    },

    escaparHtml(str) {
        return String(str || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
};
