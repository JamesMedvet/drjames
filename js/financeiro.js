window.CrmFinanceiro = {
    calcularResumo(lista) {
        const registros = Array.isArray(lista) ? lista : CrmStore.listarTodos();
        let totalRecebido = 0;
        let totalPendente = 0;
        const tutoresUnicos = new Set();

        for (const item of registros) {
            const valor = Number(item.valor) || 0;
            if (item.statusPagamento === 'Pago') {
                totalRecebido += valor;
            } else {
                totalPendente += valor;
            }
            if (item.tutor) {
                tutoresUnicos.add(item.tutor.trim().toLowerCase());
            }
        }

        for (const cad of CrmStore.tutoresPets) {
            if (cad.tutor) {
                tutoresUnicos.add(cad.tutor.trim().toLowerCase());
            }
        }

        return {
            totalAtendimentos: registros.length,
            totalRecebido,
            totalPendente,
            totalTutores: tutoresUnicos.size
        };
    }
};
