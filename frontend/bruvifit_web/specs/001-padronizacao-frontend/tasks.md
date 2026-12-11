# Tarefas: Padronização técnica do front-end

## Matriz consolidada de execução

> **Auditoria atualizada em 2026-12-01:** a matriz individual completa, evidências, testes, percentuais e dependências estão em [auditoria-conclusao-2026-12-01.md](./auditoria-conclusao-2026-12-01.md). Os agrupamentos abaixo permanecem como visão histórica do plano; não devem ser interpretados como aceite integral.

| ID | Módulo | Tarefa | Prioridade | Tipo | Dependência | Arquivos | Critério de aceite | Status |
|---|---|---|---|---|---|---|---|---|
| PRO-01 | Produtos | pré-validar lote e retomar cadastro confirmado | P0 | INTEGRAÇÃO | INT-07 | src/pages/produtos/** | sem duplicatas | Bloqueado |
| VEN-02 | Vendas | proteger rascunho por usuário e sessão | P0 | INTEGRAÇÃO | INT-09 | src/pages/vendas/** | retry preserva e troca não vaza | Bloqueado |
| UI-01..08 | Compartilhado | tokens, campos, tabelas e feedback | P1 | FRONT | — | src/components/** | consistência e acessibilidade | Concluído tecnicamente; homologação visual pendente |
| ACE-01 | Acessibilidade | labels, foco e teclado | P1 | FRONT | UI | src/** | sem bloqueios críticos | Pendente |
| DASH-01..02 | Dashboard | datas D1 e métricas | P1 | INTEGRAÇÃO | INT-01 | src/pages/dashboard/** | janela válida | Bloqueado |
| CLI-01..03 | Clientes | filtros e estados | P1 | FRONT | compartilhados | src/pages/clientes/** | nome e página correta | Pendente |
| EST-01..03 | Estoque | filtros, D2 e histórico | P1 | INTEGRAÇÃO | INT-02 | src/pages/estoque/** | fronteiras corretas | Bloqueado |
| FUN-01..03 | Funcionários | D5/D6 | P1 | INTEGRAÇÃO | INT-05/06 | src/pages/funcionarios/** | último admin e senha | Bloqueado |
| FIN-01..04 | Financeiro | D3 e filtros | P1 | INTEGRAÇÃO | INT-03 | src/pages/financeiro/** | vínculos preservados | Bloqueado |
| REL-01..02 | Relatórios | filtros e exportação | P1 | INTEGRAÇÃO | INT-08 | src/pages/relatorios/** | conjunto aplicado | Bloqueado |
| FOR-01..02 | Fornecedores | filtros e formulário | P2 | FRONT | compartilhados | src/pages/fornecedores/** | validações consistentes | Pendente |
| CFG-01 | Configurações | preferências e senha | P1 | INTEGRAÇÃO | INT-06 | src/pages/configuracoes/** | falha não vira estado falso | Bloqueado |
| ARQ-01..02 | Arquitetura | aliases e sessão | P1 | INTEGRAÇÃO | INT-09 | src/App.jsx, src/services/** | sem bypass produção | Bloqueado |
| QA-01 | QA | fixtures e matriz final | P1 | TESTE | etapas 1–6 | tests/** | suíte aprovada | Em andamento |
| D1–D8 | Decisões | aplicar decisões | P1 | INTEGRAÇÃO | contratos | specs e módulos | D7 adiado | Bloqueado |

**Entrada:** `spec.md`, `research.md` e `plan.md`  
**Escopo:** `frontend/bruvifit_web`

## Fase 1: Baseline e diagnóstico

- [x] T001 Ler governança, guia visual, README, package e estrutura real.
- [x] T002 Executar `npm run lint`, `npm run build` e `node --test tests/funcionarios-model.test.mjs`.
- [x] T003 Registrar falha preexistente de build por `react-router-dom` ausente em `node_modules`.
- [x] T004 Confirmar roteador ativo e referências hash/Router.

## Fase 2: Navegação de Produtos (US1)

- [x] T005 Atualizar `src/pages/produtos/model/navigation.js` para receber uma função `navigate`, mantendo os destinos.
- [x] T006 [P] Atualizar `src/pages/produtos/ui/index.jsx` para usar `useNavigate` e o helper sem hash.
- [x] T007 [P] Atualizar `src/pages/produtos/cadastro/ui/index.jsx` para usar `useNavigate` e o helper sem hash.
- [x] T008 [P] Atualizar `src/pages/produtos/detalhe/ui/index.jsx` para usar `useNavigate` e o helper sem hash.
- [x] T009 Adicionar/ajustar teste de regressão textual em `tests/products-navigation.test.mjs` para impedir `window.location.hash` nos consumidores de Produtos.

## Fase 3: Verificação

- [x] T010 Executar `npm run lint`.
- [x] T011 Executar `node --test tests/funcionarios-model.test.mjs tests/funcionarios-navigation.test.mjs tests/products-navigation.test.mjs`.
- [x] T012 Executar `npm run build` após instalar somente dependências já declaradas, se necessário; registrar resultado.
- [x] T013 Revisar `git diff --stat`, status e ausência de mudanças fora do escopo.

## Fase 4: Próximos PRs, não executar nesta fatia

- [ ] T014 Inventariar e consolidar tokens após aprovação dos conflitos de borda, texto, erro, raio e topbar.
- [ ] T015 Comparar visualmente e decidir a remoção de `min-width: 1280px`.
- [ ] T016 Definir contrato HTTP comum entre `fetch` e Axios sem inventar API.
- [ ] T017 Confirmar referências de `src/app/App.jsx` e widgets antes de remover o roteador legado.
- [ ] T018 Inventariar componentes locais de Produtos/Clientes/Funcionários antes de migração para UI compartilhada.

## Etapa 2 — resultado da padronização dos componentes compartilhados

| ID | Resultado | Evidência principal | Validação | Pendência |
|---|---|---|---|---|
| UI-01 | Concluído tecnicamente | `Button`, `ButtonLink`, variantes, loading e foco | lint, build e suíte | conferência visual manual |
| UI-02 | Concluído tecnicamente | rotas acionáveis migradas para `ButtonLink`; sem `Link` aninhado | suíte e checagem estática | nenhuma conhecida |
| UI-03 | Concluído tecnicamente | `Field`, `DateRangeFields` configurável e datas explícitas por domínio | suíte de modelos e build | homologar casos de borda |
| UI-04 | Concluído tecnicamente | `Pagination` compartilhado em listagens | suíte completa | conferir muitas páginas em viewport estreito |
| UI-05 | Concluído tecnicamente | ajustes tablet/mobile em shell e cabeçalho | lint/build | validação manual em 390/768/1024/1440 |
| UI-06 | Concluído tecnicamente | breadcrumb atual, sidebar ativa e landmarks | lint/build | validação com leitor de tela |
| UI-07 | Parcial concluído | confirmações com `aria-modal`, Escape/retorno existentes e foco inicial | suíte completa | completar trap de foco nos modais legados |
| UI-08 | Concluído tecnicamente | loading/erro/vazio distintos, retry e proteção contra resposta obsoleta | lint/build | validar com API real |

**Etapa 3 não iniciada.**
