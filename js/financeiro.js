window.CrmFinanceiro = {
    resumoFinanceiro(atendimentos) {
        const lista = Array.isArray(atendimentos) ? atendimentos : [];
        let totalRecebido = 0;
        let totalPendente = 0;
        for (const a of lista) {
            const val = Number(a.valor) || 0;
            if (a.statusPagamento === 'Pago') totalRecebido += val;
            else if (a.statusPagamento === 'Pendente') totalPendente += val;
        }
        return {
            totalAtendimentos: lista.length,
            totalRecebido,
            totalPendente
        };
    },

    gerarMensagemCobranca(item) {
        const perfil = window.CrmUtil.VET_PERFIL;
        const valorFmt = window.CrmUtil.formatarMoeda(item.valor || 0);
        const dataFmt = window.CrmUtil.formatarDataBr(item.data) || '';
        return [
            `Olá ${item.tutor || ''}, aqui é o *${perfil.nome}* (${perfil.crmv}).`,
            `Referente ao atendimento domiciliar do(a) paciente *${item.pet || ''}*${dataFmt ? ` em ${dataFmt}` : ''}.`,
            `Valor pendente: *${valorFmt}*.`,
            `Contato / WhatsApp: ${perfil.telefone}`
        ].join('\n');
    }
};
