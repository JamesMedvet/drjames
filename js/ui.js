window.CrmUi = (() => {
    let formDirty = false;
    let vacinaRowCounter = 0;

    function exibirAlertaValidacao(erros) {
        const box = document.getElementById('alerta-validacao-receita');
        if (!box) return;
        if (!erros || erros.length === 0) {
            box.classList.add('hidden');
            box.textContent = '';
            return;
        }
        box.classList.remove('hidden');
        box.textContent = `Para gerar a receita, preencha os campos obrigatórios: ${erros.join(', ')}.`;
    }

    function validarReceita() {
        const tutor = document.getElementById('nome-tutor')?.value.trim();
        const pet = document.getElementById('nome-pet')?.value.trim();
        const especie = document.getElementById('especie-pet')?.value.trim();
        const peso = document.getElementById('peso-pet')?.value.trim();
        const prescricao = document.getElementById('prescricao-medica')?.value.trim();

        const faltando = [];
        if (!tutor) faltando.push('Nome do Tutor');
        if (!pet) faltando.push('Nome do Animal');
        if (!especie) faltando.push('Espécie');
        if (!peso || Number(peso) <= 0) faltando.push('Peso (kg)');
        if (!prescricao) faltando.push('Prescrição Médica');

        exibirAlertaValidacao(faltando);
        return faltando.length === 0;
    }

    function criarLinhaVacina(vac = {}) {
        const u = window.CrmUtil;
        vacinaRowCounter += 1;
        const idx = vacinaRowCounter;
        const div = document.createElement('div');
        div.className = 'vaccine-row';
        div.dataset.vacRow = String(idx);
        div.innerHTML = `
            <div class="vaccine-row-head">
                <span>Vacina #${idx}</span>
                <button type="button" class="btn-mini danger" data-rm-vac>Remover</button>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Vacina Aplicada</label>
                    <input type="text" class="vac-nome" value="${u.escapeHtml(vac.nome || '')}" placeholder="Ex: V10, Antirrábica, V8">
                </div>
                <div class="form-group">
                    <label>Lote / Fabricante</label>
                    <input type="text" class="vac-lote" value="${u.escapeHtml(vac.lote || '')}" placeholder="Ex: LT-2026-09">
                </div>
            </div>
            <div class="form-row">
                <div class="form-group" style="margin-bottom:0;">
                    <label>Validade do Lote</label>
                    <input type="date" class="vac-validade" value="${u.escapeHtml(vac.validade || '')}">
                </div>
                <div class="form-group" style="margin-bottom:0;">
                    <label>Próximo Reforço</label>
                    <input type="date" class="vac-reforco" value="${u.escapeHtml(vac.proximoReforco || '')}">
                </div>
            </div>
        `;
        div.querySelector('[data-rm-vac]').addEventListener('click', () => {
            const container = document.getElementById('vacinas-container');
            if (container && container.children.length > 1) {
                div.remove();
            } else {
                div.querySelectorAll('input').forEach((inp) => { inp.value = ''; });
            }
            formDirty = true;
        });
        div.querySelectorAll('input').forEach((inp) => {
            inp.addEventListener('input', () => { formDirty = true; });
        });
        return div;
    }

    function renderizarLinhasVacinas(vacinasArr) {
        const container = document.getElementById('vacinas-container');
        if (!container) return;
        container.innerHTML = '';
        vacinaRowCounter = 0;
        const lista = Array.isArray(vacinasArr) && vacinasArr.length ? vacinasArr : [{}];
        lista.forEach((v) => container.appendChild(criarLinhaVacina(v)));
    }

    function coletarVacinasDoFormulario() {
        const container = document.getElementById('vacinas-container');
        if (!container) return [];
        const rows = Array.from(container.querySelectorAll('.vaccine-row'));
        return rows
            .map((r) => ({
                nome: r.querySelector('.vac-nome')?.value.trim() || '',
                lote: r.querySelector('.vac-lote')?.value.trim() || '',
                validade: r.querySelector('.vac-validade')?.value || '',
                proximoReforco: r.querySelector('.vac-reforco')?.value || ''
            }))
            .filter((v) => v.nome);
    }

    function gerarReceitaValidada() {
        if (!validarReceita()) return;

        const u = window.CrmUtil;
        const vet = u.VET_PERFIL || {};
        const tutor = document.getElementById('nome-tutor').value.trim();
        const telTutor = document.getElementById('telefone-tutor')?.value.trim() || '';
        const endereco = document.getElementById('endereco-atendimento')?.value.trim() || '';
        const bairro = document.getElementById('bairro-atendimento')?.value.trim() || '';
        const cidadeUf = document.getElementById('cidade-uf-atendimento')?.value.trim() || vet.cidadePadrao;
        const cep = document.getElementById('cep-atendimento')?.value.trim() || '';
        const localDiferente = document.getElementById('local-atendimento-diferente')?.value.trim() || '';

        const pet = document.getElementById('nome-pet').value.trim();
        const especie = document.getElementById('especie-pet').value.trim();
        const sexo = document.getElementById('sexo-pet')?.value.trim() || '';
        const peso = document.getElementById('peso-pet').value.trim();
        const raca = document.getElementById('raca-pet')?.value.trim() || '';
        const pelagem = document.getElementById('pelagem-pet')?.value.trim() || '';
        const idade = document.getElementById('idade-pet')?.value.trim() || '';

        const dataRaw = document.getElementById('data-atendimento')?.value || u.hojeIso();
        const dataFmt = u.formatarDataBr(dataRaw);
        const validadeRetorno = document.getElementById('validade-retorno-receita')?.value.trim() || '';
        const prescricao = document.getElementById('prescricao-medica').value.trim();

        const vacinas = coletarVacinasDoFormulario();
        const blocoVacina = vacinas.length ? `
            <div class="rx-vacina-box">
                <strong>Registro de Vacinação:</strong>
                ${vacinas.map((v) => `
                    <div style="margin-top:4px;">
                        • <strong>${u.escapeHtml(v.nome)}</strong>
                        ${v.lote ? ` | Lote: ${u.escapeHtml(v.lote)}` : ''}
                        ${v.validade ? ` | Validade: ${u.escapeHtml(u.formatarDataBr(v.validade))}` : ''}
                        ${v.proximoReforco ? ` | Próximo Reforço: ${u.escapeHtml(u.formatarDataBr(v.proximoReforco))}` : ''}
                    </div>
                `).join('')}
            </div>
        ` : '';

        // Pré-visualização inline/modal sem depender de window.open (evita bloqueio de pop-up em Android TWA)
        document.getElementById('crm-receita-overlay')?.remove();
        const overlay = document.createElement('div');
        overlay.id = 'crm-receita-overlay';
        overlay.className = 'receita-preview-overlay';
        overlay.innerHTML = `
            <div class="receita-preview-toolbar no-print">
                <strong>Pré-visualização do Receituário</strong>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="btn-primary" id="btn-rx-print">Imprimir / Salvar PDF</button>
                    <button type="button" class="btn-secondary" id="btn-rx-close">Fechar</button>
                </div>
            </div>
            <div class="receita-page">
                <div>
                    <div class="receita-header">
                        <div class="receita-header-left">
                            <img src="${u.escapeHtml(vet.logoSrc)}" alt="Logo" onerror="this.src='${u.escapeHtml(vet.logoFallback)}'">
                            <div>
                                <h1>${u.escapeHtml(vet.nome)}</h1>
                                <div class="reg">${u.escapeHtml(vet.titulo)} — ${u.escapeHtml(vet.crmv)}</div>
                                <div class="spec">${u.escapeHtml(vet.especialidade)} • ${u.escapeHtml(vet.modalidade)}</div>
                                <div class="contato">Tel./WhatsApp: ${u.escapeHtml(vet.telefone)} • E-mail: ${u.escapeHtml(vet.email)}</div>
                            </div>
                        </div>
                        <div class="receita-titulo-doc">RECEITUÁRIO<br>VETERINÁRIO</div>
                    </div>

                    <section class="rx-section">
                        <h3 class="rx-section-title">Paciente</h3>
                        <div class="rx-grid rx-cols-4" style="margin-bottom:8px;">
                            <div class="rx-field"><label>Nome / Identificação</label><div class="value">${u.escapeHtml(pet)}</div></div>
                            <div class="rx-field"><label>Espécie</label><div class="value">${u.escapeHtml(especie)}</div></div>
                            <div class="rx-field"><label>Sexo</label><div class="value">${u.escapeHtml(sexo)}</div></div>
                            <div class="rx-field"><label>Peso (kg)</label><div class="value">${u.escapeHtml(peso)} kg</div></div>
                        </div>
                        <div class="rx-grid rx-cols-3">
                            <div class="rx-field"><label>Raça</label><div class="value">${u.escapeHtml(raca)}</div></div>
                            <div class="rx-field"><label>Pelagem</label><div class="value">${u.escapeHtml(pelagem)}</div></div>
                            <div class="rx-field"><label>Idade</label><div class="value">${u.escapeHtml(idade)}</div></div>
                        </div>
                    </section>

                    <section class="rx-section">
                        <h3 class="rx-section-title">Tutor(a) responsável</h3>
                        <div class="rx-grid rx-cols-2" style="margin-bottom:8px;">
                            <div class="rx-field"><label>Nome completo</label><div class="value">${u.escapeHtml(tutor)}</div></div>
                            <div class="rx-field"><label>Telefone / WhatsApp</label><div class="value">${u.escapeHtml(telTutor)}</div></div>
                        </div>
                        <div class="rx-grid rx-cols-addr" style="margin-bottom:8px;">
                            <div class="rx-field"><label>Endereço</label><div class="value">${u.escapeHtml(endereco)}</div></div>
                            <div class="rx-field"><label>Bairro</label><div class="value">${u.escapeHtml(bairro)}</div></div>
                            <div class="rx-field"><label>Cidade / UF</label><div class="value">${u.escapeHtml(cidadeUf)}</div></div>
                            <div class="rx-field"><label>CEP</label><div class="value">${u.escapeHtml(cep)}</div></div>
                        </div>
                        <div class="rx-field">
                            <label>Local do atendimento (se diferente)</label>
                            <div class="value">${u.escapeHtml(localDiferente)}</div>
                        </div>
                    </section>

                    <section class="rx-section rx-prescricao-box">
                        <h3 class="rx-section-title">Prescrição</h3>
                        <div class="rx-prescricao-meta">
                            <div class="rx-field"><label>Data</label><div class="value">${u.escapeHtml(dataFmt)}</div></div>
                            <div class="rx-field"><label>Validade / Retorno</label><div class="value">${u.escapeHtml(validadeRetorno)}</div></div>
                        </div>
                        <div class="rx-body">${u.escapeHtml(prescricao)}</div>
                        ${blocoVacina}
                    </section>
                </div>

                <footer class="rx-rodape">
                    <div class="rx-assinatura">
                        <div class="traco"></div>
                        <div style="font-weight:700;color:#0f766e;">${u.escapeHtml(vet.nome)}</div>
                        <div style="font-size:12px;">${u.escapeHtml(vet.titulo)} — <strong>${u.escapeHtml(vet.crmv)}</strong> • Tel.: <strong>${u.escapeHtml(vet.telefone)}</strong></div>
                        <div style="font-size:11.5px;color:#4b5563;">${u.escapeHtml(vet.especialidade)} • ${u.escapeHtml(vet.modalidade)}</div>
                    </div>
                    <div class="rx-legal-note">
                        Receituário simples. Medicamentos sujeitos a controle especial exigem formulário próprio.<br>
                        Documento eletrônico: assinar com assinatura digital certificada. Impresso: assinatura manual acima da linha.
                    </div>
                </footer>
            </div>
        `;

        const fechar = () => {
            document.body.classList.remove('printing-receita');
            overlay.remove();
        };

        overlay.querySelector('#btn-rx-close').addEventListener('click', fechar);
        overlay.querySelector('#btn-rx-print').addEventListener('click', () => {
            document.body.classList.add('printing-receita');
            window.print();
        });
        document.body.classList.add('printing-receita');
        document.body.appendChild(overlay);
    }

    function renderizarChipsPetsTutor(clienteId) {
        const box = document.getElementById('tutor-pets-chips');
        if (!box) return;
        const u = window.CrmUtil;
        const pets = window.CrmStore.getPetsPorCliente(clienteId);
        if (!pets.length) {
            box.classList.add('hidden');
            box.innerHTML = '';
            return;
        }
        box.classList.remove('hidden');
        box.innerHTML = `<span class="muted" style="align-self:center;font-size:0.8rem;">Pets deste tutor:</span>` +
            pets.map((p) => `<button type="button" class="btn-mini chip" data-pet-chip="${u.escapeHtml(p.id)}">${u.escapeHtml(p.nome)} (${u.escapeHtml(p.especie || '-')})</button>`).join('');
        box.querySelectorAll('[data-pet-chip]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const pet = pets.find((x) => x.id === btn.dataset.petChip);
                if (!pet) return;
                document.getElementById('pet-id-hidden').value = pet.id || '';
                document.getElementById('nome-pet').value = pet.nome || '';
                document.getElementById('especie-pet').value = pet.especie || '';
                document.getElementById('sexo-pet').value = pet.sexo || '';
                document.getElementById('raca-pet').value = pet.raca || '';
                document.getElementById('pelagem-pet').value = pet.pelagem || '';
                document.getElementById('idade-pet').value = pet.idade || '';
                document.getElementById('peso-pet').value = pet.peso ?? '';
                atualizarCalculoDose();
                u.toast(`Dados de ${pet.nome} preenchidos.`, 'info');
            });
        });
    }

    function preencherCamposTutor(cli) {
        if (!cli) return;
        const u = window.CrmUtil;
        const setVal = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.value = val;
        };
        setVal('cliente-id-hidden', cli.id || '');
        setVal('telefone-tutor', cli.telefone || '');
        setVal('endereco-atendimento', cli.endereco || '');
        setVal('bairro-atendimento', cli.bairro || '');
        setVal('cidade-uf-atendimento', cli.cidadeUf || u.VET_PERFIL.cidadePadrao);
        setVal('cep-atendimento', cli.cep || '');
        renderizarChipsPetsTutor(cli.id || '');
    }

    function popularDatalistTutores() {
        const datalist = document.getElementById('lista-tutores-cadastrados');
        if (!datalist) return;
        const db = window.CrmStore.getState();
        const u = window.CrmUtil;
        const clientes = [...(db.clientes || [])].sort((a, b) =>
            String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')
        );
        datalist.innerHTML = clientes
            .filter((c) => c.nome && String(c.nome).trim())
            .map((c) => {
                const desc = [c.telefone, c.bairro || c.endereco].filter(Boolean).join(' • ');
                return `<option value="${u.escapeHtml(c.nome)}" label="${u.escapeHtml(desc)}"></option>`;
            })
            .join('');
    }

    function configurarAutocompleteTutor() {
        const input = document.getElementById('nome-tutor');
        if (!input) return;

        const tentarPreencher = () => {
            const u = window.CrmUtil;
            const nomeDigitado = u.normalizarTextoBusca(input.value);
            const db = window.CrmStore.getState();
            const encontrado = nomeDigitado
                ? (db.clientes || []).find((c) => u.normalizarTextoBusca(c.nome || '') === nomeDigitado)
                : null;
            if (encontrado) {
                preencherCamposTutor(encontrado);
            } else {
                const hidden = document.getElementById('cliente-id-hidden');
                if (hidden) hidden.value = '';
                document.getElementById('tutor-pets-chips')?.classList.add('hidden');
            }
        };

        input.addEventListener('change', tentarPreencher);
        input.addEventListener('input', tentarPreencher);
    }

    function preencherFormularioComAtendimento(a) {
        document.getElementById('atendimento-id').value = a.id || '';
        document.getElementById('cliente-id-hidden').value = a.clienteId || '';
        document.getElementById('pet-id-hidden').value = a.petId || '';
        document.getElementById('nome-tutor').value = a.tutor || '';
        document.getElementById('telefone-tutor').value = a.telefone || '';
        document.getElementById('endereco-atendimento').value = a.endereco || '';
        document.getElementById('bairro-atendimento').value = a.bairro || '';
        document.getElementById('cidade-uf-atendimento').value = a.cidadeUf || window.CrmUtil.VET_PERFIL.cidadePadrao;
        document.getElementById('cep-atendimento').value = a.cep || '';
        document.getElementById('local-atendimento-diferente').value = a.localDiferente || '';
        document.getElementById('nome-pet').value = a.pet || '';
        document.getElementById('especie-pet').value = a.especie || '';
        document.getElementById('sexo-pet').value = a.sexo || '';
        document.getElementById('raca-pet').value = a.raca || '';
        document.getElementById('pelagem-pet').value = a.pelagem || '';
        document.getElementById('idade-pet').value = a.idade || '';
        document.getElementById('peso-pet').value = a.peso ?? '';
        document.getElementById('tipo-atendimento').value = a.tipo || 'Atendimento em domicílio';
        document.getElementById('data-atendimento').value = a.data || window.CrmUtil.hojeIso();
        document.getElementById('hora-atendimento').value = a.hora || '';
        document.getElementById('anamnese-clinica').value = a.anamnese || '';
        document.getElementById('exame-fisico').value = a.exameFisico || '';
        document.getElementById('diagnostico-clinico').value = a.diagnostico || '';
        document.getElementById('validade-retorno-receita').value = a.validadeRetorno || '';
        document.getElementById('prescricao-medica').value = a.prescricao || a.conduta || '';
        document.getElementById('obs-internas').value = a.obsInternas || '';
        document.getElementById('valor-atendimento').value = a.valor ?? '';
        document.getElementById('status-pagamento').value = a.statusPagamento || '';

        const vacs = window.CrmStore.normalizarListaVacinas(a);
        renderizarLinhasVacinas(vacs);
        renderizarChipsPetsTutor(a.clienteId);
        atualizarCalculoDose();

        document.getElementById('titulo-form-atendimento').textContent = 'Editar Atendimento';
        document.getElementById('badge-edicao')?.classList.remove('hidden');
        exibirAlertaValidacao([]);
        formDirty = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function limparFormulario() {
        document.getElementById('form-atendimento')?.reset();
        document.getElementById('atendimento-id').value = '';
        document.getElementById('cliente-id-hidden').value = '';
        document.getElementById('pet-id-hidden').value = '';
        document.getElementById('data-atendimento').value = window.CrmUtil.hojeIso();
        document.getElementById('cidade-uf-atendimento').value = window.CrmUtil.VET_PERFIL.cidadePadrao;
        document.getElementById('especie-pet').value = '';
        document.getElementById('sexo-pet').value = '';
        document.getElementById('status-pagamento').value = '';
        document.getElementById('tipo-atendimento').value = 'Atendimento em domicílio';
        document.getElementById('titulo-form-atendimento').textContent = 'Novo Atendimento';
        document.getElementById('badge-edicao')?.classList.add('hidden');
        document.getElementById('tutor-pets-chips')?.classList.add('hidden');
        renderizarLinhasVacinas([]);
        atualizarCalculoDose();
        exibirAlertaValidacao([]);
        formDirty = false;
    }

    function popularCalculadoraDose() {
        const sel = document.getElementById('calc-med-select');
        if (!sel) return;
        const u = window.CrmUtil;
        const meds = window.CrmStore.getState().medicamentos || [];
        sel.innerHTML = `<option value="">Selecione...</option>` +
            meds.map((m) => `<option value="${u.escapeHtml(m.id)}">${u.escapeHtml(m.nome)}${m.concentracao ? ` (${u.escapeHtml(m.concentracao)})` : ''}</option>`).join('');
    }

    function atualizarCalculoDose() {
        const resEl = document.getElementById('calc-resultado');
        if (!resEl) return;
        const peso = Number(document.getElementById('peso-pet')?.value) || 0;
        const mgKg = Number(document.getElementById('calc-mg-kg')?.value) || 0;
        const conc = Number(document.getElementById('calc-conc-mg-ml')?.value) || 0;

        if (peso <= 0 || mgKg <= 0) {
            resEl.textContent = 'Informe o peso do animal e a dose (mg/kg) para calcular automaticamente.';
            return;
        }
        const doseMg = peso * mgKg;
        if (conc > 0) {
            const volume = doseMg / conc;
            resEl.textContent = `Dose: ${doseMg.toFixed(2).replace('.', ',')} mg (${volume.toFixed(2).replace('.', ',')} mL ou comprimido(s) por tomada)`;
        } else {
            resEl.textContent = `Dose calculada: ${doseMg.toFixed(2).replace('.', ',')} mg por tomada (informe a concentração para obter mL/comp.).`;
        }
    }

    function configurarCalculadoraDose() {
        const sel = document.getElementById('calc-med-select');
        if (!sel) return;
        popularCalculadoraDose();

        sel.addEventListener('change', () => {
            const meds = window.CrmStore.getState().medicamentos || [];
            const med = meds.find((m) => m.id === sel.value);
            if (!med) return;
            if (med.doseRefMgKg > 0) {
                document.getElementById('calc-mg-kg').value = String(med.doseRefMgKg);
            }
            const numMatch = String(med.concentracao || '').replace(',', '.').match(/(\d+(?:\.\d+)?)/);
            if (numMatch) {
                document.getElementById('calc-conc-mg-ml').value = numMatch[1];
            }
            atualizarCalculoDose();
        });

        ['peso-pet', 'calc-mg-kg', 'calc-conc-mg-ml'].forEach((id) => {
            document.getElementById(id)?.addEventListener('input', atualizarCalculoDose);
        });

        document.getElementById('btn-calc-inserir')?.addEventListener('click', () => {
            const meds = window.CrmStore.getState().medicamentos || [];
            const med = meds.find((m) => m.id === sel.value);
            const peso = Number(document.getElementById('peso-pet')?.value) || 0;
            const mgKg = Number(document.getElementById('calc-mg-kg')?.value) || 0;
            const conc = Number(document.getElementById('calc-conc-mg-ml')?.value) || 0;
            if (peso <= 0 || mgKg <= 0) {
                window.CrmUtil.toast('Informe o peso e a dose (mg/kg).', 'warning');
                return;
            }
            const doseMg = (peso * mgKg).toFixed(2).replace('.', ',');
            const volStr = conc > 0 ? ` (${(peso * mgKg / conc).toFixed(2).replace('.', ',')} mL/comp.)` : '';
            const nomeMed = med ? `${med.nome}${med.concentracao ? ` ${med.concentracao}` : ''}` : 'Medicamento';
            const linha = `- ${nomeMed}: ${doseMg} mg${volStr} — ${med && med.posologia ? med.posologia : 'conforme orientação.'}`;
            const rx = document.getElementById('prescricao-medica');
            rx.value = rx.value.trim() ? `${rx.value.trim()}\n${linha}` : linha;
            formDirty = true;
            window.CrmUtil.toast('Linha inserida na prescrição.', 'success');
        });
    }

    function atualizarBannerBackup() {
        const banner = document.getElementById('backup-banner');
        const text = document.getElementById('backup-banner-text');
        if (!banner || !text) return;
        const db = window.CrmStore.getState();
        const totalDados = (db.clientes?.length || 0) + (db.atendimentos?.length || 0);
        if (!totalDados) {
            banner.classList.add('hidden');
            return;
        }
        const ultimo = db.meta && db.meta.ultimoBackupEm ? db.meta.ultimoBackupEm : null;
        const dias = ultimo ? window.CrmUtil.diasEntreIso(ultimo.slice(0, 10), window.CrmUtil.hojeIso()) : null;
        if (!ultimo) {
            text.textContent = 'Atenção: seus dados estão salvos apenas neste dispositivo e você ainda não exportou um backup.';
            banner.classList.remove('hidden');
        } else if (dias !== null && dias >= 7) {
            text.textContent = `Atenção: faz ${dias} dias desde o último backup exportado. Recomendamos salvar uma cópia de segurança.`;
            banner.classList.remove('hidden');
        } else {
            banner.classList.add('hidden');
        }
    }

    function renderizarRecentes() {
        const db = window.CrmStore.getState();
        const u = window.CrmUtil;
        const listaEl = document.getElementById('lista-atendimentos');
        const contEl = document.getElementById('contador-recentes');
        const atendimentos = db.atendimentos || [];
        if (contEl) contEl.textContent = String(atendimentos.length);
        if (!listaEl) return;

        if (!atendimentos.length) {
            listaEl.innerHTML = `
                <div class="empty-cta">
                    <span>Nenhum atendimento registrado ainda (${db.clientes.length} tutores na base).</span>
                    ${!db.clientes.length ? `<a href="admin/index.html" class="btn-mini chip" style="align-self:flex-start;">Importar Backup (.JSON)</a>` : ''}
                </div>
            `;
            return;
        }

        listaEl.innerHTML = atendimentos.slice(0, 12).map((a) => {
            const statusClass = a.statusPagamento === 'Pago' ? 'status-pago' : 'status-pendente';
            const msgCobranca = window.CrmFinanceiro.gerarMensagemCobranca(a);
            const waUrl = u.gerarLinkWhatsapp(a.telefone, msgCobranca);
            const vacs = window.CrmStore.normalizarListaVacinas(a);
            const proxRef = vacs.map((v) => v.proximoReforco).filter(Boolean).sort()[0];
            return `
                <div class="item-card">
                    <div class="item-card-top">
                        <span>${u.escapeHtml(a.pet)} (${u.escapeHtml(a.especie || '-')}) • ${u.escapeHtml(a.tutor)}</span>
                        <span class="${statusClass}">${u.escapeHtml(a.statusPagamento || 'Pendente')}</span>
                    </div>
                    <div class="muted">
                        ${u.escapeHtml(u.formatarDataBr(a.data))}${a.hora ? ` às ${u.escapeHtml(a.hora)}` : ''} • ${u.escapeHtml(a.tipo || '')} • ${u.formatarMoeda(a.valor)}
                    </div>
                    ${proxRef ? `<div style="font-size:0.8rem;color:#0f766e;margin-top:3px;"><strong>Reforço vacina:</strong> ${u.escapeHtml(u.formatarDataBr(proxRef))}</div>` : ''}
                    <div class="item-actions">
                        <button type="button" class="btn-mini" data-edit-id="${u.escapeHtml(a.id)}">Editar</button>
                        <a class="btn-mini whatsapp" href="${waUrl}" target="_blank" rel="noopener">WhatsApp</a>
                        <button type="button" class="btn-mini danger" data-del-id="${u.escapeHtml(a.id)}">Excluir</button>
                    </div>
                </div>
            `;
        }).join('');

        listaEl.querySelectorAll('[data-edit-id]').forEach((btn) => {
            btn.addEventListener('click', () => {
                const found = window.CrmStore.getState().atendimentos.find((x) => x.id === btn.dataset.editId);
                if (found) preencherFormularioComAtendimento(found);
            });
        });

        listaEl.querySelectorAll('[data-del-id]').forEach((btn) => {
            btn.addEventListener('click', async () => {
                const ok = await u.confirmar({
                    titulo: 'Excluir atendimento',
                    mensagem: 'Deseja realmente excluir este atendimento, suas vacinas, lembretes e agendamento?',
                    textoConfirmar: 'Excluir',
                    perigo: true
                });
                if (ok) {
                    window.CrmStore.excluirAtendimento(btn.dataset.delId);
                    renderizarTudo();
                    u.toast('Atendimento excluído.', 'info');
                }
            });
        });
    }

    function renderizarVacinasEAgenda() {
        const db = window.CrmStore.getState();
        const u = window.CrmUtil;
        const hoje = u.hojeIso();

        const vacEl = document.getElementById('lista-reforcos-vacinas');
        const contVac = document.getElementById('contador-vacinas');
        if (vacEl) {
            const comReforco = (db.vacinas || [])
                .filter((v) => v.proximoReforco)
                .map((v) => {
                    const lem = (db.lembretes || []).find((l) => l.atendimentoId === v.atendimentoId && l.vacina === v.vacina);
                    return { ...v, statusLembrete: lem ? lem.status : 'Pendente' };
                })
                .filter((v) => v.statusLembrete !== 'Concluído')
                .sort((a, b) => a.proximoReforco.localeCompare(b.proximoReforco));

            if (contVac) contVac.textContent = String(comReforco.length);

            if (!comReforco.length) {
                vacEl.innerHTML = '<p class="muted">Nenhuma vacina com reforço pendente.</p>';
            } else {
                vacEl.innerHTML = comReforco.slice(0, 12).map((v) => {
                    const dias = u.diasEntreIso(hoje, v.proximoReforco);
                    const cls = dias !== null && dias < 0 ? 'overdue' : (dias !== null && dias <= 7 ? 'today' : '');
                    const labelBadge = dias !== null && dias < 0
                        ? `Vencida (${u.formatarDataBr(v.proximoReforco)})`
                        : dias === 0
                            ? 'Hoje!'
                            : u.formatarDataBr(v.proximoReforco);
                    const msg = `Olá ${v.tutor}, aqui é o *${u.VET_PERFIL.nome}* (${u.VET_PERFIL.crmv}). Lembrete do reforço da vacina *${v.vacina}* do(a) *${v.pet}* previsto para *${u.formatarDataBr(v.proximoReforco)}*.`;
                    return `
                        <div class="item-card ${cls}">
                            <div class="item-card-top">
                                <span>${u.escapeHtml(v.pet)} • ${u.escapeHtml(v.vacina)}</span>
                                <span class="badge ${cls}">${u.escapeHtml(labelBadge)}</span>
                            </div>
                            <div class="muted">Tutor: ${u.escapeHtml(v.tutor)} (${u.escapeHtml(v.telefone || '-')})</div>
                            <div class="item-actions">
                                <a class="btn-mini whatsapp" href="${u.gerarLinkWhatsapp(v.telefone, msg)}" target="_blank" rel="noopener">Avisar Reforço</a>
                                <select class="select-mini" data-lem-atd="${u.escapeHtml(v.atendimentoId)}" data-lem-vac="${u.escapeHtml(v.vacina)}">
                                    ${['Pendente', 'Avisado', 'Concluído'].map((st) => `<option value="${st}" ${v.statusLembrete === st ? 'selected' : ''}>${st}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                    `;
                }).join('');

                vacEl.querySelectorAll('[data-lem-atd]').forEach((sel) => {
                    sel.addEventListener('change', () => {
                        window.CrmStore.atualizarStatusLembrete(sel.dataset.lemAtd, sel.dataset.lemVac, sel.value);
                        renderizarVacinasEAgenda();
                        u.toast('Status do reforço atualizado.', 'success');
                    });
                });
            }
        }

        const agEl = document.getElementById('lista-agenda-domiciliar');
        const contAg = document.getElementById('contador-agenda');
        if (agEl) {
            const agenda = (db.agenda || [])
                .filter((ag) => ag.statusAgenda !== 'Cancelado')
                .slice()
                .sort((a, b) => `${a.data} ${a.hora || '00:00'}`.localeCompare(`${b.data} ${b.hora || '00:00'}`));

            if (contAg) contAg.textContent = String(agenda.length);

            if (!agenda.length) {
                agEl.innerHTML = '<p class="muted">Nenhum horário domiciliar registrado ainda.</p>';
            } else {
                agEl.innerHTML = agenda.slice(0, 12).map((ag) => {
                    const cls = ag.statusAgenda === 'Realizado'
                        ? ''
                        : (ag.data < hoje ? 'overdue' : (ag.data === hoje ? 'today' : ''));
                    const msg = `Olá ${ag.tutor}, aqui é o *${u.VET_PERFIL.nome}* (${u.VET_PERFIL.crmv}). Confirmando o atendimento domiciliar do(a) *${ag.pet}* em *${u.formatarDataBr(ag.data)}* às *${ag.hora || 'horário a combinar'}*.`;
                    return `
                        <div class="item-card ${cls}">
                            <div class="item-card-top">
                                <span>${u.escapeHtml(u.formatarDataBr(ag.data))} • ${u.escapeHtml(ag.hora || '--:--')}</span>
                                <span class="badge ${ag.statusAgenda === 'Realizado' ? 'ok' : cls}">${u.escapeHtml(ag.statusAgenda || 'Agendado')}</span>
                            </div>
                            <div><strong>${u.escapeHtml(ag.pet)}</strong> — ${u.escapeHtml(ag.tutor)}</div>
                            ${ag.endereco ? `<div class="muted">${u.escapeHtml(ag.endereco)}</div>` : ''}
                            <div class="item-actions">
                                <a class="btn-mini whatsapp" href="${u.gerarLinkWhatsapp(ag.telefone, msg)}" target="_blank" rel="noopener">Confirmar</a>
                                <select class="select-mini" data-ag-id="${u.escapeHtml(ag.id)}">
                                    ${['Agendado', 'Confirmado', 'Realizado', 'Cancelado'].map((st) => `<option value="${st}" ${ag.statusAgenda === st ? 'selected' : ''}>${st}</option>`).join('')}
                                </select>
                            </div>
                        </div>
                    `;
                }).join('');

                agEl.querySelectorAll('[data-ag-id]').forEach((sel) => {
                    sel.addEventListener('change', () => {
                        window.CrmStore.atualizarStatusAgenda(sel.dataset.agId, sel.value);
                        renderizarVacinasEAgenda();
                        u.toast('Agenda atualizada.', 'success');
                    });
                });
            }
        }
    }

    function configurarBusca() {
        const input = document.getElementById('busca-atendimento');
        const resEl = document.getElementById('resultados-busca');
        if (!input || !resEl) return;

        input.addEventListener('input', () => {
            const u = window.CrmUtil;
            const termo = u.normalizarTextoBusca(input.value);
            const termoDig = input.value.replace(/\D/g, '');
            if (!termo && !termoDig) {
                resEl.innerHTML = '';
                return;
            }
            const db = window.CrmStore.getState();

            const matchField = (val) => {
                if (termo && u.normalizarTextoBusca(val).includes(termo)) return true;
                if (termoDig.length >= 3 && String(val || '').replace(/\D/g, '').includes(termoDig)) return true;
                return false;
            };

            const matchesCli = (db.clientes || []).filter((c) =>
                matchField(c.nome) || matchField(c.telefone) || matchField(c.telefoneSecundario) || matchField(c.endereco)
            ).slice(0, 6);

            const matchesAtd = (db.atendimentos || []).filter((a) =>
                matchField(a.tutor) || matchField(a.pet) || matchField(a.raca) || matchField(a.telefone)
            ).slice(0, 6);

            if (!matchesCli.length && !matchesAtd.length) {
                resEl.innerHTML = '<div class="muted">Nenhum tutor, WhatsApp ou paciente encontrado.</div>';
                return;
            }

            const htmlCli = matchesCli.map((c) => `
                <div class="busca-item">
                    <div>
                        <strong>${u.escapeHtml(c.nome)}</strong> • <span>${u.escapeHtml(c.telefone || 'Sem telefone')}</span>
                        ${c.endereco ? `<div class="muted">${u.escapeHtml(c.endereco)}</div>` : ''}
                    </div>
                    <button type="button" class="btn-mini" data-select-cliente="${u.escapeHtml(c.id)}">Usar Tutor</button>
                </div>
            `).join('');

            const htmlAtd = matchesAtd.map((a) => `
                <div class="busca-item">
                    <div>
                        <strong>${u.escapeHtml(a.pet)}</strong> (Tutor: ${u.escapeHtml(a.tutor)}) • ${u.escapeHtml(u.formatarDataBr(a.data))}
                    </div>
                    <button type="button" class="btn-mini" data-open-atd="${u.escapeHtml(a.id)}">Abrir Ficha</button>
                </div>
            `).join('');

            resEl.innerHTML = htmlCli + htmlAtd;

            resEl.querySelectorAll('[data-select-cliente]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const cli = window.CrmStore.getState().clientes.find((x) => x.id === btn.dataset.selectCliente);
                    if (cli) {
                        document.getElementById('nome-tutor').value = cli.nome || '';
                        preencherCamposTutor(cli);
                        resEl.innerHTML = '';
                        input.value = '';
                        formDirty = true;
                    }
                });
            });

            resEl.querySelectorAll('[data-open-atd]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const atd = window.CrmStore.getState().atendimentos.find((x) => x.id === btn.dataset.openAtd);
                    if (atd) {
                        preencherFormularioComAtendimento(atd);
                        resEl.innerHTML = '';
                        input.value = '';
                    }
                });
            });
        });
    }

    function configurarOnlineOfflineEPwa() {
        const pill = document.getElementById('status-conexao');
        const atualizarStatus = () => {
            if (!pill) return;
            if (navigator.onLine) {
                pill.textContent = 'Online • Dados Locais';
                pill.classList.remove('offline');
            } else {
                pill.textContent = 'Offline • Modo Domiciliar';
                pill.classList.add('offline');
            }
        };
        atualizarStatus();
        window.addEventListener('online', atualizarStatus);
        window.addEventListener('offline', atualizarStatus);

        let deferredPrompt = null;
        const btnInstall = document.getElementById('btn-instalar-pwa');
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            btnInstall?.classList.remove('hidden');
        });
        btnInstall?.addEventListener('click', async () => {
            if (!deferredPrompt) return;
            deferredPrompt.prompt();
            await deferredPrompt.userChoice;
            deferredPrompt = null;
            btnInstall.classList.add('hidden');
        });
    }

    function renderizarTudo() {
        popularDatalistTutores();
        renderizarRecentes();
        renderizarVacinasEAgenda();
        atualizarBannerBackup();
    }

    function initAtendimento() {
        limparFormulario();
        configurarAutocompleteTutor();
        configurarBusca();
        configurarCalculadoraDose();
        configurarOnlineOfflineEPwa();
        renderizarTudo();

        // Detecta ?edit=<id> vindo do Painel de Gestão
        const params = new URLSearchParams(window.location.search);
        const editId = params.get('edit');
        if (editId) {
            const found = window.CrmStore.getState().atendimentos.find((x) => x.id === editId);
            if (found) preencherFormularioComAtendimento(found);
        }

        const form = document.getElementById('form-atendimento');
        form?.querySelectorAll('input, select, textarea').forEach((el) => {
            el.addEventListener('input', () => { formDirty = true; });
            el.addEventListener('change', () => { formDirty = true; });
        });

        window.addEventListener('beforeunload', (e) => {
            if (formDirty) {
                e.preventDefault();
                e.returnValue = '';
            }
        });

        document.getElementById('btn-add-vacina')?.addEventListener('click', () => {
            document.getElementById('vacinas-container')?.appendChild(criarLinhaVacina({}));
            formDirty = true;
        });

        document.getElementById('btn-lock-app')?.addEventListener('click', () => {
            window.CrmAuth?.lock();
        });

        document.getElementById('btn-limpar-form')?.addEventListener('click', async () => {
            if (formDirty) {
                const ok = await window.CrmUtil.confirmar({
                    titulo: 'Descartar alterações',
                    mensagem: 'Há alterações não salvas no formulário. Deseja limpar mesmo assim?',
                    textoConfirmar: 'Limpar',
                    perigo: true
                });
                if (!ok) return;
            }
            limparFormulario();
        });

        document.getElementById('btn-gerar-receita')?.addEventListener('click', gerarReceitaValidada);

        form?.addEventListener('submit', (e) => {
            e.preventDefault();
            const u = window.CrmUtil;
            const especie = document.getElementById('especie-pet').value;
            const statusPag = document.getElementById('status-pagamento').value;

            if (!especie) {
                u.toast('Selecione a espécie do paciente antes de salvar.', 'warning');
                return;
            }
            if (!statusPag) {
                u.toast('Selecione o status de pagamento (Pago ou Pendente).', 'warning');
                return;
            }

            const vacinas = coletarVacinasDoFormulario();
            const payload = {
                id: document.getElementById('atendimento-id').value.trim(),
                clienteId: document.getElementById('cliente-id-hidden').value.trim(),
                petId: document.getElementById('pet-id-hidden').value.trim(),
                tutor: document.getElementById('nome-tutor').value,
                telefone: document.getElementById('telefone-tutor').value,
                endereco: document.getElementById('endereco-atendimento').value,
                bairro: document.getElementById('bairro-atendimento').value.trim(),
                cidadeUf: document.getElementById('cidade-uf-atendimento').value.trim() || u.VET_PERFIL.cidadePadrao,
                cep: document.getElementById('cep-atendimento').value.trim(),
                localDiferente: document.getElementById('local-atendimento-diferente').value.trim(),
                pet: document.getElementById('nome-pet').value,
                especie,
                sexo: document.getElementById('sexo-pet').value.trim(),
                raca: document.getElementById('raca-pet').value,
                pelagem: document.getElementById('pelagem-pet').value.trim(),
                idade: document.getElementById('idade-pet').value.trim(),
                peso: document.getElementById('peso-pet').value,
                tipo: document.getElementById('tipo-atendimento').value,
                data: document.getElementById('data-atendimento').value,
                hora: document.getElementById('hora-atendimento').value,
                anamnese: document.getElementById('anamnese-clinica').value,
                exameFisico: document.getElementById('exame-fisico').value,
                diagnostico: document.getElementById('diagnostico-clinico').value,
                validadeRetorno: document.getElementById('validade-retorno-receita').value.trim(),
                prescricao: document.getElementById('prescricao-medica').value,
                obsInternas: document.getElementById('obs-internas').value,
                valor: document.getElementById('valor-atendimento').value,
                statusPagamento: statusPag,
                vacinas
            };

            window.CrmStore.salvarAtendimento(payload);
            limparFormulario();
            renderizarTudo();
            u.toast('Atendimento salvo com sucesso!', 'success');
        });
    }

    function initAdmin() {
        const u = window.CrmUtil;
        configurarOnlineOfflineEPwa();

        const storageBadge = document.getElementById('storage-mode-badge');
        if (storageBadge) {
            storageBadge.textContent = window.CrmStore.getStorageMode() === 'indexeddb'
                ? 'IndexedDB + LocalStorage'
                : 'LocalStorage';
        }

        document.getElementById('btn-lock-app')?.addEventListener('click', () => window.CrmAuth?.lock());
        document.getElementById('btn-trocar-pin')?.addEventListener('click', () => window.CrmAuth?.abrirTrocaPin());

        const atualizarInfoBackup = () => {
            const db = window.CrmStore.getState();
            const info = document.getElementById('ultimo-backup-info');
            if (info) {
                const ultimo = db.meta && db.meta.ultimoBackupEm ? db.meta.ultimoBackupEm : null;
                info.textContent = ultimo
                    ? `Último backup exportado em: ${new Date(ultimo).toLocaleString('pt-BR')}`
                    : 'Último backup exportado: nunca.';
            }
            atualizarBannerBackup();
        };

        const fazerExportJson = async () => {
            const conteudo = window.CrmStore.exportarBackupJson();
            const res = await u.compartilharOuBaixar({
                nomeArquivo: `crm-vet-backup-${u.hojeIso()}.json`,
                conteudo,
                mimeType: 'application/json;charset=utf-8'
            });
            atualizarInfoBackup();
            if (res !== 'cancelled') u.toast('Backup JSON exportado!', 'success');
        };

        const renderHistorico = () => {
            const db = window.CrmStore.getState();
            const filtroTexto = u.normalizarTextoBusca(document.getElementById('filtro-historico')?.value || '');
            const filtroStatus = document.getElementById('filtro-status')?.value || 'ALL';
            const filtroPeriodo = document.getElementById('filtro-periodo')?.value || 'ALL';
            const hoje = u.hojeIso();
            const mesAtual = hoje.slice(0, 7);

            const filtrados = (db.atendimentos || []).filter((a) => {
                const matchStatus = filtroStatus === 'ALL' || a.statusPagamento === filtroStatus;
                let matchPeriodo = true;
                if (filtroPeriodo === 'TODAY') matchPeriodo = a.data === hoje;
                else if (filtroPeriodo === '7D') {
                    const diff = u.diasEntreIso(a.data, hoje);
                    matchPeriodo = diff !== null && diff >= 0 && diff <= 7;
                } else if (filtroPeriodo === 'MONTH') {
                    matchPeriodo = String(a.data || '').startsWith(mesAtual);
                }
                const matchText = !filtroTexto || [a.tutor, a.telefone, a.pet, a.especie, a.raca, a.endereco, a.bairro]
                    .some((v) => u.normalizarTextoBusca(v).includes(filtroTexto));
                return matchStatus && matchPeriodo && matchText;
            });

            const fin = window.CrmFinanceiro.resumoFinanceiro(filtrados);
            document.getElementById('stat-atendimentos').textContent = String(fin.totalAtendimentos);
            document.getElementById('stat-recebido').textContent = u.formatarMoeda(fin.totalRecebido);
            document.getElementById('stat-pendente').textContent = u.formatarMoeda(fin.totalPendente);
            document.getElementById('stat-tutores').textContent = `${(db.clientes || []).length} / ${(db.pets || []).length}`;

            const tbody = document.getElementById('tbody-historico');
            if (!tbody) return;
            if (!filtrados.length) {
                tbody.innerHTML = '<tr><td colspan="6" class="muted">Nenhum registro encontrado para os filtros.</td></tr>';
                return;
            }

            tbody.innerHTML = filtrados.map((a) => {
                const badge = a.statusPagamento === 'Pago'
                    ? '<span class="status-pago">Pago</span>'
                    : '<span class="status-pendente">Pendente</span>';
                const waUrl = u.gerarLinkWhatsapp(a.telefone, window.CrmFinanceiro.gerarMensagemCobranca(a));
                return `
                    <tr>
                        <td>${u.escapeHtml(u.formatarDataBr(a.data))}${a.hora ? `<br><small>${u.escapeHtml(a.hora)}</small>` : ''}</td>
                        <td><strong>${u.escapeHtml(a.tutor)}</strong><br><small>${u.escapeHtml(a.telefone || '-')}</small></td>
                        <td><strong>${u.escapeHtml(a.pet)}</strong><br><small>${u.escapeHtml(a.especie || '-')} • ${u.escapeHtml(a.raca || '-')} • ${a.peso ? u.escapeHtml(a.peso) + ' kg' : '-'}</small></td>
                        <td>${u.escapeHtml(a.tipo || '')}</td>
                        <td>${u.formatarMoeda(a.valor)}<br>${badge}</td>
                        <td>
                            <div style="display:flex;flex-wrap:wrap;gap:4px;">
                                <a class="btn-mini chip" href="../crm.html?edit=${encodeURIComponent(a.id)}">Editar</a>
                                <button type="button" class="btn-mini" data-toggle-pag="${u.escapeHtml(a.id)}">Pag.</button>
                                <a class="btn-mini whatsapp" href="${waUrl}" target="_blank" rel="noopener">Cobrar</a>
                                <button type="button" class="btn-mini danger" data-del-admin="${u.escapeHtml(a.id)}">Excluir</button>
                            </div>
                        </td>
                    </tr>
                `;
            }).join('');

            tbody.querySelectorAll('[data-toggle-pag]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const item = window.CrmStore.getState().atendimentos.find((x) => x.id === btn.dataset.togglePag);
                    if (item) {
                        const prox = item.statusPagamento === 'Pago' ? 'Pendente' : 'Pago';
                        window.CrmStore.atualizarStatusPagamento(item.id, prox);
                        renderHistorico();
                        u.toast(`Pagamento alterado para ${prox}.`, 'success');
                    }
                });
            });

            tbody.querySelectorAll('[data-del-admin]').forEach((btn) => {
                btn.addEventListener('click', async () => {
                    const ok = await u.confirmar({
                        titulo: 'Excluir atendimento',
                        mensagem: 'Excluir este registro definitivamente?',
                        textoConfirmar: 'Excluir',
                        perigo: true
                    });
                    if (ok) {
                        window.CrmStore.excluirAtendimento(btn.dataset.delAdmin);
                        renderHistorico();
                        u.toast('Registro excluído.', 'info');
                    }
                });
            });
        };

        const renderTutores = () => {
            const db = window.CrmStore.getState();
            const termo = u.normalizarTextoBusca(document.getElementById('filtro-tutores')?.value || '');
            const tbody = document.getElementById('tbody-tutores');
            if (!tbody) return;
            const lista = (db.clientes || []).filter((c) =>
                !termo || [c.nome, c.telefone, c.telefoneSecundario, c.endereco, c.bairro]
                    .some((v) => u.normalizarTextoBusca(v).includes(termo))
            );
            if (!lista.length) {
                tbody.innerHTML = '<tr><td colspan="4" class="muted">Nenhum tutor encontrado.</td></tr>';
                return;
            }
            tbody.innerHTML = lista.slice(0, 150).map((c) => `
                <tr>
                    <td><strong>${u.escapeHtml(c.nome)}</strong></td>
                    <td>${u.escapeHtml(c.telefone || '-')}${c.telefoneSecundario ? `<br><small>${u.escapeHtml(c.telefoneSecundario)}</small>` : ''}</td>
                    <td>${u.escapeHtml([c.endereco, c.bairro].filter(Boolean).join(' - ') || '-')}</td>
                    <td>
                        <div style="display:flex;gap:4px;flex-wrap:wrap;">
                            <a class="btn-mini whatsapp" href="${u.gerarLinkWhatsapp(c.telefone, `Olá ${c.nome}, aqui é o *${u.VET_PERFIL.nome}* (${u.VET_PERFIL.crmv}).`)}" target="_blank" rel="noopener">WhatsApp</a>
                            <button type="button" class="btn-mini danger" data-del-cli="${u.escapeHtml(c.id)}">Excluir</button>
                        </div>
                    </td>
                </tr>
            `).join('');

            tbody.querySelectorAll('[data-del-cli]').forEach((btn) => {
                btn.addEventListener('click', async () => {
                    const ok = await u.confirmar({
                        titulo: 'Excluir tutor',
                        mensagem: 'Deseja remover este tutor do cadastro? Os atendimentos já registrados serão mantidos.',
                        textoConfirmar: 'Excluir',
                        perigo: true
                    });
                    if (ok) {
                        window.CrmStore.excluirCliente(btn.dataset.delCli);
                        renderTutores();
                        renderHistorico();
                        u.toast('Tutor removido.', 'info');
                    }
                });
            });
        };

        const renderMedicamentos = () => {
            const meds = window.CrmStore.getState().medicamentos || [];
            const tbody = document.getElementById('tbody-medicamentos');
            if (!tbody) return;
            if (!meds.length) {
                tbody.innerHTML = '<tr><td colspan="5" class="muted">Nenhum medicamento cadastrado.</td></tr>';
                return;
            }
            tbody.innerHTML = meds.map((m) => `
                <tr>
                    <td><strong>${u.escapeHtml(m.nome)}</strong>${m.concentracao ? ` ${u.escapeHtml(m.concentracao)}` : ''}</td>
                    <td>${u.escapeHtml(m.apresentacao || '-')}</td>
                    <td>${m.doseRefMgKg ? `${u.escapeHtml(m.doseRefMgKg)} mg/kg` : '-'}</td>
                    <td>${u.escapeHtml(m.posologia || '-')}</td>
                    <td>
                        <div style="display:flex;gap:4px;">
                            <button type="button" class="btn-mini" data-edit-med="${u.escapeHtml(m.id)}">Editar</button>
                            <button type="button" class="btn-mini danger" data-del-med="${u.escapeHtml(m.id)}">Excluir</button>
                        </div>
                    </td>
                </tr>
            `).join('');

            tbody.querySelectorAll('[data-edit-med]').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const m = meds.find((x) => x.id === btn.dataset.editMed);
                    if (!m) return;
                    document.getElementById('med-id').value = m.id;
                    document.getElementById('med-nome').value = m.nome || '';
                    document.getElementById('med-conc').value = m.concentracao || '';
                    document.getElementById('med-apres').value = m.apresentacao || '';
                    document.getElementById('med-dose-ref').value = m.doseRefMgKg || '';
                    document.getElementById('med-posologia').value = m.posologia || '';
                });
            });

            tbody.querySelectorAll('[data-del-med]').forEach((btn) => {
                btn.addEventListener('click', async () => {
                    const ok = await u.confirmar({
                        titulo: 'Excluir medicamento',
                        mensagem: 'Remover este medicamento da base unificada?',
                        textoConfirmar: 'Excluir',
                        perigo: true
                    });
                    if (ok) {
                        window.CrmStore.excluirMedicamento(btn.dataset.delMed);
                        renderMedicamentos();
                        u.toast('Medicamento removido.', 'info');
                    }
                });
            });
        };

        document.getElementById('filtro-historico')?.addEventListener('input', renderHistorico);
        document.getElementById('filtro-status')?.addEventListener('change', renderHistorico);
        document.getElementById('filtro-periodo')?.addEventListener('change', renderHistorico);
        document.getElementById('filtro-tutores')?.addEventListener('input', renderTutores);

        document.getElementById('btn-export-json')?.addEventListener('click', fazerExportJson);
        document.getElementById('btn-backup-banner')?.addEventListener('click', fazerExportJson);

        document.getElementById('btn-export-csv')?.addEventListener('click', async () => {
            const res = await u.compartilharOuBaixar({
                nomeArquivo: `crm-vet-atendimentos-${u.hojeIso()}.csv`,
                conteudo: '\ufeff' + window.CrmStore.exportarAtendimentosCsv(),
                mimeType: 'text/csv;charset=utf-8;'
            });
            if (res !== 'cancelled') u.toast('Planilha CSV exportada!', 'success');
        });

        const fileInput = document.getElementById('input-restore-json');
        document.getElementById('btn-restore-json')?.addEventListener('click', () => fileInput?.click());
        fileInput?.addEventListener('change', (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const parsed = JSON.parse(String(reader.result));
                    window.CrmStore.restaurarBackup(parsed);
                    renderHistorico();
                    renderTutores();
                    renderMedicamentos();
                    atualizarInfoBackup();
                    u.toast('Backup importado e normalizado com sucesso!', 'success');
                } catch (err) {
                    u.toast('Erro ao importar JSON: ' + err.message, 'error', 4500);
                }
                fileInput.value = '';
            };
            reader.readAsText(file);
        });

        document.getElementById('btn-higienizar-clientes')?.addEventListener('click', async () => {
            const ok = await u.confirmar({
                titulo: 'Higienizar base de tutores',
                mensagem: 'Remove o sufixo "Cliente" no final dos nomes, separa telefones com "/" e mescla cadastros duplicados. Recomendamos exportar um backup antes. Deseja continuar?',
                textoConfirmar: 'Higienizar'
            });
            if (!ok) return;
            const r = window.CrmStore.higienizarBaseClientes();
            renderTutores();
            renderHistorico();
            u.toast(`Limpos: ${r.nomesLimpos} nomes, ${r.telefonesSeparados} telefones separados, ${r.duplicadosMesclados} duplicados mesclados.`, 'success', 5000);
        });

        document.getElementById('form-medicamento')?.addEventListener('submit', (e) => {
            e.preventDefault();
            try {
                window.CrmStore.salvarMedicamento({
                    id: document.getElementById('med-id').value.trim(),
                    nome: document.getElementById('med-nome').value,
                    concentracao: document.getElementById('med-conc').value,
                    apresentacao: document.getElementById('med-apres').value,
                    doseRefMgKg: document.getElementById('med-dose-ref').value,
                    posologia: document.getElementById('med-posologia').value
                });
                e.target.reset();
                document.getElementById('med-id').value = '';
                renderMedicamentos();
                u.toast('Medicamento salvo!', 'success');
            } catch (err) {
                u.toast(err.message, 'warning');
            }
        });

        document.getElementById('btn-med-limpar')?.addEventListener('click', () => {
            document.getElementById('form-medicamento')?.reset();
            document.getElementById('med-id').value = '';
        });

        renderHistorico();
        renderTutores();
        renderMedicamentos();
        atualizarInfoBackup();
    }

    return {
        initAtendimento,
        initAdmin,
        renderizarTudo
    };
})();
