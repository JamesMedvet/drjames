window.CrmRelatorios = {
    exportarJSON() {
        const payload = {
            sistema: 'CRM Veterinário - Dr. James Andrade',
            exportadoEm: new Date().toISOString(),
            totalRegistros: CrmStore.atendimentos.length,
            atendimentos: CrmStore.listarTodos()
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `backup-crm-vet-${CrmUtil.hojeISO()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    },

    exportarCSV() {
        const lista = CrmStore.listarTodos();
        const cabecalho = [
            'Data', 'Tutor', 'Telefone/WhatsApp', 'Animal',
            'Espécie', 'Raça', 'Peso (kg)', 'Tipo', 'Conduta', 'Valor (R$)', 'Status'
        ];
        const linhas = lista.map(item => [
            CrmUtil.formatarDataBR(item.data),
            item.tutor,
            item.telefone,
            item.pet,
            item.especie,
            item.raca,
            item.peso,
            item.tipo,
            (item.conduta || '').replace(/\r?\n/g, ' '),
            (Number(item.valor) || 0).toFixed(2).replace('.', ','),
            item.statusPagamento
        ].map(campo => `"${String(campo ?? '').replace(/"/g, '""')}"`).join(';'));

        const csv = '\uFEFF' + [cabecalho.join(';'), ...linhas].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `relatorio-atendimentos-${CrmUtil.hojeISO()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    },

    async importarJSON(arquivo) {
        const texto = await arquivo.text();
        const dados = JSON.parse(texto);
        const lista = Array.isArray(dados) ? dados : dados.atendimentos;
        if (!Array.isArray(lista)) {
            throw new Error('O arquivo não contém uma lista válida de atendimentos.');
        }
        CrmStore.substituirTodos(lista);
        return lista.length;
    }
};
