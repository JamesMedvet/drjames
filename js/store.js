window.CrmStore = (() => {
    const LEGACY_LOCALSTORAGE_KEY = 'crm_vet_dr_james_db_v1';
    const STORAGE_KEY = 'crm_vet_dr_james_db_v2';
    const IDB_NAME = 'crm_vet_dr_james_idb';
    const IDB_STORE = 'kv';
    const IDB_KEY = 'db_v2';

    const DEFAULT_MEDICAMENTOS = [
        { id: 'med_amox_clav', nome: 'Amoxicilina + Clavulanato', concentracao: '250 mg', apresentacao: 'Comprimido', posologia: '12,5 a 25 mg/kg VO a cada 12h', doseRefMgKg: 12.5, valorPadrao: 0 },
        { id: 'med_melox_05', nome: 'Meloxicam', concentracao: '0,5 mg', apresentacao: 'Comprimido', posologia: '0,1 mg/kg VO a cada 24h', doseRefMgKg: 0.1, valorPadrao: 0 },
        { id: 'med_dipirona', nome: 'Dipirona Sódica', concentracao: '500 mg/mL', apresentacao: 'Solução injetável/oral', posologia: '25 mg/kg a cada 8-12h', doseRefMgKg: 25, valorPadrao: 20 },
        { id: 'med_omeprazol', nome: 'Omeprazol', concentracao: '20 mg', apresentacao: 'Cápsula', posologia: '0,5 a 1 mg/kg VO a cada 24h', doseRefMgKg: 1, valorPadrao: 0 },
        { id: 'med_cefalexina', nome: 'Cefalexina', concentracao: '500 mg', apresentacao: 'Comprimido', posologia: '20 a 30 mg/kg VO a cada 12h', doseRefMgKg: 22, valorPadrao: 0 },
        { id: 'med_vac_raiva', nome: 'Vacina Antirrábica', concentracao: '1 dose', apresentacao: 'Dose injetável', posologia: 'Dose única anual SC', doseRefMgKg: 0, valorPadrao: 70 },
        { id: 'med_vac_v10', nome: 'Vacina V10', concentracao: '1 dose', apresentacao: 'Dose injetável', posologia: 'SC conforme protocolo', doseRefMgKg: 0, valorPadrao: 90 },
        { id: 'med_vac_v8', nome: 'Vacina V8', concentracao: '1 dose', apresentacao: 'Dose injetável', posologia: 'SC conforme protocolo', doseRefMgKg: 0, valorPadrao: 90 }
    ];

    function createEmptyDb() {
        return {
            clientes: [],
            pets: [],
            atendimentos: [],
            medicamentos: JSON.parse(JSON.stringify(DEFAULT_MEDICAMENTOS)),
            lembretes: [],
            vacinas: [],
            agenda: [],
            meta: {
                schemaVersion: 2,
                ultimoBackupEm: null
            }
        };
    }

    let state = null;
    let idbHandle = null;
    let storageMode = 'memory';

    function openIdb() {
        return new Promise((resolve) => {
            if (typeof indexedDB === 'undefined') {
                resolve(null);
                return;
            }
            try {
                const req = indexedDB.open(IDB_NAME, 1);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains(IDB_STORE)) {
                        db.createObjectStore(IDB_STORE);
                    }
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => resolve(null);
            } catch (err) {
                resolve(null);
            }
        });
    }

    function idbGet(db, key) {
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(IDB_STORE, 'readonly');
                const store = tx.objectStore(IDB_STORE);
                const req = store.get(key);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
            } catch (err) {
                resolve(null);
            }
        });
    }

    function idbSet(db, key, value) {
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(IDB_STORE, 'readwrite');
                const store = tx.objectStore(IDB_STORE);
                const req = store.put(value, key);
                req.onsuccess = () => resolve(true);
                req.onerror = () => resolve(false);
            } catch (err) {
                resolve(false);
            }
        });
    }

    function normalizarListaVacinas(item) {
        if (Array.isArray(item.vacinas)) {
            return item.vacinas
                .filter((v) => v && String(v.nome || '').trim())
                .map((v) => ({
                    nome: String(v.nome).trim(),
                    lote: String(v.lote || '').trim(),
                    validade: String(v.validade || '').trim(),
                    proximoReforco: String(v.proximoReforco || '').trim()
                }));
        }
        if (item.vacina && String(item.vacina.nome || '').trim()) {
            return [{
                nome: String(item.vacina.nome).trim(),
                lote: String(item.vacina.lote || '').trim(),
                validade: String(item.vacina.validade || '').trim(),
                proximoReforco: String(item.vacina.proximoReforco || '').trim()
            }];
        }
        return [];
    }

    function normalizarBancoImportado(raw) {
        if (!raw || typeof raw !== 'object') {
            throw new Error('Arquivo JSON inválido.');
        }

        const base = createEmptyDb();
        const clientes = Array.isArray(raw.clientes)
            ? raw.clientes.map((c) => ({
                id: String(c.id || window.CrmUtil.gerarId('cli')),
                nome: String(c.nome || '').trim(),
                telefone: String(c.telefone || '').trim(),
                telefoneSecundario: String(c.telefoneSecundario || '').trim(),
                email: String(c.email || '').trim(),
                cpf: String(c.cpf || '').trim(),
                endereco: String(c.endereco || '').trim(),
                bairro: String(c.bairro || '').trim(),
                cidadeUf: String(c.cidadeUf || '').trim(),
                cep: String(c.cep || '').trim(),
                notas: String(c.notas || '').trim()
            })).filter((c) => c.nome)
            : [];

        const clientesById = new Map(clientes.map((c) => [c.id, c]));

        const pets = Array.isArray(raw.pets)
            ? raw.pets.map((p) => ({
                id: String(p.id || window.CrmUtil.gerarId('pet')),
                clienteId: String(p.clienteId || '').trim(),
                nome: String(p.nome || '').trim(),
                especie: String(p.especie || '').trim(),
                raca: String(p.raca || '').trim(),
                sexo: String(p.sexo || '').trim(),
                pelagem: String(p.pelagem || p.cor || '').trim(),
                idade: String(p.idade || '').trim(),
                peso: p.peso !== '' && p.peso != null ? Number(p.peso) : '',
                chip: String(p.chip || '').trim()
            })).filter((p) => p.nome)
            : [];

        const petsById = new Map(pets.map((p) => [p.id, p]));

        const medicamentos = Array.isArray(raw.medicamentos) && raw.medicamentos.length
            ? raw.medicamentos.map((m) => ({
                id: String(m.id || window.CrmUtil.gerarId('med')),
                nome: String(m.nome || '').trim(),
                concentracao: String(m.concentracao || '').trim(),
                apresentacao: String(m.apresentacao || '').trim(),
                posologia: String(m.posologia || '').trim(),
                doseRefMgKg: m.doseRefMgKg != null && m.doseRefMgKg !== '' ? Number(m.doseRefMgKg) : 0,
                valorPadrao: Number(m.valorPadrao) || 0
            })).filter((m) => m.nome)
            : base.medicamentos;

        const atendimentos = Array.isArray(raw.atendimentos)
            ? raw.atendimentos.map((a) => {
                // Migração transparente de registros no formato antigo (petId/valorConsulta/valorMedicamentos)
                const linkedPet = a.petId ? petsById.get(a.petId) : null;
                const linkedCli = a.clienteId
                    ? clientesById.get(a.clienteId)
                    : (linkedPet && linkedPet.clienteId ? clientesById.get(linkedPet.clienteId) : null);

                const isLegacy = a.valor === undefined && (a.valorConsulta !== undefined || a.valorMedicamentos !== undefined);
                const valorCalc = isLegacy
                    ? (Number(a.valorConsulta) || 0) + (Number(a.valorMedicamentos) || 0)
                    : (Number(a.valor) || 0);

                const statusPag = a.statusPagamento
                    ? String(a.statusPagamento)
                    : (a.formaPagamento ? 'Pago' : 'Pendente');

                const vacinasArr = normalizarListaVacinas(a);

                return {
                    id: String(a.id || window.CrmUtil.gerarId('atd')),
                    clienteId: linkedCli ? linkedCli.id : String(a.clienteId || ''),
                    petId: linkedPet ? linkedPet.id : String(a.petId || ''),
                    tutor: String(a.tutor || (linkedCli ? linkedCli.nome : 'Tutor não vinculado')).trim(),
                    telefone: String(a.telefone || (linkedCli ? linkedCli.telefone : '')).trim(),
                    endereco: String(a.endereco || (linkedCli ? linkedCli.endereco : '')).trim(),
                    bairro: String(a.bairro || (linkedCli ? linkedCli.bairro : '')).trim(),
                    cidadeUf: String(a.cidadeUf || (linkedCli ? linkedCli.cidadeUf : window.CrmUtil.VET_PERFIL.cidadePadrao)).trim(),
                    cep: String(a.cep || (linkedCli ? linkedCli.cep : '')).trim(),
                    localDiferente: String(a.localDiferente || '').trim(),
                    pet: String(a.pet || (linkedPet ? linkedPet.nome : 'Paciente')).trim(),
                    especie: String(a.especie || (linkedPet ? linkedPet.especie : '')).trim(),
                    sexo: String(a.sexo || (linkedPet ? linkedPet.sexo : '')).trim(),
                    raca: String(a.raca || (linkedPet ? linkedPet.raca : '')).trim(),
                    pelagem: String(a.pelagem || (linkedPet ? linkedPet.pelagem : '')).trim(),
                    idade: String(a.idade || (linkedPet ? linkedPet.idade : '')).trim(),
                    peso: a.peso !== '' && a.peso != null
                        ? Number(a.peso)
                        : (linkedPet && linkedPet.peso !== '' ? Number(linkedPet.peso) : ''),
                    tipo: String(a.tipo || 'Atendimento em domicílio').trim(),
                    data: String(a.data || window.CrmUtil.hojeIso()).slice(0, 10),
                    hora: String(a.hora || '').trim(),
                    anamnese: String(a.anamnese || a.sintomas || '').trim(),
                    exameFisico: String(a.exameFisico || a.exames || '').trim(),
                    diagnostico: String(a.diagnostico || '').trim(),
                    validadeRetorno: String(a.validadeRetorno || '').trim(),
                    prescricao: String(a.prescricao || a.conduta || '').trim(),
                    obsInternas: String(a.obsInternas || a.observacoes || '').trim(),
                    conduta: String(a.prescricao || a.conduta || '').trim(),
                    valor: valorCalc,
                    statusPagamento: statusPag,
                    formaPagamento: String(a.formaPagamento || '').trim(),
                    vacinas: vacinasArr,
                    vacina: vacinasArr[0] || null
                };
            })
            : [];

        const vacinas = Array.isArray(raw.vacinas) ? raw.vacinas : [];
        const lembretes = Array.isArray(raw.lembretes) ? raw.lembretes : [];
        const agenda = Array.isArray(raw.agenda) ? raw.agenda : [];

        return {
            clientes,
            pets,
            atendimentos,
            medicamentos,
            lembretes,
            vacinas,
            agenda,
            meta: {
                schemaVersion: 2,
                ultimoBackupEm: raw.meta && raw.meta.ultimoBackupEm ? raw.meta.ultimoBackupEm : null
            }
        };
    }

    function persist() {
        if (!state) return;
        const snapshot = state;
        if (idbHandle) {
            idbSet(idbHandle, IDB_KEY, snapshot);
        }
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
        } catch (err) {
            // Quota de localStorage atingida — IndexedDB mantém a cópia principal
        }
    }

    async function init() {
        idbHandle = await openIdb();

        // 1. Tenta IndexedDB v2
        if (idbHandle) {
            const fromIdb = await idbGet(idbHandle, IDB_KEY);
            if (fromIdb) {
                state = normalizarBancoImportado(fromIdb);
                storageMode = 'indexeddb';
                persist();
                return state;
            }
        }

        // 2. Tenta localStorage v2
        const rawV2 = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
        if (rawV2) {
            try {
                state = normalizarBancoImportado(JSON.parse(rawV2));
                storageMode = idbHandle ? 'indexeddb' : 'localstorage';
                persist();
                return state;
            } catch (err) {
                // segue para migração v1 ou banco vazio
            }
        }

        // 3. Migração transparente de localStorage v1 (remove geminiApiKey!)
        const rawV1 = typeof localStorage !== 'undefined' ? localStorage.getItem(LEGACY_LOCALSTORAGE_KEY) : null;
        if (rawV1) {
            try {
                state = normalizarBancoImportado(JSON.parse(rawV1));
                storageMode = idbHandle ? 'indexeddb' : 'localstorage';
                persist();
                // Limpa cópia v1 legada que continha geminiApiKey
                localStorage.removeItem(LEGACY_LOCALSTORAGE_KEY);
                return state;
            } catch (err) {
                // fallback para vazio
            }
        }

        state = createEmptyDb();
        storageMode = idbHandle ? 'indexeddb' : 'localstorage';
        persist();
        return state;
    }

    function getState() {
        if (!state) return createEmptyDb();
        return state;
    }

    function getStorageMode() {
        return storageMode;
    }

    function upsertCliente({
        id, nome, telefone, telefoneSecundario = '', email = '', cpf = '',
        endereco = '', bairro = '', cidadeUf = '', cep = '', notas = ''
    }) {
        const cleanNome = String(nome || '').trim();
        if (!cleanNome) return null;

        const sep = window.CrmUtil.separarTelefones(telefone);
        const cleanTel = sep.principal;
        const cleanSec = String(telefoneSecundario || sep.secundario || '').trim();
        const normNome = window.CrmUtil.normalizarTextoBusca(cleanNome);
        const normPhone = window.CrmUtil.normalizarTelefoneWhatsapp(cleanTel);

        let existente = state.clientes.find((c) => id && c.id === id);
        if (!existente && normPhone) {
            existente = state.clientes.find((c) => {
                const cPhone = window.CrmUtil.normalizarTelefoneWhatsapp(c.telefone);
                return cPhone && cPhone === normPhone;
            });
        }
        if (!existente && normNome && normNome !== 'cliente') {
            existente = state.clientes.find((c) => window.CrmUtil.normalizarTextoBusca(c.nome) === normNome);
        }

        if (existente) {
            existente.nome = cleanNome;
            if (cleanTel) existente.telefone = cleanTel;
            if (cleanSec) existente.telefoneSecundario = cleanSec;
            if (email) existente.email = email;
            if (cpf) existente.cpf = cpf;
            if (endereco) existente.endereco = endereco;
            if (bairro) existente.bairro = bairro;
            if (cidadeUf) existente.cidadeUf = cidadeUf;
            if (cep) existente.cep = cep;
            if (notas) existente.notas = notas;
            persist();
            return existente;
        }

        const novo = {
            id: id || window.CrmUtil.gerarId('cli'),
            nome: cleanNome,
            telefone: cleanTel,
            telefoneSecundario: cleanSec,
            email: String(email || '').trim(),
            cpf: String(cpf || '').trim(),
            endereco: String(endereco || '').trim(),
            bairro: String(bairro || '').trim(),
            cidadeUf: String(cidadeUf || '').trim(),
            cep: String(cep || '').trim(),
            notas: String(notas || '').trim()
        };
        state.clientes.unshift(novo);
        persist();
        return novo;
    }

    function atualizarCliente(id, dados) {
        const cli = state.clientes.find((c) => c.id === id);
        if (!cli) return null;
        if (dados.nome !== undefined) cli.nome = String(dados.nome).trim();
        if (dados.telefone !== undefined) cli.telefone = String(dados.telefone).trim();
        if (dados.telefoneSecundario !== undefined) cli.telefoneSecundario = String(dados.telefoneSecundario).trim();
        if (dados.email !== undefined) cli.email = String(dados.email).trim();
        if (dados.cpf !== undefined) cli.cpf = String(dados.cpf).trim();
        if (dados.endereco !== undefined) cli.endereco = String(dados.endereco).trim();
        if (dados.bairro !== undefined) cli.bairro = String(dados.bairro).trim();
        if (dados.cidadeUf !== undefined) cli.cidadeUf = String(dados.cidadeUf).trim();
        if (dados.cep !== undefined) cli.cep = String(dados.cep).trim();
        if (dados.notas !== undefined) cli.notas = String(dados.notas).trim();
        persist();
        return cli;
    }

    function excluirCliente(id) {
        state.clientes = state.clientes.filter((c) => c.id !== id);
        persist();
    }

    function upsertPet({ id, clienteId, nome, especie, raca = '', sexo = '', pelagem = '', idade = '', peso = '', chip = '' }) {
        const cleanNome = String(nome || '').trim();
        if (!cleanNome) return null;
        const normNome = window.CrmUtil.normalizarTextoBusca(cleanNome);

        let existente = state.pets.find((p) => id && p.id === id);
        if (!existente && clienteId) {
            existente = state.pets.find((p) =>
                p.clienteId === clienteId && window.CrmUtil.normalizarTextoBusca(p.nome) === normNome
            );
        }

        if (existente) {
            existente.nome = cleanNome;
            if (clienteId) existente.clienteId = clienteId;
            if (especie) existente.especie = especie;
            if (raca) existente.raca = raca;
            if (sexo) existente.sexo = sexo;
            if (pelagem) existente.pelagem = pelagem;
            if (idade) existente.idade = idade;
            if (peso !== '' && peso != null) existente.peso = Number(peso);
            if (chip) existente.chip = chip;
            persist();
            return existente;
        }

        const novo = {
            id: id || window.CrmUtil.gerarId('pet'),
            clienteId: clienteId || '',
            nome: cleanNome,
            especie: String(especie || '').trim(),
            raca: String(raca || '').trim(),
            sexo: String(sexo || '').trim(),
            pelagem: String(pelagem || '').trim(),
            idade: String(idade || '').trim(),
            peso: peso !== '' && peso != null ? Number(peso) : '',
            chip: String(chip || '').trim()
        };
        state.pets.unshift(novo);
        persist();
        return novo;
    }

    function getPetsPorCliente(clienteId) {
        if (!clienteId) return [];
        return (state.pets || []).filter((p) => p.clienteId === clienteId);
    }

    function salvarAtendimento(payload) {
        const cliente = upsertCliente({
            id: payload.clienteId || undefined,
            nome: payload.tutor,
            telefone: payload.telefone,
            endereco: payload.endereco || '',
            bairro: payload.bairro || '',
            cidadeUf: payload.cidadeUf || '',
            cep: payload.cep || ''
        });

        const pet = upsertPet({
            id: payload.petId || undefined,
            clienteId: cliente ? cliente.id : '',
            nome: payload.pet,
            especie: payload.especie,
            raca: (payload.raca || '').trim(),
            sexo: (payload.sexo || '').trim(),
            pelagem: (payload.pelagem || '').trim(),
            idade: (payload.idade || '').trim(),
            peso: payload.peso
        });

        const vacinasArr = normalizarListaVacinas(payload);

        const registro = {
            id: payload.id || window.CrmUtil.gerarId('atd'),
            clienteId: cliente ? cliente.id : '',
            petId: pet ? pet.id : '',
            tutor: String(payload.tutor || '').trim(),
            telefone: String(payload.telefone || '').trim(),
            endereco: String(payload.endereco || (cliente ? cliente.endereco : '') || '').trim(),
            bairro: String(payload.bairro || (cliente ? cliente.bairro : '') || '').trim(),
            cidadeUf: String(payload.cidadeUf || (cliente ? cliente.cidadeUf : window.CrmUtil.VET_PERFIL.cidadePadrao) || '').trim(),
            cep: String(payload.cep || (cliente ? cliente.cep : '') || '').trim(),
            localDiferente: String(payload.localDiferente || '').trim(),
            pet: String(payload.pet || '').trim(),
            especie: String(payload.especie || '').trim(),
            sexo: String(payload.sexo || '').trim(),
            raca: String(payload.raca || '').trim(),
            pelagem: String(payload.pelagem || '').trim(),
            idade: String(payload.idade || '').trim(),
            peso: payload.peso !== '' && payload.peso != null ? Number(payload.peso) : '',
            tipo: String(payload.tipo || 'Atendimento em domicílio').trim(),
            data: String(payload.data || window.CrmUtil.hojeIso()).slice(0, 10),
            hora: String(payload.hora || '').trim(),
            anamnese: String(payload.anamnese || '').trim(),
            exameFisico: String(payload.exameFisico || '').trim(),
            diagnostico: String(payload.diagnostico || '').trim(),
            validadeRetorno: String(payload.validadeRetorno || '').trim(),
            prescricao: String(payload.prescricao || '').trim(),
            obsInternas: String(payload.obsInternas || '').trim(),
            conduta: String(payload.prescricao || payload.conduta || '').trim(),
            valor: Number(payload.valor) || 0,
            statusPagamento: payload.statusPagamento || 'Pendente',
            formaPagamento: String(payload.formaPagamento || '').trim(),
            vacinas: vacinasArr,
            vacina: vacinasArr[0] || null
        };

        const idx = state.atendimentos.findIndex((a) => a.id === registro.id);
        if (idx >= 0) {
            state.atendimentos[idx] = registro;
        } else {
            state.atendimentos.unshift(registro);
        }

        // Substitui vacinas e lembretes desse atendimento (evita duplicatas na edição!)
        const oldLemStatus = new Map();
        state.lembretes
            .filter((l) => l.atendimentoId === registro.id)
            .forEach((l) => oldLemStatus.set(`${l.vacina}|${l.dataReforco}`, l.status));

        state.vacinas = state.vacinas.filter((v) => v.atendimentoId !== registro.id);
        state.lembretes = state.lembretes.filter((l) => l.atendimentoId !== registro.id);

        for (const vac of vacinasArr) {
            state.vacinas.unshift({
                id: window.CrmUtil.gerarId('vac'),
                atendimentoId: registro.id,
                clienteId: registro.clienteId,
                petId: registro.petId,
                tutor: registro.tutor,
                telefone: registro.telefone,
                pet: registro.pet,
                especie: registro.especie,
                vacina: vac.nome,
                lote: vac.lote || '',
                validade: vac.validade || '',
                aplicadaEm: registro.data,
                proximoReforco: vac.proximoReforco || ''
            });
            if (vac.proximoReforco) {
                const statusPrev = oldLemStatus.get(`${vac.nome}|${vac.proximoReforco}`) || 'Pendente';
                state.lembretes.push({
                    id: window.CrmUtil.gerarId('lem'),
                    atendimentoId: registro.id,
                    tipo: 'Reforço de Vacina',
                    tutor: registro.tutor,
                    telefone: registro.telefone,
                    pet: registro.pet,
                    vacina: vac.nome,
                    dataReforco: vac.proximoReforco,
                    status: statusPrev
                });
            }
        }

        // Agenda domiciliar (atualiza mantendo o status anterior se existir)
        const existingAgIdx = state.agenda.findIndex((ag) => ag.atendimentoId === registro.id);
        if (registro.hora || registro.tipo === 'Atendimento em domicílio') {
            const statusPrev = existingAgIdx >= 0 ? state.agenda[existingAgIdx].statusAgenda : 'Agendado';
            const agItem = {
                id: existingAgIdx >= 0 ? state.agenda[existingAgIdx].id : window.CrmUtil.gerarId('ag'),
                atendimentoId: registro.id,
                data: registro.data,
                hora: registro.hora || '09:00',
                tutor: registro.tutor,
                telefone: registro.telefone,
                pet: registro.pet,
                endereco: [registro.endereco, registro.bairro].filter(Boolean).join(' - '),
                tipo: registro.tipo,
                statusAgenda: payload.statusAgenda || statusPrev || 'Agendado'
            };
            if (existingAgIdx >= 0) state.agenda[existingAgIdx] = agItem;
            else state.agenda.unshift(agItem);
        } else if (existingAgIdx >= 0) {
            state.agenda.splice(existingAgIdx, 1);
        }

        persist();
        return registro;
    }

    function excluirAtendimento(id) {
        state.atendimentos = state.atendimentos.filter((a) => a.id !== id);
        state.vacinas = state.vacinas.filter((v) => v.atendimentoId !== id);
        state.lembretes = state.lembretes.filter((l) => l.atendimentoId !== id);
        state.agenda = state.agenda.filter((ag) => ag.atendimentoId !== id);
        persist();
    }

    function atualizarStatusPagamento(id, novoStatus) {
        const item = state.atendimentos.find((a) => a.id === id);
        if (item) {
            item.statusPagamento = novoStatus;
            persist();
        }
    }

    function atualizarStatusAgenda(id, novoStatus) {
        const item = state.agenda.find((a) => a.id === id);
        if (item) {
            item.statusAgenda = novoStatus;
            persist();
        }
    }

    function atualizarStatusLembrete(atendimentoId, vacinaNome, novoStatus) {
        const item = state.lembretes.find((l) => l.atendimentoId === atendimentoId && l.vacina === vacinaNome);
        if (item) {
            item.status = novoStatus;
            persist();
        }
    }

    function salvarMedicamento(payload) {
        const nome = String(payload.nome || '').trim();
        if (!nome) throw new Error('Informe o nome do medicamento.');
        const registro = {
            id: payload.id || window.CrmUtil.gerarId('med'),
            nome,
            concentracao: String(payload.concentracao || '').trim(),
            apresentacao: String(payload.apresentacao || '').trim(),
            posologia: String(payload.posologia || '').trim(),
            doseRefMgKg: payload.doseRefMgKg !== '' && payload.doseRefMgKg != null ? Number(payload.doseRefMgKg) : 0,
            valorPadrao: Number(payload.valorPadrao) || 0
        };
        const idx = state.medicamentos.findIndex((m) => m.id === registro.id);
        if (idx >= 0) state.medicamentos[idx] = registro;
        else state.medicamentos.push(registro);
        persist();
        return registro;
    }

    function excluirMedicamento(id) {
        state.medicamentos = state.medicamentos.filter((m) => m.id !== id);
        persist();
    }

    function higienizarBaseClientes() {
        let nomesLimpos = 0;
        let telefonesSeparados = 0;
        let duplicadosMesclados = 0;

        const mapa = new Map();
        const novos = [];

        for (const c of state.clientes) {
            let nome = String(c.nome || '').trim();
            const nomeOriginal = nome;
            nome = nome.replace(/\s+\bcliente\b\s*$/i, '').replace(/^\.\s*/, '').replace(/\s+/g, ' ').trim();
            if (!nome) nome = nomeOriginal;
            if (nome !== nomeOriginal) nomesLimpos += 1;

            const sep = window.CrmUtil.separarTelefones(c.telefone);
            let tel = sep.principal;
            let telSec = String(c.telefoneSecundario || '').trim();
            if (sep.secundario) {
                telSec = telSec ? `${telSec} / ${sep.secundario}` : sep.secundario;
                telefonesSeparados += 1;
            }

            const keyPhone = window.CrmUtil.normalizarTelefoneWhatsapp(tel);
            const keyName = window.CrmUtil.normalizarTextoBusca(nome);
            const dedupeKey = keyPhone ? `p:${keyPhone}` : `n:${keyName}`;

            if (dedupeKey !== 'n:' && dedupeKey !== 'n:cliente' && mapa.has(dedupeKey)) {
                const alvo = mapa.get(dedupeKey);
                if (!alvo.endereco && c.endereco) alvo.endereco = c.endereco;
                if (!alvo.bairro && c.bairro) alvo.bairro = c.bairro;
                if (!alvo.email && c.email) alvo.email = c.email;
                if (!alvo.cpf && c.cpf) alvo.cpf = c.cpf;
                if (telSec && !alvo.telefoneSecundario) alvo.telefoneSecundario = telSec;
                duplicadosMesclados += 1;
            } else {
                const atualizado = { ...c, nome, telefone: tel, telefoneSecundario: telSec };
                mapa.set(dedupeKey, atualizado);
                novos.push(atualizado);
            }
        }

        state.clientes = novos;
        persist();
        return { nomesLimpos, telefonesSeparados, duplicadosMesclados };
    }

    function restaurarBackup(jsonObj) {
        state = normalizarBancoImportado(jsonObj);
        persist();
        return state;
    }

    function exportarBackupJson() {
        const atual = getState();
        atual.meta = atual.meta || {};
        atual.meta.ultimoBackupEm = new Date().toISOString();
        persist();
        return JSON.stringify(atual, null, 2);
    }

    function exportarAtendimentosCsv() {
        const headers = [
            'ID', 'Data', 'Hora', 'Tutor', 'Telefone', 'Endereco', 'Bairro', 'Cidade_UF', 'CEP',
            'Local_Diferente', 'Paciente', 'Especie', 'Sexo', 'Raca', 'Pelagem', 'Idade', 'Peso_kg',
            'Tipo', 'Anamnese', 'Exame_Fisico', 'Diagnostico', 'Validade_Retorno', 'Prescricao',
            'Vacinas', 'Proximos_Reforcos', 'Valor', 'Status_Pagamento'
        ];
        const rows = (state.atendimentos || []).map((a) => {
            const vacs = normalizarListaVacinas(a);
            return [
                a.id, a.data, a.hora || '', a.tutor, a.telefone, a.endereco || '',
                a.bairro || '', a.cidadeUf || '', a.cep || '', a.localDiferente || '',
                a.pet, a.especie, a.sexo || '', a.raca || '', a.pelagem || '', a.idade || '',
                a.peso ?? '', a.tipo || '', a.anamnese || '', a.exameFisico || '',
                a.diagnostico || '', a.validadeRetorno || '', a.prescricao || a.conduta || '',
                vacs.map((v) => v.nome).join(' | '),
                vacs.map((v) => v.proximoReforco).filter(Boolean).join(' | '),
                a.valor ?? 0, a.statusPagamento || ''
            ];
        });
        const esc = (v) => window.CrmUtil.escaparCelulaCsv(v);
        return [headers.map(esc).join(';'), ...rows.map((r) => r.map(esc).join(';'))].join('\n');
    }

    return {
        init,
        getState,
        getStorageMode,
        upsertCliente,
        atualizarCliente,
        excluirCliente,
        upsertPet,
        getPetsPorCliente,
        salvarAtendimento,
        excluirAtendimento,
        atualizarStatusPagamento,
        atualizarStatusAgenda,
        atualizarStatusLembrete,
        salvarMedicamento,
        excluirMedicamento,
        higienizarBaseClientes,
        restaurarBackup,
        exportarBackupJson,
        exportarAtendimentosCsv,
        normalizarBancoImportado,
        normalizarListaVacinas
    };
})();
