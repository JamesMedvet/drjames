window.CrmUi = {
    initAtendimento() {
        const form = document.getElementById('form-atendimento');
        const inputData = document.getElementById('data-atendimento');
        const btnLimpar = document.getElementById('btn-limpar-form');
        const inputBusca = document.getElementById('busca-atendimento');

        if (inputData && !inputData.value) {
            inputData.value = CrmUtil.hojeISO();
        }

        if (btnLimpar) {
            btnLimpar.addEventListener('click', () => this.resetarFormulario());
        }

        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                const dados = Object.fromEntries(new FormData(form).entries());
                await CrmStore.salvarAtendimento(dados);
                this.resetarFormulario();
                this.renderizarListaRecentes();
                if (inputBusca && inputBusca.value.trim()) {
                    this.renderizarResultadosBusca(inputBusca.value);
                }
            });
        }

        if (inputBusca) {
            inputBusca.addEventListener('input', () => {
                this.renderizarResultadosBusca(inputBusca.value);
            });
        }

        this.renderizarListaRecentes();
    },

    resetarFormulario() {
        const form = document.getElementById('form-atendimento');
        if (!form) return;
        form.reset();
        document.getElementById('atendimento-id').value = '';
        document.getElementById('data-atendimento').value = CrmUtil.hojeISO();
        document.getElementById('titulo-form-atendimento').textContent = 'Novo Atendimento';
        document.getElementById('badge-edicao').classList.add('hidden');
    },

    preencherFormulario(id, novoAtendimentoMesmoPet = false) {
        const item = CrmStore.buscarPorId(id);
        if (!item) return;

        document.getElementById('atendimento-id').value = novoAtendimentoMesmoPet ? '' : item.id;
        document.getElementById('nome-tutor').value = item.tutor || '';
        document.getElementById('telefone-tutor').value = item.telefone || '';
        document.getElementById('nome-pet').value = item.pet || '';
        document.getElementById('especie-pet').value = item.especie || 'Canina';
        document.getElementById('raca-pet').value = item.raca || '';
        document.getElementById('peso-pet').value = item.peso !== '' ? item.peso : '';
        document.getElementById('tipo-atendimento').value = item.tipo || 'Atendimento em domicílio';
        document.getElementById('data-atendimento').value = novoAtendimentoMesmoPet ? CrmUtil.hojeISO() : (item.data || CrmUtil.hojeISO());
        document.getElementById('queixa-conduta').value = novoAtendimentoMesmoPet ? '' : (item.conduta || '');
        document.getElementById('valor-atendimento').value = novoAtendimentoMesmoPet ? '' : (item.valor || '');
        document.getElementById('status-pagamento').value = novoAtendimentoMesmoPet ? 'Pago' : (item.statusPagamento || 'Pago');

        const titulo = document.getElementById('titulo-form-atendimento');
        const badge = document.getElementById('badge-edicao');
        if (novoAtendimentoMesmoPet) {
            titulo.textContent = `Novo Atendimento • ${item.pet}`;
            badge.classList.add('hidden');
        } else {
            titulo.textContent = `Editando • ${item.pet}`;
            badge.classList.remove('hidden');
        }

        window.scrollTo({ top: 0, behavior: 'smooth' });
    },

    renderizarResultadosBusca(termo) {
        const container = document.getElementById('resultados-busca');
        if (!container) return;
        const q = (termo || '').trim();
        if (!q) {
            container.innerHTML = '';
            return;
        }

        const encontrados = CrmStore.pesquisar(q);
        if (encontrados.length === 0) {
            container.innerHTML = '<p class="muted">Nenhum tutor ou animal encontrado com esse termo.</p>';
            return;
        }

        container.innerHTML = encontrados.slice(0, 6).map(item => `
            <div class="resultado-item">
                <div>
                    <strong>${CrmUtil.escaparHtml(item.pet)}</strong> (${CrmUtil.escaparHtml(item.especie)}${item.raca ? ' • ' + CrmUtil.escaparHtml(item.raca) : ''} • ${CrmUtil.formatarPeso(item.peso)})<br>
                    <span class="muted">Tutor: ${CrmUtil.escaparHtml(item.tutor)} • ${CrmUtil.escaparHtml(item.telefone)}</span>
                </div>
                <div class="item-acoes">
                    <button type="button" class="btn-primary btn-sm" onclick="CrmUi.preencherFormulario('${item.id}', true)">+ Novo Atendimento</button>
                    <button type="button" class="btn-secondary btn-sm" onclick="CrmUi.preencherFormulario('${item.id}', false)">Editar</button>
                </div>
            </div>
        `).join('');
    },

    renderizarListaRecentes() {
        const listaEl = document.getElementById('lista-atendimentos');
        const contadorEl = document.getElementById('contador-recentes');
        if (!listaEl) return;

        const todos = CrmStore.listarTodos();
        if (contadorEl) contadorEl.textContent = todos.length;

        if (todos.length === 0) {
            listaEl.innerHTML = '<p class="muted">Nenhum atendimento registrado ainda.</p>';
            return;
        }

        listaEl.innerHTML = todos.slice(0, 15).map(item => {
            const msgWhats = `Olá ${item.tutor}, aqui é o Dr. James Andrade (Médico Veterinário), sobre o atendimento de ${item.pet}.`;
            const linkWa = CrmUtil.linkWhatsApp(item.telefone, msgWhats);
            const badgeStatus = item.statusPagamento === 'Pago' ? 'badge-pago' : 'badge-pendente';

            return `
                <div class="item-atendimento">
                    <div class="item-atendimento-top">
                        <div>
                            <strong>${CrmUtil.escaparHtml(item.pet)}</strong>
                            <span class="badge">${CrmUtil.escaparHtml(item.especie)}</span>
                        </div>
                        <span class="badge ${badgeStatus}">${CrmUtil.escaparHtml(item.statusPagamento)} • ${CrmUtil.formatarMoeda(item.valor)}</span>
                    </div>
                    <div class="item-meta">
                        <strong>Tutor:</strong> ${CrmUtil.escaparHtml(item.tutor)} (${CrmUtil.escaparHtml(item.telefone)})<br>
                        <strong>Raça:</strong> ${CrmUtil.escaparHtml(item.raca || 'Não informada')} •
                        <strong>Peso:</strong> ${CrmUtil.formatarPeso(item.peso)} •
                        <strong>Data:</strong> ${CrmUtil.formatarDataBR(item.data)}
                    </div>
                    ${item.conduta ? `<div class="item-conduta">${CrmUtil.escaparHtml(item.conduta)}</div>` : ''}
                    <div class="item-acoes">
                        ${linkWa ? `<a href="${linkWa}" target="_blank" rel="noopener" class="btn-whats">WhatsApp</a>` : ''}
                        <button type="button" class="btn-secondary btn-sm" onclick="CrmUi.preencherFormulario('${item.id}', false)">Editar</button>
                        <button type="button" class="btn-secondary btn-sm" onclick="CrmUi.preencherFormulario('${item.id}', true)">Novo Retorno</button>
                    </div>
                </div>
            `;
        }).join('');
    },

    initAdmin() {
        const btnJson = document.getElementById('btn-exportar-json');
        const btnCsv = document.getElementById('btn-exportar-csv');
        const inputImport = document.getElementById('input-importar-json');
        const inputBusca = document.getElementById('admin-busca');
        const selectStatus = document.getElementById('admin-filtro-status');

        if (btnJson) btnJson.addEventListener('click', () => CrmRelatorios.exportarJSON());
        if (btnCsv) btnCsv.addEventListener('click', () => CrmRelatorios.exportarCSV());

        if (inputImport) {
            inputImport.addEventListener('change', async (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                try {
                    const qtd = await CrmRelatorios.importarJSON(file);
                    alert(`Backup restaurado com sucesso! ${qtd} atendimento(s) carregado(s).`);
                    this.renderizarAdmin();
                } catch (err) {
                    alert('Erro ao importar backup: ' + err.message);
                } finally {
                    inputImport.value = '';
                }
            });
        }

        if (inputBusca) inputBusca.addEventListener('input', () => this.renderizarAdmin());
        if (selectStatus) selectStatus.addEventListener('change', () => this.renderizarAdmin());

        this.renderizarAdmin();
    },

    renderizarAdmin() {
        const resumo = CrmFinanceiro.calcularResumo();
        document.getElementById('kpi-total-atendimentos').textContent = resumo.totalAtendimentos;
        document.getElementById('kpi-recebido').textContent = CrmUtil.formatarMoeda(resumo.totalRecebido);
        document.getElementById('kpi-pendente').textContent = CrmUtil.formatarMoeda(resumo.totalPendente);
        document.getElementById('kpi-tutores').textContent = resumo.totalTutores;

        const termo = (document.getElementById('admin-busca')?.value || '').trim();
        const statusFiltro = document.getElementById('admin-filtro-status')?.value || 'todos';

        let lista = termo ? CrmStore.pesquisar(termo) : CrmStore.listarTodos();
        if (statusFiltro !== 'todos') {
            lista = lista.filter(item => item.statusPagamento === statusFiltro);
        }

        const tbody = document.getElementById('admin-tabela-corpo');
        if (!tbody) return;

        if (lista.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="muted">Nenhum registro encontrado para os filtros atuais.</td></tr>';
            return;
        }

        tbody.innerHTML = lista.map(item => {
            const linkWa = CrmUtil.linkWhatsApp(item.telefone, `Olá ${item.tutor}, aqui é o Dr. James Andrade.`);
            const badgeStatus = item.statusPagamento === 'Pago' ? 'badge-pago' : 'badge-pendente';
            return `
                <tr>
                    <td>${CrmUtil.formatarDataBR(item.data)}</td>
                    <td>
                        <strong>${CrmUtil.escaparHtml(item.tutor)}</strong><br>
                        <span class="muted">${CrmUtil.escaparHtml(item.telefone)}</span>
                    </td>
                    <td>
                        <strong>${CrmUtil.escaparHtml(item.pet)}</strong><br>
                        <span class="muted">${CrmUtil.escaparHtml(item.especie)} • ${CrmUtil.escaparHtml(item.raca || 'SRD/N.I.')} • ${CrmUtil.formatarPeso(item.peso)}</span>
                    </td>
                    <td>${CrmUtil.escaparHtml(item.tipo)}</td>
                    <td><strong>${CrmUtil.formatarMoeda(item.valor)}</strong></td>
                    <td><span class="badge ${badgeStatus}">${CrmUtil.escaparHtml(item.statusPagamento)}</span></td>
                    <td>
                        <div class="item-acoes">
                            ${linkWa ? `<a href="${linkWa}" target="_blank" rel="noopener" class="btn-whats">WhatsApp</a>` : ''}
                            <button type="button" class="btn-secondary btn-sm" onclick="CrmStore.alternarStatusPagamento('${item.id}'); CrmUi.renderizarAdmin();">Alternar Pago/Pendente</button>
                            <button type="button" class="btn-danger btn-sm" onclick="if(confirm('Excluir este atendimento?')){ CrmStore.excluirAtendimento('${item.id}'); CrmUi.renderizarAdmin(); }">Excluir</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }
};
