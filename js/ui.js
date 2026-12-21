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
        const vet = u.VET_PERFIL || {};
        const nomeVet = vet.nome || 'Dr. James Barbosa Andrade';
        const tituloVet = vet.titulo || 'Médico Veterinário';
        const crmv = vet.crmv || 'CRMV-MS 6923';
        const especialidade = vet.especialidade || 'Pós-graduação em Clínica e Cirurgia de Pequenos Animais';
        const modalidade = vet.modalidade || 'Atendimento Domiciliar';
        const telefoneVet = vet.telefone || '(67) 99943-4907';
        const emailVet = vet.email || 'jamesbarbosaandrade@gmail.com';
        const logoSrc = vet.logoSrc || 'assets/logo-animado.gif';

        const tutor = document.getElementById('nome-tutor').value.trim();
        const telTutor = document.getElementById('telefone-tutor')?.value.trim() || '';
        const endereco = document.getElementById('endereco-atendimento')?.value.trim() || '';
        const bairro = document.getElementById('bairro-atendimento')?.value.trim() || '';
        const cidadeUf = document.getElementById('cidade-uf-atendimento')?.value.trim() || 'Campo Grande / MS';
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

        const vacNome = document.getElementById('vacina-nome')?.value.trim() || '';
        const vacLote = document.getElementById('vacina-lote')?.value.trim() || '';
        const vacValidade = document.getElementById('vacina-validade')?.value || '';
        const vacReforco = document.getElementById('vacina-reforco')?.value || '';

        const blocoVacina = vacNome ? `
            <div class="vacina-box">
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
<title>Receituário Veterinário - ${u.escapeHtml(nomeVet)} (${u.escapeHtml(crmv)})</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  * { box-sizing: border-box; }
  body { font-family: 'Segoe UI', Calibri, Arial, sans-serif; color: #1f2937; margin: 0; padding: 0; background: #f3f4f6; }
  .page { width: 100%; max-width: 210mm; min-height: 270mm; margin: 0 auto; padding: 16px 20px; background: #fff; display: flex; flex-direction: column; justify-content: space-between; }
  .header { display: flex; align-items: center; justify-content: space-between; gap: 14px; border-bottom: 2px solid #0f766e; padding-bottom: 12px; margin-bottom: 14px; }
  .header-left { display: flex; align-items: center; gap: 14px; }
  .header img { width: 66px; height: 66px; border-radius: 10px; object-fit: cover; }
  .header h1 { margin: 0; font-size: 19px; color: #0f766e; }
  .header .reg { font-size: 12.5px; font-weight: 700; color: #111827; margin-top: 2px; }
  .header .spec { font-size: 11.5px; font-style: italic; color: #4b5563; margin-top: 2px; }
  .header .contato { font-size: 11.5px; font-weight: 600; color: #111827; margin-top: 4px; }
  .titulo-doc { text-align: right; font-size: 14.5px; font-weight: 700; color: #0f766e; letter-spacing: 0.4px; white-space: nowrap; }
  .section { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px 12px; margin-bottom: 12px; }
  .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #0f766e; letter-spacing: 0.4px; margin: 0 0 8px 0; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
  .grid { display: grid; gap: 8px 12px; }
  .cols-4 { grid-template-columns: 2fr 1fr 0.8fr 0.8fr; }
  .cols-3 { grid-template-columns: 1.2fr 1fr 0.8fr; }
  .cols-2 { grid-template-columns: 1.6fr 1fr; }
  .cols-addr { grid-template-columns: 1.8fr 1fr 1fr 0.7fr; }
  .field label { display: block; font-size: 9px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 2px; }
  .field .value { font-size: 12.5px; font-weight: 500; min-height: 18px; border-bottom: 1px dotted #cbd5e1; padding-bottom: 2px; color: #0f172a; }
  .prescricao-box { flex: 1; display: flex; flex-direction: column; min-height: 330px; }
  .prescricao-meta { display: flex; gap: 16px; margin-bottom: 10px; }
  .prescricao-meta .field { width: 190px; }
  .rx-box { flex: 1; white-space: pre-wrap; font-size: 13.5px; line-height: 1.6; padding: 6px 4px; color: #0f172a; }
  .vacina-box { margin-top: 12px; padding: 10px 12px; background: #f0fdfa; border: 1px solid #99f6e4; border-radius: 8px; font-size: 12px; }
  .rodape { margin-top: 20px; border-top: 1px solid #cbd5e1; padding-top: 10px; text-align: center; }
  .assinatura { text-align: center; margin: 24px auto 10px auto; }
  .assinatura .traco { width: 320px; border-top: 1px solid #1f2937; margin: 0 auto 6px auto; }
  .legal-note { font-size: 10px; color: #64748b; line-height: 1.4; }
  .no-print { text-align: right; padding: 10px 14px; background: #fff; border-bottom: 1px solid #e2e8f0; margin-bottom: 12px; }
  @media print { body { background: #fff; } .no-print { display: none; } .page { padding: 0; max-width: 100%; min-height: 270mm; } }
</style>
</head>
<body>
  <div class="no-print">
    <button onclick="window.print()" style="background:#0f766e;color:#fff;border:none;padding:8px 14px;border-radius:6px;cursor:pointer;font-weight:600;">Imprimir / Salvar PDF</button>
  </div>
  <div class="page">
    <div>
      <header class="header">
        <div class="header-left">
          <img src="${u.escapeHtml(logoSrc)}" alt="Logo" onerror="this.style.display='none'">
          <div>
            <h1>${u.escapeHtml(nomeVet)}</h1>
            <div class="reg">${u.escapeHtml(tituloVet)} — ${u.escapeHtml(crmv)}</div>
            <div class="spec">${u.escapeHtml(especialidade)} • ${u.escapeHtml(modalidade)}</div>
            <div class="contato">Tel./WhatsApp: ${u.escapeHtml(telefoneVet)} • E-mail: ${u.escapeHtml(emailVet)}</div>
          </div>
        </div>
        <div class="titulo-doc">RECEITUÁRIO<br>VETERINÁRIO</div>
      </header>

      <section class="section">
        <h3 class="section-title">Paciente</h3>
        <div class="grid cols-4" style="margin-bottom: 8px;">
          <div class="field"><label>Nome / Identificação</label><div class="value">${u.escapeHtml(pet)}</div></div>
          <div class="field"><label>Espécie</label><div class="value">${u.escapeHtml(especie)}</div></div>
          <div class="field"><label>Sexo</label><div class="value">${u.escapeHtml(sexo)}</div></div>
          <div class="field"><label>Peso (kg)</label><div class="value">${u.escapeHtml(peso)} kg</div></div>
        </div>
        <div class="grid cols-3">
          <div class="field"><label>Raça</label><div class="value">${u.escapeHtml(raca)}</div></div>
          <div class="field"><label>Pelagem</label><div class="value">${u.escapeHtml(pelagem)}</div></div>
          <div class="field"><label>Idade</label><div class="value">${u.escapeHtml(idade)}</div></div>
        </div>
      </section>

      <section class="section">
        <h3 class="section-title">Tutor(a) responsável</h3>
        <div class="grid cols-2" style="margin-bottom: 8px;">
          <div class="field"><label>Nome completo</label><div class="value">${u.escapeHtml(tutor)}</div></div>
          <div class="field"><label>Telefone / WhatsApp</label><div class="value">${u.escapeHtml(telTutor)}</div></div>
        </div>
        <div class="grid cols-addr" style="margin-bottom: 8px;">
          <div class="field"><label>Endereço (Rua, número e complemento)</label><div class="value">${u.escapeHtml(endereco)}</div></div>
          <div class="field"><label>Bairro</label><div class="value">${u.escapeHtml(bairro)}</div></div>
          <div class="field"><label>Cidade / UF</label><div class="value">${u.escapeHtml(cidadeUf)}</div></div>
          <div class="field"><label>CEP</label><div class="value">${u.escapeHtml(cep)}</div></div>
        </div>
        <div class="field">
          <label>Local do atendimento (se diferente)</label>
          <div class="value">${u.escapeHtml(localDiferente)}</div>
        </div>
      </section>

      <section class="section prescricao-box">
        <h3 class="section-title">Prescrição</h3>
        <div class="prescricao-meta">
          <div class="field"><label>Data</label><div class="value">${u.escapeHtml(dataFmt)}</div></div>
          <div class="field"><label>Validade / Retorno</label><div class="value">${u.escapeHtml(validadeRetorno)}</div></div>
        </div>
        <div class="rx-box">${u.escapeHtml(prescricao)}</div>
        ${blocoVacina}
      </section>
    </div>

    <footer class="rodape">
      <div class="assinatura">
        <div class="traco"></div>
        <div style="font-weight:700;color:#0f766e;">${u.escapeHtml(nomeVet)}</div>
        <div style="font-size:12px;">${u.escapeHtml(tituloVet)} — <strong>${u.escapeHtml(crmv)}</strong> • Tel.: <strong>${u.escapeHtml(telefoneVet)}</strong></div>
        <div style="font-size:11.5px;color:#4b5563;">${u.escapeHtml(especialidade)} • ${u.escapeHtml(modalidade)}</div>
      </div>
      <div class="legal-note">
        Receituário simples. Medicamentos sujeitos a controle especial exigem o formulário próprio.<br>
        Documento eletrônico: assinar com assinatura digital certificada. Impresso: assinatura manual acima da linha.
      </div>
    </footer>
  </div>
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
        if (document.getElementById('bairro-atendimento')) document.getElementById('bairro-atendimento').value = a.bairro || '';
        if (document.getElementById('cidade-uf-atendimento')) document.getElementById('cidade-uf-atendimento').value = a.cidadeUf || 'Campo Grande / MS';
        if (document.getElementById('cep-atendimento')) document.getElementById('cep-atendimento').value = a.cep || '';
        if (document.getElementById('local-atendimento-diferente')) document.getElementById('local-atendimento-diferente').value = a.localDiferente || '';
        document.getElementById('nome-pet').value = a.pet || '';
        document.getElementById('especie-pet').value = a.especie || '';
        if (document.getElementById('sexo-pet')) document.getElementById('sexo-pet').value = a.sexo || '';
        document.getElementById('raca-pet').value = a.raca || '';
        if (document.getElementById('pelagem-pet')) document.getElementById('pelagem-pet').value = a.pelagem || '';
        if (document.getElementById('idade-pet')) document.getElementById('idade-pet').value = a.idade || '';
        document.getElementById('peso-pet').value = a.peso ?? '';
        document.getElementById('tipo-atendimento').value = a.tipo || 'Atendimento em domicílio';
        document.getElementById('data-atendimento').value = a.data || window.CrmUtil.hojeIso();
        document.getElementById('hora-atendimento').value = a.hora || '';
        document.getElementById('anamnese-clinica').value = a.anamnese || '';
        document.getElementById('exame-fisico').value = a.exameFisico || '';
        document.getElementById('diagnostico-clinico').value = a.diagnostico || '';
        if (document.getElementById('validade-retorno-receita')) document.getElementById('validade-retorno-receita').value = a.validadeRetorno || '';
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
        if (document.getElementById('cidade-uf-atendimento')) document.getElementById('cidade-uf-atendimento').value = 'Campo Grande / MS';
        document.getElementById('especie-pet').value = '';
        if (document.getElementById('sexo-pet')) document.getElementById('sexo-pet').value = '';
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
                        if (document.getElementById('bairro-atendimento')) document.getElementById('bairro-atendimento').value = cli.bairro || '';
                        if (document.getElementById('cidade-uf-atendimento')) document.getElementById('cidade-uf-atendimento').value = cli.cidadeUf || 'Campo Grande / MS';
                        if (document.getElementById('cep-atendimento')) document.getElementById('cep-atendimento').value = cli.cep || '';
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
                bairro: document.getElementById('bairro-atendimento')?.value.trim() || '',
                cidadeUf: document.getElementById('cidade-uf-atendimento')?.value.trim() || 'Campo Grande / MS',
                cep: document.getElementById('cep-atendimento')?.value.trim() || '',
                localDiferente: document.getElementById('local-atendimento-diferente')?.value.trim() || '',
                pet: document.getElementById('nome-pet').value,
                especie,
                sexo: document.getElementById('sexo-pet')?.value.trim() || '',
                raca: document.getElementById('raca-pet').value,
                pelagem: document.getElementById('pelagem-pet')?.value.trim() || '',
                idade: document.getElementById('idade-pet')?.value.trim() || '',
                peso: document.getElementById('peso-pet').value,
                tipo: document.getElementById('tipo-atendimento').value,
                data: document.getElementById('data-atendimento').value,
                hora: document.getElementById('hora-atendimento').value,
                anamnese: document.getElementById('anamnese-clinica').value,
                exameFisico: document.getElementById('exame-fisico').value,
                diagnostico: document.getElementById('diagnostico-clinico').value,
                validadeRetorno: document.getElementById('validade-retorno-receita')?.value.trim() || '',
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
            const blob = new Blob(['\ufeff' + window.CrmStore.exportarAtendimentosCsv()], { type: 'text/csv;charset=utf-8;' });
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