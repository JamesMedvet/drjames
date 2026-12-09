window.CrmStore = {
    STORAGE_KEY: 'drjames_crm_vet_atendimentos_v1',
    CADASTROS_KEY: 'drjames_crm_vet_tutores_pets_v1',
    atendimentos: [],
    tutoresPets: [],

    async init() {
        this.carregar();
        return {
            atendimentos: this.atendimentos,
            tutoresPets: this.tutoresPets
        };
    },

    carregar() {
        try {
            const brutoAtd = localStorage.getItem(this.STORAGE_KEY);
            this.atendimentos = brutoAtd ? JSON.parse(brutoAtd) : [];
            if (!Array.isArray(this.atendimentos)) this.atendimentos = [];
        } catch (e) {
            console.error('Erro ao ler atendimentos locais:', e);
            this.atendimentos = [];
        }

        try {
            const brutoCad = localStorage.getItem(this.CADASTROS_KEY);
            this.tutoresPets = brutoCad ? JSON.parse(brutoCad) : [];
            if (!Array.isArray(this.tutoresPets)) this.tutoresPets = [];
        } catch (e) {
            console.error('Erro ao ler tutores e pets locais:', e);
            this.tutoresPets = [];
        }

        if (this.atendimentos.length > 0) {
            let adicionou = false;
            for (const atd of this.atendimentos) {
                if (atd.tutor && atd.pet) {
                    const jaExiste = this.tutoresPets.some(c =>
                        (c.tutor || '').trim().toLowerCase() === (atd.tutor || '').trim().toLowerCase() &&
                        (c.pet || '').trim().toLowerCase() === (atd.pet || '').trim().toLowerCase()
                    );
                    if (!jaExiste) {
                        this.tutoresPets.push({
                            id: CrmUtil.gerarId('pet'),
                            tutorId: CrmUtil.gerarId('tut'),
                            tutor: atd.tutor.trim(),
                            telefone: (atd.telefone || '').trim(),
                            pet: atd.pet.trim(),
                            especie: atd.especie || 'Canina',
                            raca: atd.raca || '',
                            peso: atd.peso !== '' ? atd.peso : '',
                            atualizadoEm: atd.atualizadoEm || Date.now()
                        });
                        adicionou = true;
                    }
                }
            }
            if (adicionou) {
                this.persistirCadastros();
            }
        }
    },

    persistir() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.atendimentos));
    },

    persistirCadastros() {
        localStorage.setItem(this.CADASTROS_KEY, JSON.stringify(this.tutoresPets));
    },

    listarTutoresUnicos() {
        const mapa = new Map();
        for (const c of this.tutoresPets) {
            const nome = (c.tutor || '').trim();
            if (!nome) continue;
            const chave = nome.toLowerCase();
            if (!mapa.has(chave)) {
                mapa.set(chave, {
                    chave,
                    tutor: nome,
                    telefone: c.telefone || '',
                    pets: []
                });
            }
            const entrada = mapa.get(chave);
            if (!entrada.telefone && c.telefone) entrada.telefone = c.telefone;
            entrada.pets.push(c);
        }
        return Array.from(mapa.values()).sort((a, b) => a.tutor.localeCompare(b.tutor, 'pt-BR'));
    },

    listarPetsDoTutor(nomeTutor) {
        const chave = (nomeTutor || '').trim().toLowerCase();
        if (!chave) return [];
        return this.tutoresPets.filter(c => (c.tutor || '').trim().toLowerCase() === chave);
    },

    buscarCadastroPorId(id) {
        return this.tutoresPets.find(c => c.id === id) || null;
    },

    salvarTutorPet(dados) {
        const tutorNome = (dados.tutor || '').trim();
        const petNome = (dados.pet || '').trim();
        const telefone = (dados.telefone || '').trim();
        const especie = (dados.especie || 'Canina').trim();
        const raca = (dados.raca || '').trim();
        const peso = dados.peso !== '' && dados.peso !== undefined ? Number(dados.peso) : '';

        if (!tutorNome || !petNome) return null;

        const existenteTutor = this.tutoresPets.find(c => (c.tutor || '').trim().toLowerCase() === tutorNome.toLowerCase());
        const telefoneFinal = telefone || (existenteTutor ? existenteTutor.telefone : '');
        const tutorIdFinal = (existenteTutor && existenteTutor.tutorId) || CrmUtil.gerarId('tut');

        let registro = null;
        if (dados.petId) {
            const idx = this.tutoresPets.findIndex(c => c.id === dados.petId);
            if (idx >= 0) {
                registro = {
                    ...this.tutoresPets[idx],
                    tutorId: tutorIdFinal,
                    tutor: tutorNome,
                    telefone: telefoneFinal,
                    pet: petNome,
                    especie,
                    raca,
                    peso,
                    atualizadoEm: Date.now()
                };
                this.tutoresPets[idx] = registro;
            }
        }

        if (!registro) {
            const mesmoPetIdx = this.tutoresPets.findIndex(c =>
                (c.tutor || '').trim().toLowerCase() === tutorNome.toLowerCase() &&
                (c.pet || '').trim().toLowerCase() === petNome.toLowerCase()
            );
            if (mesmoPetIdx >= 0) {
                registro = {
                    ...this.tutoresPets[mesmoPetIdx],
                    tutor: tutorNome,
                    telefone: telefoneFinal,
                    especie,
                    raca,
                    peso: peso !== '' ? peso : this.tutoresPets[mesmoPetIdx].peso,
                    atualizadoEm: Date.now()
                };
                this.tutoresPets[mesmoPetIdx] = registro;
            } else {
                registro = {
                    id: CrmUtil.gerarId('pet'),
                    tutorId: tutorIdFinal,
                    tutor: tutorNome,
                    telefone: telefoneFinal,
                    pet: petNome,
                    especie,
                    raca,
                    peso,
                    atualizadoEm: Date.now()
                };
                this.tutoresPets.unshift(registro);
            }
        }

        if (telefone) {
            this.tutoresPets.forEach(c => {
                if ((c.tutor || '').trim().toLowerCase() === tutorNome.toLowerCase()) {
                    c.telefone = telefone;
                }
            });
        }

        this.persistirCadastros();
        return registro;
    },

    excluirCadastroPet(id) {
        this.tutoresPets = this.tutoresPets.filter(c => c.id !== id);
        this.persistirCadastros();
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
        const cadastroVinculado = this.salvarTutorPet(dados);

        const registro = {
            id: dados.id || CrmUtil.gerarId('atd'),
            tutorId: (cadastroVinculado && cadastroVinculado.tutorId) || dados.tutorId || '',
            petId: (cadastroVinculado && cadastroVinculado.id) || dados.petId || '',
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

    pesquisarCadastros(termo) {
        const q = (termo || '').trim().toLowerCase();
        if (!q) return [];
        const qDigits = q.replace(/\D/g, '');
        return this.tutoresPets.filter(c => {
            const matchTexto =
                (c.tutor || '').toLowerCase().includes(q) ||
                (c.pet || '').toLowerCase().includes(q) ||
                (c.especie || '').toLowerCase().includes(q) ||
                (c.raca || '').toLowerCase().includes(q) ||
                (c.telefone || '').toLowerCase().includes(q);
            const matchTel = qDigits.length >= 3 && CrmUtil.limparTelefone(c.telefone).includes(qDigits);
            return matchTexto || matchTel;
        });
    },

    substituirTodos(dados) {
        if (Array.isArray(dados)) {
            this.atendimentos = dados;
            this.carregar();
            this.persistir();
            return;
        }
        if (dados && Array.isArray(dados.atendimentos)) {
            this.atendimentos = dados.atendimentos;
            this.tutoresPets = Array.isArray(dados.tutoresPets) ? dados.tutoresPets : [];
            this.carregar();
            this.persistir();
            this.persistirCadastros();
            return;
        }
        throw new Error('Formato de backup inválido.');
    }
};
