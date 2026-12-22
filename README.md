# CRM Veterinário — Dr. James Barbosa Andrade (CRMV-MS 6923)

Aplicação web progressiva (PWA) modular, offline-first, compatível com Android TWA (`br.com.drjames.www.twa`).

## Estrutura

- `crm.html` — Tela principal de atendimento, prontuário, calculadora de dose, vacinas múltiplas, agenda domiciliar e receituário.
- `receita.html` — Emissor rápido de receituário com separação de uso interno e prescrição, usando a mesma base unificada de medicamentos.
- `admin/index.html` — Painel de gestão (financeiro, histórico com filtro por período, backup/importação JSON/CSV, tutores, higienização de dados, medicamentos e PIN).
- `css/app.css` — Estilos responsivos, tema, modais/toasts e impressão A4.
- `js/` — Módulos: `util.js`, `store.js` (IndexedDB + fallback `localStorage`), `auth.js` (PIN com hash SHA-256 + salt), `financeiro.js`, `ui.js`.
- `assets/` — Logo otimizado (`logo.webp` / `logo.png`) e ícones PNG PWA/TWA (`192`, `512`, `maskable`).
- `manifest.json` & `service-worker.js` — Suporte completo a instalação e uso offline.
- `.well-known/assetlinks.json` — Digital Asset Links para Android TWA.

## Primeiro uso e dados

- Por privacidade (LGPD) e segurança, nenhum dado real de cliente nem chaves de API ficam embutidos no código-fonte.
- No primeiro acesso, configure um PIN de 4 a 6 dígitos (ou escolha continuar sem PIN neste dispositivo).
- Para carregar uma base existente, acesse **Painel de Gestão → Restaurar / Importar (.JSON)**.
- Backups antigos são migrados automaticamente (incluindo remoção de chaves de API legadas e conversão do formato antigo de atendimentos).
- Use **Painel de Gestão → Higienizar Nomes / Telefones** para limpar sufixos `"Cliente"`, separar telefones com `/` e mesclar duplicatas.

## Publicação (Deploy)

Publique o conteúdo **apenas** desta pasta (`crm_veterinario_completo_dr_james/`) em um servidor HTTPS (necessário para Service Worker, IndexedDB/Web Crypto e Android TWA).
