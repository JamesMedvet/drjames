window.CrmStore = (() => {
    const STORAGE_KEY = 'crm_vet_dr_james_db_v1';

    const SEED_CLIENTES = [
        {
                "id": "cli_001",
                "nome": ". Lourival Cliente",
                "telefone": "+5567982089414",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_002",
                "nome": "Marcos Marquinho Cliente",
                "telefone": "+5567992501509",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_003",
                "nome": "Roberto Cliente",
                "telefone": "+5567992417133",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_004",
                "nome": "Adriele Cliente",
                "telefone": "+55 67 99886-8672",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_005",
                "nome": "Jessica Souza - Ateliê 🧵 Cliente",
                "telefone": "+556799123329",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_006",
                "nome": "José Carlos Cliente",
                "telefone": "+5567999014554",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_007",
                "nome": "Margot Cliente Lola",
                "telefone": "018 99197-8020",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_008",
                "nome": "Charles. Vilela Cliente",
                "telefone": "+5567992720156",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_009",
                "nome": "Leia Cliente",
                "telefone": "+5567993059912",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_010",
                "nome": "Elza Vizinha Caiçara Cliente",
                "telefone": "+5567991249517",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_011",
                "nome": "Ednaldo Cliente",
                "telefone": "+5567996884310",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_012",
                "nome": "João Correa Cliente",
                "telefone": "+5567991568247",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_013",
                "nome": "Éllen Alonso Cliente",
                "telefone": "+5567993085144",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_014",
                "nome": "Lucas Gabriel Cliente",
                "telefone": "+5567991350830",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_015",
                "nome": "Fabio Cliente",
                "telefone": "+5567981844307",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_016",
                "nome": "Gladis Cliente",
                "telefone": "+5567992227591",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_017",
                "nome": "Beto Moraes Indião Cliente",
                "telefone": "+5567992313115",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_018",
                "nome": "Francisco Mota Cliente",
                "telefone": "+5567992580447",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_019",
                "nome": "Adriano Cliente",
                "telefone": "+5597991657884",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_020",
                "nome": "winer alves Cliente",
                "telefone": "+5567991736742",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_021",
                "nome": "Oscar Cliente",
                "telefone": "+5567992763800",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_022",
                "nome": "𝔖𝔞𝔟𝔯𝔦𝔫𝔞 Cliente",
                "telefone": "+5567993095244",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_023",
                "nome": "valter Cliente",
                "telefone": "+5567999586110",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_024",
                "nome": "Danylo Canil Cliente",
                "telefone": "+55 (67) 98445-6048",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_025",
                "nome": "Luciene Cliente Pet Castração",
                "telefone": "991966384",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_026",
                "nome": "José Cliente Pet",
                "telefone": "067998104379",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_027",
                "nome": "Sidney Félix Cliente",
                "telefone": "+556799177041",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_028",
                "nome": "Selma Pet Cliente",
                "telefone": "99162-5900",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_029",
                "nome": "Rafael Cliente Pelé",
                "telefone": "99975-0729",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_030",
                "nome": "Luzia Nina Cliente",
                "telefone": "99211-3587",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_031",
                "nome": "Cledivaldo Pet Cliente",
                "telefone": "99227-4347",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_032",
                "nome": "Pietra Kiara Cliente",
                "telefone": "99291-1882",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_033",
                "nome": "Cleonice Pet Cliente",
                "telefone": "99296-0204",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_034",
                "nome": "Rosimar Cliente",
                "telefone": "+556792000906",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_035",
                "nome": "Raimundo Pet Cliente",
                "telefone": "98130-1506 / 99238-5260",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_036",
                "nome": "Rafaela Cliente",
                "telefone": "+556791096814",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_037",
                "nome": "Henrique Cliente",
                "telefone": "+55 (67) 99604-5328",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_038",
                "nome": "Tieli Cliente",
                "telefone": "+55 (67) 99831-1182",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_039",
                "nome": "Marlene Cliente",
                "telefone": "+556792396242",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_040",
                "nome": "Raiane Cliente",
                "telefone": "+5567998302566",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_041",
                "nome": "Paulo Sérgio Tumor Cliente Pet",
                "telefone": "+556792510458",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_042",
                "nome": "Daiane Pet Cliente",
                "telefone": "981083891",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_043",
                "nome": "Márcia Cliente Tio James",
                "telefone": "+55 67 8152-1783",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_044",
                "nome": "Bruna Kiara Cliente",
                "telefone": "99819-4639",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_045",
                "nome": "Abadia Cliente Gata Miiase",
                "telefone": "+55 (67) 99219-1845",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_046",
                "nome": "Emerson Pet Cliente",
                "telefone": "99336-9744",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_047",
                "nome": "Thaís Cliente",
                "telefone": "+556791400395",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_048",
                "nome": "Laiana cliente Pet",
                "telefone": "+55 (67) 99186-2904",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_049",
                "nome": "Lídia Cliente",
                "telefone": "+556781825082",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_050",
                "nome": "Fabiana Pet Cliente",
                "telefone": "+55 (67) 99626-7869",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_051",
                "nome": "Enriqueta Pet Cliente",
                "telefone": "067991287562",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_052",
                "nome": "Aguimar Cliente Akita Gastroenterite",
                "telefone": "+556799625601",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_053",
                "nome": "Ricardo Siufi Cliente Chico",
                "telefone": "+55 67 9675-1250",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_054",
                "nome": "Tamires Cliente",
                "telefone": "+55 (67) 99211-1669",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_055",
                "nome": "Georgina Cliente Vet",
                "telefone": "+556792619686",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_056",
                "nome": "Emerson Cliente",
                "telefone": "+55 67 99350-3367 / +55 67 9350-3367",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_057",
                "nome": "Eliane Cliente",
                "telefone": "+55 67 98421-5481",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_058",
                "nome": "Linkon Cliente",
                "telefone": "+55 67 99186-8408",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_059",
                "nome": "Nice Cliente",
                "telefone": "+55 67 98190-7966",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_060",
                "nome": "Cristina Mel Cliente",
                "telefone": "99802-0601",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_061",
                "nome": "Paula Momsen Cliente",
                "telefone": "+55 67 99300-8590",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_062",
                "nome": "Cátia Cliente Pet Da Mata",
                "telefone": "+55 67 99685-6146",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_063",
                "nome": "Fernando Cliente",
                "telefone": "067 99263-1771",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_064",
                "nome": "Oscar Cliente",
                "telefone": "+55 67 99192-5280",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_065",
                "nome": "Arci Cliente",
                "telefone": "99113-2627",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_066",
                "nome": "Cosme Cliente",
                "telefone": "99964-8313",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_067",
                "nome": "Katia Cliente",
                "telefone": "99685-6146",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_068",
                "nome": "Domingos Cliente",
                "telefone": "99236-2383",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_069",
                "nome": "Laíse Cliente",
                "telefone": "99113-4871",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_070",
                "nome": "Olivia Cliente",
                "telefone": "99166-5197",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_071",
                "nome": "Vera Cliente",
                "telefone": "99253-0080",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_072",
                "nome": "Márcio Cliente",
                "telefone": "98130-7124",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_073",
                "nome": "Mitie Cliente",
                "telefone": "99271-2505",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_074",
                "nome": "João Cliente",
                "telefone": "99895-0283",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_075",
                "nome": "Ezilda Cliente",
                "telefone": "99228-1125",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_076",
                "nome": "Francisco Cliente",
                "telefone": "99108-3021",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_077",
                "nome": "Paulo Henrique Cliente",
                "telefone": "+55 67 98214-4794",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_078",
                "nome": "Félix Cliente",
                "telefone": "+55 12 99610-9575",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_079",
                "nome": "Luiz Cliente",
                "telefone": "+55 67 99221-6243",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_080",
                "nome": "Wanderléia Apolo Cliente",
                "telefone": "+55 (67) 98186-3920",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_081",
                "nome": "Sueli Cliente",
                "telefone": "+55 67 99217-3013",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_082",
                "nome": "Dayse Cliente",
                "telefone": "+55 67 99304-5532",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_083",
                "nome": "Astrogildo Cliente",
                "telefone": "+55 67 99154-2125",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_084",
                "nome": "Mayara Cliente",
                "telefone": "+55 67 98174-1595",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_085",
                "nome": "Alexandro Cliente",
                "telefone": "99267-8118",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_086",
                "nome": "Luiz Henrique Cliente",
                "telefone": "+55 67 98155-5454",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_087",
                "nome": "Elaine Cliente",
                "telefone": "+55 67 99282-6368",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_088",
                "nome": "Tereza Cliente",
                "telefone": "+55 67 99246-4175",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_089",
                "nome": "Fabi Cliente",
                "telefone": "+55 67 99817-0180",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_090",
                "nome": "Mariane Cliente",
                "telefone": "99105-9109",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_091",
                "nome": "Pílade Cliente",
                "telefone": "+55 67 99221-3688",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_092",
                "nome": "Eduardo Cliente",
                "telefone": "98117-5431",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_093",
                "nome": "Gustavo Cliente",
                "telefone": "+55 67 99636-0963",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_094",
                "nome": "Cliente",
                "telefone": "067-996-193385",
                "email": "",
                "cpf": "",
                "endereco": ""
        },
        {
                "id": "cli_095",
                "nome": "Cliente 1",
                "telefone": "+5567996895113",
                "email": "",
                "cpf": "",
                "endereco": ""
        }
];

    const DEFAULT_DB = {
        clientes: SEED_CLIENTES,
        pets: [{"id": "mxeq3fcx5i4v", "nome": "Sansão", "clienteId": "mxeq1sdp8ich", "especie": "Canino", "raca": "Rotweiller", "idade": "8", "sexo": "Macho", "peso": "40", "cor": "Preto e canela", "chip": ""}],
        atendimentos: [{"id": "mxeq78bio6bj", "petId": "mxeq3fcx5i4v", "data": "2026-12-08", "sintomas": "", "diagnostico": "", "exames": "", "medicamentosIds": ["mxeq6b29b4h0"], "valorConsulta": 0, "valorMedicamentos": 70, "formaPagamento": "Pix", "observacoes": ""}],
        medicamentos: [{"id": "mxd7diicd421", "nome": "Dipirona", "apresentacao": "1 caixa", "posologia": "Dê 01 comprimido a cada 12h por 7 dias", "valorPadrao": 20}, {"id": "mxeq6b29b4h0", "nome": "Vacina Antirrábica", "apresentacao": "1 Dose", "posologia": "Vacina", "valorPadrao": 70}, {"id": "mxeq9c9esilj", "nome": "Vacina V10", "apresentacao": "1 dose", "posologia": "", "valorPadrao": 90}, {"id": "mxeq9s0su5uo", "nome": "Vacina V8", "apresentacao": "1 dose", "posologia": "", "valorPadrao": 90}],
        lembretes: [],
        vacinas: [],
        agenda: [],
        geminiApiKey: "AQ.Ab8RN6JIZHZj4cV7EB8tDm1SdVLixUE-m_hPexB0IjW44UIOXQ"
    };

    let state = null;

    function cloneDefault() {
        return JSON.parse(JSON.stringify(DEFAULT_DB));
    }

    function persist() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    async function init() {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            state = cloneDefault();
            persist();
            return state;
        }
        try {
            const parsed = JSON.parse(raw);
            state = {
                clientes: Array.isArray(parsed.clientes) && parsed.clientes.length ? parsed.clientes : cloneDefault().clientes,
                pets: Array.isArray(parsed.pets) ? parsed.pets : [],
                atendimentos: Array.isArray(parsed.atendimentos) ? parsed.atendimentos : [],
                medicamentos: Array.isArray(parsed.medicamentos) ? parsed.medicamentos : cloneDefault().medicamentos,
                lembretes: Array.isArray(parsed.lembretes) ? parsed.lembretes : [],
                vacinas: Array.isArray(parsed.vacinas) ? parsed.vacinas : [],
                agenda: Array.isArray(parsed.agenda) ? parsed.agenda : [],
                geminiApiKey: typeof parsed.geminiApiKey === 'string' ? parsed.geminiApiKey : DEFAULT_DB.geminiApiKey
            };
        } catch (err) {
            state = cloneDefault();
        }
        persist();
        return state;
    }

    function getState() {
        if (!state) return cloneDefault();
        return state;
    }

    function upsertCliente({ id, nome, telefone, email = '', cpf = '', endereco = '' }) {
        const cleanNome = String(nome || '').trim();
        const cleanTel = String(telefone || '').trim();
        if (!cleanNome) return null;

        let existente = state.clientes.find(c =>
            (id && c.id === id) ||
            (c.nome.toLowerCase() === cleanNome.toLowerCase()) ||
            (cleanTel && String(c.telefone || '').replace(/\D/g, '') === cleanTel.replace(/\D/g, ''))
        );

        if (existente) {
            existente.nome = cleanNome;
            if (cleanTel) existente.telefone = cleanTel;
            if (email) existente.email = email;
            if (cpf) existente.cpf = cpf;
            if (endereco) existente.endereco = endereco;
            persist();
            return existente;
        }

        const novo = {
            id: id || window.CrmUtil.gerarId('cli'),
            nome: cleanNome,
            telefone: cleanTel,
            email,
            cpf,
            endereco
        };
        state.clientes.unshift(novo);
        persist();
        return novo;
    }

    function salvarAtendimento(payload) {
        const cliente = upsertCliente({
            nome: payload.tutor,
            telefone: payload.telefone,
            endereco: payload.endereco || ''
        });

        const registro = {
            id: payload.id || window.CrmUtil.gerarId('atd'),
            clienteId: cliente ? cliente.id : '',
            tutor: payload.tutor.trim(),
            telefone: payload.telefone.trim(),
            pet: payload.pet.trim(),
            especie: payload.especie,
            raca: (payload.raca || '').trim(),
            peso: payload.peso !== '' && payload.peso != null ? Number(payload.peso) : '',
            tipo: payload.tipo || 'Atendimento em domicílio',
            data: payload.data || window.CrmUtil.hojeIso(),
            hora: payload.hora || '',
            endereco: payload.endereco || (cliente ? cliente.endereco : ''),
            anamnese: (payload.anamnese || '').trim(),
            exameFisico: (payload.exameFisico || '').trim(),
            diagnostico: (payload.diagnostico || '').trim(),
            prescricao: (payload.prescricao || '').trim(),
            obsInternas: (payload.obsInternas || '').trim(),
            conduta: (payload.prescricao || payload.conduta || '').trim(),
            valor: Number(payload.valor) || 0,
            statusPagamento: payload.statusPagamento || 'Pendente',
            vacina: payload.vacina ? {
                nome: payload.vacina.nome,
                lote: payload.vacina.lote || '',
                validade: payload.vacina.validade || '',
                proximoReforco: payload.vacina.proximoReforco || ''
            } : null
        };

        const idx = state.atendimentos.findIndex(a => a.id === registro.id);
        if (idx >= 0) {
            state.atendimentos[idx] = registro;
        } else {
            state.atendimentos.unshift(registro);
        }

        if (payload.vacina && payload.vacina.nome) {
            state.vacinas.unshift({
                id: window.CrmUtil.gerarId('vac'),
                atendimentoId: registro.id,
                tutor: registro.tutor,
                telefone: registro.telefone,
                pet: registro.pet,
                especie: registro.especie,
                vacina: payload.vacina.nome,
                lote: payload.vacina.lote || '',
                validade: payload.vacina.validade || '',
                aplicadaEm: registro.data,
                proximoReforco: payload.vacina.proximoReforco || ''
            });
            if (payload.vacina.proximoReforco) {
                state.lembretes.push({
                    id: window.CrmUtil.gerarId('lem'),
                    tipo: 'Reforço de Vacina',
                    tutor: registro.tutor,
                    telefone: registro.telefone,
                    pet: registro.pet,
                    vacina: payload.vacina.nome,
                    dataReforco: payload.vacina.proximoReforco,
                    status: 'Pendente'
                });
            }
        }

        if (payload.hora || payload.tipo === 'Atendimento em domicílio') {
            const existingAgIdx = state.agenda.findIndex(ag => ag.atendimentoId === registro.id);
            const agItem = {
                id: existingAgIdx >= 0 ? state.agenda[existingAgIdx].id : window.CrmUtil.gerarId('ag'),
                atendimentoId: registro.id,
                data: registro.data,
                hora: registro.hora || '09:00',
                tutor: registro.tutor,
                telefone: registro.telefone,
                pet: registro.pet,
                endereco: registro.endereco || '',
                tipo: registro.tipo,
                statusAgenda: payload.statusAgenda || 'Agendado'
            };
            if (existingAgIdx >= 0) state.agenda[existingAgIdx] = agItem;
            else state.agenda.unshift(agItem);
        }

        persist();
        return registro;
    }

    function excluirAtendimento(id) {
        state.atendimentos = state.atendimentos.filter(a => a.id !== id);
        state.vacinas = state.vacinas.filter(v => v.atendimentoId !== id);
        state.agenda = state.agenda.filter(ag => ag.atendimentoId !== id);
        persist();
    }

    function atualizarStatusPagamento(id, novoStatus) {
        const item = state.atendimentos.find(a => a.id === id);
        if (item) {
            item.statusPagamento = novoStatus;
            persist();
        }
    }

    function restaurarBackup(jsonObj) {
        if (!jsonObj || typeof jsonObj !== 'object') {
            throw new Error('Arquivo JSON inválido.');
        }
        state = {
            clientes: Array.isArray(jsonObj.clientes) ? jsonObj.clientes : [],
            pets: Array.isArray(jsonObj.pets) ? jsonObj.pets : [],
            atendimentos: Array.isArray(jsonObj.atendimentos) ? jsonObj.atendimentos : [],
            medicamentos: Array.isArray(jsonObj.medicamentos) ? jsonObj.medicamentos : cloneDefault().medicamentos,
            lembretes: Array.isArray(jsonObj.lembretes) ? jsonObj.lembretes : [],
            vacinas: Array.isArray(jsonObj.vacinas) ? jsonObj.vacinas : [],
            agenda: Array.isArray(jsonObj.agenda) ? jsonObj.agenda : [],
            geminiApiKey: typeof jsonObj.geminiApiKey === 'string' ? jsonObj.geminiApiKey : DEFAULT_DB.geminiApiKey
        };
        persist();
        return state;
    }

    function exportarBackupJson() {
        return JSON.stringify(getState(), null, 2);
    }

    function exportarAtendimentosCsv() {
        const headers = [
            'ID', 'Data', 'Hora', 'Tutor', 'Telefone', 'Endereco', 'Paciente',
            'Especie', 'Raca', 'Peso_kg', 'Tipo', 'Anamnese', 'Exame_Fisico',
            'Diagnostico', 'Prescricao', 'Vacina', 'Proximo_Reforco', 'Valor', 'Status_Pagamento'
        ];
        const rows = (state.atendimentos || []).map(a => [
            a.id, a.data, a.hora || '', a.tutor, a.telefone, a.endereco || '',
            a.pet, a.especie, a.raca || '', a.peso ?? '', a.tipo || '',
            a.anamnese || '', a.exameFisico || '', a.diagnostico || '',
            a.prescricao || a.conduta || '',
            a.vacina ? a.vacina.nome : '',
            a.vacina ? a.vacina.proximoReforco : '',
            a.valor ?? 0, a.statusPagamento || ''
        ]);
        const escapeCell = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
        return [headers.map(escapeCell).join(';'), ...rows.map(r => r.map(escapeCell).join(';'))].join('\n');
    }

    return {
        init,
        getState,
        upsertCliente,
        salvarAtendimento,
        excluirAtendimento,
        atualizarStatusPagamento,
        restaurarBackup,
        exportarBackupJson,
        exportarAtendimentosCsv
    };
})();
