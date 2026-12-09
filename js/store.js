window.CrmStore = {
    STORAGE_KEY: 'drjames_crm_vet_atendimentos_v1',
    atendimentos: [],

    async init() {
        this.carregar();
        return this.atendimentos;
    },

    carregar() {
        try {
            const bruto = localStorage.getItem(this.STORAGE_KEY);
            this.atendimentos = bruto ? JSON.parse(bruto) : [];
            if (!Array.isArray(this.atendimentos)) {
                this.atendimentos = [];
            }
        } catch (e) {
            console.error('Erro ao ler dados locais:', e);
            this.atendimentos = [];
        }
        return this.atendimentos;
    },

    persistir() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.atendimentos));
    },

    listarTodos() {
        return [...this.atendimentos].sort((a, b) => {
            const dataComp = (b.data || '').localeCompare(a.data || '');
            if (dataComp !== 0) return dataComp;
            return (b.criadoEm || 0) - (a.criadoEm || 0);
        });
    },

    buscarPorId(id) {
        return this.atendimentos.find(item => item.id === id) || null;
    },

    async salvarAtendimento(dados) {
        const agora = Date.now();
        const registro = {
            id: dados.id || CrmUtil.gerarId(),
            tutor: (dados.tutor || '').trim(),
            telefone: (dados.telefone || '').trim(),
            pet: (dados.pet || '').trim(),
            especie: (dados.especie || 'Canina').trim(),
            raca: (dados.raca || '').trim(),
            peso: dados.peso !== '' && dados.peso !== undefined ? Number(dados.peso) : '',
            tipo: dados.tipo || 'Atendimento em domicílio',
            data: dados.data || CrmUtil.hojeISO(),
            conduta: (dados.conduta || '').trim(),
            valor: Number(dados.valor) || 0,
            statusPagamento: dados.statusPagamento || 'Pago',
            atualizadoEm: agora
        };

        const idx = this.atendimentos.findIndex(item => item.id === registro.id);
        if (idx >= 0) {
            registro.criadoEm = this.atendimentos[idx].criadoEm || agora;
            this.atendimentos[idx] = registro;
        } else {
            registro.criadoEm = agora;
            this.atendimentos.unshift(registro);
        }

        this.persistir();
        return registro;
    },

    excluirAtendimento(id) {
        this.atendimentos = this.atendimentos.filter(item => item.id !== id);
        this.persistir();
    },

    alternarStatusPagamento(id) {
        const item = this.buscarPorId(id);
        if (!item) return null;
        item.statusPagamento = item.statusPagamento === 'Pago' ? 'Pendente' : 'Pago';
        item.atualizadoEm = Date.now();
        this.persistir();
        return item;
    },

    pesquisar(termo) {
        const q = (termo || '').trim().toLowerCase();
        if (!q) return [];
        const qDigits = q.replace(/\D/g, '');
        return this.listarTodos().filter(item => {
            const matchTexto =
                (item.tutor || '').toLowerCase().includes(q) ||
                (item.pet || '').toLowerCase().includes(q) ||
                (item.especie || '').toLowerCase().includes(q) ||
                (item.raca || '').toLowerCase().includes(q) ||
                (item.telefone || '').toLowerCase().includes(q);
            const matchTel = qDigits.length >= 3 && CrmUtil.limparTelefone(item.telefone).includes(qDigits);
            return matchTexto || matchTel;
        });
    },

    substituirTodos(lista) {
        if (!Array.isArray(lista)) {
            throw new Error('Formato de backup inválido.');
        }
        this.atendimentos = lista;
        this.persistir();
    }
};
