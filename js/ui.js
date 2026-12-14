window.CrmUi = (() => {
    function exibirAlertaValidacao(erros) {
        const box = document.getElementById('alerta-validacao-receita');
        if (!box) return;
        if (!erros || erros.length === 0) {
            box.classList.add('hidden');
            box.innerHTML = '';
            return;
        }
        box.classList.remove('hidden');
        box.innerHTML = `Para gerar a receita, preencha os campos obrigatórios: ${erros.join(', ')}.`;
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

    function gerarReceitaValidada() {
        if (!validarReceita()) return;

        const u = window.CrmUtil;
        const vet = u.VET_PERFIL;
        const tutor = document.getElementById('nome-tutor').value.trim();
        const telTutor = document.getElementById('telefone-tutor')?.value.trim() || 'Não informado';
        const pet = document.getElementById('nome-pet').value.trim();
        const especie = document.getElementById('especie-pet').value.trim();
        const raca = document.getElementById('raca-pet')?.value.trim() || 'Não informada';
        const peso = document.getElementById('peso-pet').value.trim();
        const endereco = document.getElementById('endereco-atendimento')?.value.trim() || '';
        const dataRaw = document.getElementById('data-atendimento')?.value || u.hojeIso();
        const dataFmt = u.formatarDataBr(dataRaw);
        const prescricao = document.getElementById('prescricao-medica').value.trim();
        const vacNome = document.getElementById('vacina-nome')?.value.trim() || '';
        const vacLote = document.getElementById('vacina-lote')?.value.trim() || '';
        const vacValidade = document.getElementById('vacina-validade')?.value || '';
        const vacReforco = document.getElementById('vacina-reforco')?.value || '';

        const blocoVacina = vacNome ? `
            <div style="margin-top:14px; padding:10px 12px; background:#f0fdfa; border:1px solid #99f6e4; border-radius:8px; font-size:12.5px;">
                <strong>Registro de Vacinação:</strong> ${u.escapeHtml(vacNome)}
                ${vacLote ? ` • <strong>Lote:</strong> ${u.escapeHtml(vacLote)}` : ''}
                ${vacValidade ? ` • <strong>Validade:</strong> ${u.escapeHtml(u.formatarDataBr(vacValidade))}` : ''}
                ${vacReforco ? ` • <strong>Próximo Reforço:</strong> ${u.escapeHtml(u.formatarDataBr(vacReforco))}` : ''}
            </div>
        ` : '';

        const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<title>Receituário Veterinário - ${u.escapeHtml(vet.nome)} (${u.escapeHtml(vet.crmv)})</title>
<style>
  @page { size: A4; margin: 16mm; }
  body { font-family: 'Segoe UI', Calibri, Arial, sans-serif; color: #1f2937; max-width: 780px; margin: 0 auto; padding: 18px; }
  .header { display: flex; align-items: center; gap: 16px; border-bottom: 2px solid #0f766e; padding-bottom: 12px; margin-bottom: 14px; }
  .header img { width: 64px; height: 64px; border-radius: 10px; object-fit: cover; }
  .header h1 { margin: 0; font-size: 20px; color: #0f766e; }
  .header .reg { font-size: 13px; font-weight: 700; color: #111827; margin-top: 2px; }
  .header .spec { font-size: 12px; font-style: italic; color: #4b5563; margin-top: 2px; }
  .header .contato { font-size: 12px; font-weight: 600; color: #111827; margin-top: 4px; }
  .titulo-doc { text-align: center; font-size: 16px; font-weight: 700; color: #0f766e; margin: 12px 0; }
  .box-dados { width: 100%; border-collapse: collapse; margin-bottom: 16px; background: #f8fafc; }
  .box-dados td { border: 1px solid #cbd5e1; padding: 7px 10px; font-size: 12.5px; }
  .rx-box { min-height: 290px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 14px; white-space: pre-wrap; font-size: 13.5px; line-height: 1.6; }
  .rodape { margin-top: 26px; border-top: 1px solid #cbd5e1; padding-top: 12px; }
  .assinatura { text-align: center; margin-top: 28px; }
  .assinatura .traco { width: 320px; border-top: 1px solid #1f2937; margin: 0 auto 6px auto; }
  .no-print { text-align: right; margin-bottom: 12px; }
  @media print { .no-print { display: none; } body { padding: 0; } }
</style>
</head>
<body>
  <div class="no-print">
    <button onclick="window.print()" style="background:#0f766e;color:#fff;border:none;padding:8px 14px;border-radius:6px;cursor:pointer;font-weight:600;">Imprimir / Salvar PDF</button>
  </div>
  <header class="header">
    <img src="${u.escapeHtml(vet.logoSrc)}" alt="Logo" onerror="this.style.display='none'">
    <div>
      <h1>${u.escapeHtml(vet.nome)}</h1>
      <div class="reg">${u.escapeHtml(vet.titulo)} — ${u.escapeHtml(vet.crmv)}</div>
      <div class="spec">${u.escapeHtml(vet.especialidade)} • ${u.escapeHtml(vet.modalidade)}</div>
      <div class="contato">Tel./WhatsApp: ${u.escapeHtml(vet.telefone)} • E-mail: ${u.escapeHtml(vet.email)}</div>
    </div>
  </header>
  <div class="titulo-doc">RECEITUÁRIO VETERINÁRIO</div>
  <table class="box-dados">
    <tr>
      <td><strong>Paciente:</strong> ${u.escapeHtml(pet)}</td>
      <td><strong>Espécie:</strong> ${u.escapeHtml(especie)}</td>
      <td><strong>Raça:</strong> ${u.escapeHtml(raca)}</td>
      <td><strong>Peso:</strong> ${u.escapeHtml(peso)} kg</td>
    </tr>
    <tr>
      <td colspan="2"><strong>Tutor(a):</strong> ${u.escapeHtml(tutor)}</td>
      <td colspan="2"><strong>Telefone:</strong> ${u.escapeHtml(telTutor)}</td>
    </tr>
    ${endereco ? `<tr><td colspan="4"><strong>Endereço do Atendimento:</strong> ${u.escapeHtml(endereco)}</td></tr>` : ''}
  </table>
  <div style="font-weight:700;color:#0f766e;margin-bottom:6px;">PRESCRIÇÃO:</div>
  <div class="rx-box">${u.escapeHtml(prescricao)}</div>
  ${blocoVacina}
  <footer class="rodape">
    <div><strong>Data:</strong> ${u.escapeHtml(dataFmt)}</div>
    <div class="assinatura">
      <div class="traco"></div>
      <div style="font-weight:700;color:#0f766e;">${u.escapeHtml(vet.nome)}</div>
      <div style="font-size:12px;">${u.escapeHtml(vet.titulo)} — <strong>${u.escapeHtml(vet.crmv)}</strong> • Tel.: <strong>${u.escapeHtml(vet.telefone)}</strong></div>
      <div style="font-size:11.5px;color:#4b5563;">${u.escapeHtml(vet.especialidade)} • ${u.escapeHtml(vet.modalidade)}</div>
    </div>
  </footer>
</body>
</html>`;

        const win = window.open('', '_blank');
        if (win) {
            win.document.open();
            win.document.write(html);
            win.document.close();
        }
    }

    function preencherFormularioComAtendimento(a) {
        document.getElementById('atendimento-id').value = a.id || '';
        document.getElementById('nome-tutor').value = a.tutor || '';
        document.getElementById('telefone-tutor').value = a.telefone || '';
        document.getElementById('endereco-atendimento').value = a.endereco || '';
        document.getElementById('nome-pet').value = a.pet || '';
        document.getElementById('especie-pet').value = a.especie || '';
        document.getElementById('raca-pet').value = a.raca || '';
        document.getElementById('peso-pet').value = a.peso ?? '';
        document.getElementById('tipo-atendimento').value = a.tipo || 'Atendimento em domicílio';
        document.getElementById('data-atendimento').value = a.data || window.CrmUtil.hojeIso();
        document.getElementById('hora-atendimento').value = a.hora || '';
        document.getElementById('anamnese-clinica').value = a.anamnese || '';
        document.getElementById('exame-fisico').value = a.exameFisico || '';
        document.getElementById('diagnostico-clinico').value = a.diagnostico || '';
        document.getElementById('prescricao-medica').value = a.prescricao || a.conduta || '';
        document.getElementById('obs-internas').value = a.obsInternas || '';
        document.getElementById('valor-atendimento').value = a.valor ?? '';
        document.getElementById('status-pagamento').value = a.statusPagamento || '';
        document.getElementById('vacina-nome').value = a.vacina ? a.vacina.nome : '';
        document.getElementById('vacina-lote').value = a.vacina ? a.vacina.lote : '';
        document.getElementById('vacina-validade').value = a.vacina ? a.vacina.validade : '';
        document.getElementById('vacina-reforco').value = a.vacina ? a.vacina.proximoReforco : '';

        document.getElementById('titulo-form-atendimento').textContent = 'Editar Atendimento';
        const badge = document.getElementById('badge-edicao');
        if (badge) badge.classList.remove('hidden');
        exibirAlertaValidacao([]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function limparFormulario() {
        document.getElementById('form-atendimento')?.reset();
        document.getElementById('atendimento-id').value = '';
        document.getElementById('data-atendimento').value = window.CrmUtil.hojeIso();
        // Safe defaults: empty selection for species and payment status
        document.getElementById('especie-pet').value = '';
        document.getElementById('status-pagamento').value = '';
        document.getElementById('tipo-atendimento').value = 'Atendimento em domicílio';
        document.getElementById('titulo-form-atendimento').textContent = 'Novo Atendimento';
        const badge = document.getElementById('badge-edicao');
        if (badge) badge.classList.add('hidden');
        exibirAlertaValidacao([]);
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
            listaEl.innerHTML = `<p class="muted">Nenhum atendimento registrado ainda. (${db.clientes.length} tutores cadastrados na base)</p>`;
            return;
        }

        listaEl.innerHTML = atendimentos.slice(0, 12).map(a => {
            const statusClass = a.statusPagamento === 'Pago' ? 'status-pago' : 'status-pendente';
            const msgCobranca = window.CrmFinanceiro.gerarMensagemCobranca(a);
            const waUrl = u.gerarLinkWhatsapp(a.telefone, msgCobranca);
            return `
                <div class="item-card">
                    <div class="item-card-top">
                        <span>${u.escapeHtml(a.pet)} (${u.escapeHtml(a.especie || '-')}) • ${u.escapeHtml(a.tutor)}</span>
                        <span class="${statusClass}">${u.escapeHtml(a.statusPagamento || 'Pendente')}</span>
                    </div>
                    <div class="muted">
                        ${u.escapeHtml(u.formatarDataBr(a.data))}${a.hora ? ` às ${u.escapeHtml(a.hora)}` : ''} • ${u.escapeHtml(a.tipo || '')} • ${u.formatarMoeda(a.valor)}
                    </div>
                    ${a.vacina && a.vacina.proximoReforco ? `<div style="font-size:0.8rem;color:#0f766e;margin-top:3px;"><strong>Reforço vacina:</strong> ${u.escapeHtml(u.formatarDataBr(a.vacina.proximoReforco))}</div>` : ''}
                    <div class="item-actions">
                        <button type="button" class="btn-mini" data-edit-id="${u.escapeHtml(a.id)}">Editar</button>
                        <a class="btn-mini whatsapp" href="${waUrl}" target="_blank" rel="noopener">WhatsApp</a>
                        <button type="button" class="btn-mini danger" data-del-id="${u.escapeHtml(a.id)}">Excluir</button>
                    </div>
                </div>
            `;
        }).join('');

        listaEl.querySelectorAll('[data-edit-id]').forEach(btn => {
            btn.addEventListener('click', () => {
                const found = window.CrmStore.getState().atendimentos.find(x => x.id === btn.dataset.editId);
                if (found) preencherFormularioComAtendimento(found);
            });
        });

        listaEl.querySelectorAll('[data-del-id]').forEach(btn => {
            btn.addEventListener('click', () => {
                if (confirm('Deseja realmente excluir este atendimento?')) {
                    window.CrmStore.excluirAtendimento(btn.dataset.delId);
                    renderizarTudo();
                }
            });
        });
    }

    function renderizarVacinasEAgenda() {
        const db = window.CrmStore.getState();
        const u = window.CrmUtil;

        const vacEl = document.getElementById('lista-reforcos-vacinas');
        if (vacEl) {
            const comReforco = (db.vacinas || []).filter(v => v.proximoReforco);
            if (!comReforco.length) {
                vacEl.innerHTML = '<p class="muted">Nenhuma vacina com reforço agendado.</p>';
            } else {
                vacEl.innerHTML = comReforco.slice(0, 8).map(v => {
                    const msg = `Olá ${v.tutor}, aqui é o *${u.VET_PERFIL.nome}* (${u.VET_PERFIL.crmv}). Lembrete do reforço da vacina *${v.vacina}* do(a) *${v.pet}* previsto para *${u.formatarDataBr(v.proximoReforco)}*.`;
                    return `
                        <div class="item-card">
                            <div class="item-card-top">
                                <span>${u.escapeHtml(v.pet)} • ${u.escapeHtml(v.vacina)}</span>
                                <span class="badge">${u.escapeHtml(u.formatarDataBr(v.proximoReforco))}</span>
                            </div>
                            <div class="muted">Tutor: ${u.escapeHtml(v.tutor)} (${u.escapeHtml(v.telefone || '-')})</div>
                            <div class="item-actions">
                                <a class="btn-mini whatsapp" href="${u.gerarLinkWhatsapp(v.telefone, msg)}" target="_blank" rel="noopener">Avisar Reforço</a>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        }

        const agEl = document.getElementById('lista-agenda-domiciliar');
        if (agEl) {
            const agenda = db.agenda || [];
            if (!agenda.length) {
                agEl.innerHTML = '<p class="muted">Nenhum horário domiciliar registrado ainda.</p>';
            } else {
                agEl.innerHTML = agenda.slice(0, 8).map(ag => {
                    const msg = `Olá ${ag.tutor}, aqui é o *${u.VET_PERFIL.nome}* (${u.VET_PERFIL.crmv}). Confirmando o atendimento domiciliar do(a) *${ag.pet}* em *${u.formatarDataBr(ag.data)}* às *${u.escapeHtml(ag.hora || 'horário a combinar')}*.`;
                    return `
                        <div class="item-card">
                            <div class="item-card-top">
                                <span>${u.escapeHtml(u.formatarDataBr(ag.data))} • ${u.escapeHtml(ag.hora || '--:--')}</span>
                                <span class="badge">${u.escapeHtml(ag.statusAgenda || 'Agendado')}</span>
                            </div>
                            <div><strong>${u.escapeHtml(ag.pet)}</strong> — ${u.escapeHtml(ag.tutor)}</div>
                            ${ag.endereco ? `<div class="muted">${u.escapeHtml(ag.endereco)}</div>` : ''}
                            <div class="item-actions">
                                <a class="btn-mini whatsapp" href="${u.gerarLinkWhatsapp(ag.telefone, msg)}" target="_blank" rel="noopener">Confirmar WhatsApp</a>
                            </div>
                        </div>
                    `;
                }).join('');
            }
        }
    }

    function configurarBusca() {
        const input = document.getElementById('busca-atendimento');
        const resEl = document.getElementById('resultados-busca');
        if (!input || !resEl) return;

        input.addEventListener('input', () => {
            const termo = input.value.trim().toLowerCase();
            if (!termo) {
                resEl.innerHTML = '';
                return;
            }
            const db = window.CrmStore.getState();
            const u = window.CrmUtil;

            const matchesCli = (db.clientes || []).filter(c =>
                String(c.nome || '').toLowerCase().includes(termo) ||
                String(c.telefone || '').toLowerCase().includes(termo) ||
                String(c.endereco || '').toLowerCase().includes(termo)
            ).slice(0, 6);

            const matchesAtd = (db.atendimentos || []).filter(a =>
                String(a.tutor || '').toLowerCase().includes(termo) ||
                String(a.pet || '').toLowerCase().includes(termo) ||
                String(a.raca || '').toLowerCase().includes(termo) ||
                String(a.telefone || '').toLowerCase().includes(termo)
            ).slice(0, 6);

            if (!matchesCli.length && !matchesAtd.length) {
                resEl.innerHTML = '<div class="muted">Nenhum tutor, WhatsApp ou paciente encontrado.</div>';
                return;
            }

            const htmlCli = matchesCli.map(c => `
                <div class="busca-item">
                    <div>
                        <strong>${u.escapeHtml(c.nome)}</strong> • <span>${u.escapeHtml(c.telefone || 'Sem telefone')}</span>
                        ${c.endereco ? `<div class="muted">${u.escapeHtml(c.endereco)}</div>` : ''}
                    </div>
                    <button type="button" class="btn-mini" data-select-cliente="${u.escapeHtml(c.id)}">Usar Tutor</button>
                </div>
            `).join('');

            const htmlAtd = matchesAtd.map(a => `
                <div class="busca-item">
                    <div>
                        <strong>${u.escapeHtml(a.pet)}</strong> (Tutor: ${u.escapeHtml(a.tutor)}) • ${u.escapeHtml(u.formatarDataBr(a.data))}
                    </div>
                    <button type="button" class="btn-mini" data-open-atd="${u.escapeHtml(a.id)}">Abrir Ficha</button>
                </div>
            `).join('');

            resEl.innerHTML = htmlCli + htmlAtd;

            resEl.querySelectorAll('[data-select-cliente]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const cli = window.CrmStore.getState().clientes.find(x => x.id === btn.dataset.selectCliente);
                    if (cli) {
                        document.getElementById('nome-tutor').value = cli.nome || '';
                        document.getElementById('telefone-tutor').value = cli.telefone || '';
                        document.getElementById('endereco-atendimento').value = cli.endereco || '';
                        resEl.innerHTML = '';
                        input.value = '';
                    }
                });
            });

            resEl.querySelectorAll('[data-open-atd]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const atd = window.CrmStore.getState().atendimentos.find(x => x.id === btn.dataset.openAtd);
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
                pill.textContent = 'Online • Base Local Ativa';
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
            if (btnInstall) btnInstall.classList.remove('hidden');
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
        renderizarRecentes();
        renderizarVacinasEAgenda();
    }

    function initAtendimento() {
        limparFormulario();
        configurarBusca();
        configurarOnlineOfflineEPwa();
        renderizarTudo();

        document.getElementById('btn-lock-app')?.addEventListener('click', () => {
            window.CrmAuth?.lock();
        });

        document.getElementById('btn-limpar-form')?.addEventListener('click', limparFormulario);
        document.getElementById('btn-gerar-receita')?.addEventListener('click', gerarReceitaValidada);

        document.getElementById('form-atendimento')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const especie = document.getElementById('especie-pet').value;
            const statusPag = document.getElementById('status-pagamento').value;

            if (!especie) {
                alert('Selecione a espécie do paciente antes de salvar.');
                return;
            }
            if (!statusPag) {
                alert('Selecione o status de pagamento (Pago ou Pendente) antes de salvar.');
                return;
            }

            const vacNome = document.getElementById('vacina-nome').value.trim();
            const payload = {
                id: document.getElementById('atendimento-id').value.trim(),
                tutor: document.getElementById('nome-tutor').value,
                telefone: document.getElementById('telefone-tutor').value,
                endereco: document.getElementById('endereco-atendimento').value,
                pet: document.getElementById('nome-pet').value,
                especie,
                raca: document.getElementById('raca-pet').value,
                peso: document.getElementById('peso-pet').value,
                tipo: document.getElementById('tipo-atendimento').value,
                data: document.getElementById('data-atendimento').value,
                hora: document.getElementById('hora-atendimento').value,
                anamnese: document.getElementById('anamnese-clinica').value,
                exameFisico: document.getElementById('exame-fisico').value,
                diagnostico: document.getElementById('diagnostico-clinico').value,
                prescricao: document.getElementById('prescricao-medica').value,
                obsInternas: document.getElementById('obs-internas').value,
                valor: document.getElementById('valor-atendimento').value,
                statusPagamento: statusPag,
                vacina: vacNome ? {
                    nome: vacNome,
                    lote: document.getElementById('vacina-lote').value.trim(),
                    validade: document.getElementById('vacina-validade').value,
                    proximoReforco: document.getElementById('vacina-reforco').value
                } : null
            };

            window.CrmStore.salvarAtendimento(payload);
            limparFormulario();
            renderizarTudo();
            alert('Atendimento salvo com sucesso!');
        });
    }

    function initAdmin() {
        configurarOnlineOfflineEPwa();
        document.getElementById('btn-lock-app')?.addEventListener('click', () => {
            window.CrmAuth?.lock();
        });

        const renderAdmin = () => {
            const db = window.CrmStore.getState();
            const u = window.CrmUtil;
            const fin = window.CrmFinanceiro.resumoFinanceiro(db.atendimentos);

            document.getElementById('stat-atendimentos').textContent = String(fin.totalAtendimentos);
            document.getElementById('stat-recebido').textContent = u.formatarMoeda(fin.totalRecebido);
            document.getElementById('stat-pendente').textContent = u.formatarMoeda(fin.totalPendente);
            document.getElementById('stat-tutores').textContent = String((db.clientes || []).length);

            const filtroTexto = (document.getElementById('filtro-historico')?.value || '').trim().toLowerCase();
            const filtroStatus = document.getElementById('filtro-status')?.value || 'ALL';
            const tbody = document.getElementById('tbody-historico');
            if (!tbody) return;

            const filtrados = (db.atendimentos || []).filter(a => {
                const matchStatus = filtroStatus === 'ALL' || a.statusPagamento === filtroStatus;
                const matchText = !filtroTexto || [a.tutor, a.telefone, a.pet, a.especie, a.raca, a.endereco]
                    .some(v => String(v || '').toLowerCase().includes(filtroTexto));
                return matchStatus && matchText;
            });

            if (!filtrados.length) {
                tbody.innerHTML = '<tr><td colspan="6" class="muted">Nenhum registro encontrado para os filtros.</td></tr>';
                return;
            }

            tbody.innerHTML = filtrados.map(a => {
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
                            <button type="button" class="btn-mini" data-toggle-pag="${u.escapeHtml(a.id)}">Alternar Pag.</button>
                            <a class="btn-mini whatsapp" href="${waUrl}" target="_blank" rel="noopener">Cobrar</a>
                            <button type="button" class="btn-mini danger" data-del-admin="${u.escapeHtml(a.id)}">Excluir</button>
                        </td>
                    </tr>
                `;
            }).join('');

            tbody.querySelectorAll('[data-toggle-pag]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const item = window.CrmStore.getState().atendimentos.find(x => x.id === btn.dataset.togglePag);
                    if (item) {
                        const prox = item.statusPagamento === 'Pago' ? 'Pendente' : 'Pago';
                        window.CrmStore.atualizarStatusPagamento(item.id, prox);
                        renderAdmin();
                    }
                });
            });

            tbody.querySelectorAll('[data-del-admin]').forEach(btn => {
                btn.addEventListener('click', () => {
                    if (confirm('Excluir este registro definitivamente?')) {
                        window.CrmStore.excluirAtendimento(btn.dataset.delAdmin);
                        renderAdmin();
                    }
                });
            });
        };

        document.getElementById('filtro-historico')?.addEventListener('input', renderAdmin);
        document.getElementById('filtro-status')?.addEventListener('change', renderAdmin);

        document.getElementById('btn-export-json')?.addEventListener('click', () => {
            const blob = new Blob([window.CrmStore.exportarBackupJson()], { type: 'application/json;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `crm-vet-backup-${window.CrmUtil.hojeIso()}.json`;
            a.click();
            URL.revokeObjectURL(url);
        });

        document.getElementById('btn-export-csv')?.addEventListener('click', () => {
            const blob = new Blob(['﻿' + window.CrmStore.exportarAtendimentosCsv()], { type: 'text/csv;charset=utf-8;' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `crm-vet-atendimentos-${window.CrmUtil.hojeIso()}.csv`;
            a.click();
            URL.revokeObjectURL(url);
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
                    renderAdmin();
                    alert('Backup restaurado com sucesso!');
                } catch (err) {
                    alert('Erro ao restaurar JSON: ' + err.message);
                }
            };
            reader.readAsText(file);
        });

        renderAdmin();
    }

    return {
        initAtendimento,
        initAdmin,
        renderizarTudo
    };
})();
