# Auditoria de pendências e conclusão

Data da auditoria: 2026-12-01  
Escopo: `frontend/bruvifit_web`  
Regra: esta auditoria é somente de validação. Não altera funcionalidade, backend, banco, permissões ou regras de negócio.

## Evidência de execução

- `node --test tests/*.test.mjs` (seleção explícita dos arquivos): **123 testes, 123 aprovados, 0 falhas**.
- `npm run lint`: **passou**.
- `npm run build`: **passou**.
- `git diff --check`: **passou**.
- Contratos de leitura: conferidos contra os controllers/serviços versionados do backend, sem execução contra conta real.
- Revisão visual: não houve homologação manual completa por navegador/Pencil, leitor de tela ou zoom de 200%; a compactação da sidebar foi ajustada em CSS, mas ainda requer essa validação.

## Matriz por ID

| ID | Módulo | Etapa | Status | Evidência no código | Testes/evidência | Pendência | Dependência |
|---|---|---:|---|---|---|---|---|
| UI-01 | Compartilhados: botões/loading | 2 | Parcialmente concluído | `components/ui/Button*`; consumidores usam `secondary`, mas não existe estilo `secondary`; texto de loading é fixo | lint/build | Criar variante secundária e mensagens por ação | — |
| UI-02 | Links e botões | 2 | Parcialmente concluído | Há `Link` envolvendo `Button` em Clientes, Fornecedores, Relatórios e detalhes | busca estática em `src` | Renderizar um único elemento interativo | — |
| UI-03 | Inputs e FilterBar | 2/3 | Parcialmente concluído | `TextField`, `SelectField`, `FilterBar` existem; FilterBar ainda usa botões locais e estados não são uniformes | lint/build | Completar hover/disabled/read-only, máscaras e erros por campo | — |
| UI-04 | Paginação | 2 | Parcialmente concluído | `Pagination` compartilhada; Funcionários, Fornecedores e Vendas mantêm controles locais | testes de modelos; inspeção | Unificar comportamento e limite de páginas | — |
| UI-05 | Responsividade | 6/7 | Implementado, aguardando validação | CSS responsivo do shell, sidebar compactada e tabelas roláveis | build; sem matriz visual completa | Validar 390/768/1024/1440 px e zoom 200% | homologação visual |
| UI-06 | Módulo ativo/breadcrumbs | 2/6 | Parcialmente concluído | `NavLink`, breadcrumb e `aria-current` parcial | lint/build | Corrigir subrotas, destino do logo e cabeçalhos | — |
| UI-07 | Modais/confirmações/foco | 2/6 | Parcialmente concluído | Há Escape/retorno de foco no menu de perfil e parte dos diálogos; não há mecanismo comum de foco | inspeção estática | Foco inicial, trap Tab/Shift+Tab e retorno em todos os diálogos | — |
| UI-08 | Notificações | 2/6 | Parcialmente concluído | `Topbar` possui polling, retry e Escape, mas não distingue carregamento de vazio e não protege concorrência | lint/build | Estado de loading, resposta inválida, corrida de polling e foco no sino | API `/alertas/notificacoes` |
| ACE-01 | Login | 6/7 | Parcialmente concluído | `useAccessForm` valida, mas mensagem geral não é associada a e-mail/senha e o submit não usa estado de loading visual | suíte de sessão | Erros por campo e bloqueio visual de dupla submissão | contrato de erro do login |
| DASH-01 | Dashboard/período | 3/5 | Bloqueado pelo back-end | Front envia `inicio`/`fim` para `/dashboard/gerencial` | modelo testado; controller aceita `dias`, não `inicio`/`fim` nesse endpoint | Definir/implementar contrato de intervalo livre; manter estoque atual independente | backend INT-01/D1 |
| DASH-02 | Dashboard/alternativa textual | 7 | Parcialmente concluído | Canvas tem `aria-label` e resumo total, sem tabela/lista dos pontos da série | build | Expor valores por intervalo em texto/tabela | — |
| CLI-01 | Clientes/limpar filtros | 3 | Implementado, aguardando validação | `ClienteFiltros` e `ClientesListPage` resetam controles e página | testes de clientes; inspeção | Validar resultado/contador em estado vazio e erro por extremo de data | — |
| CLI-02 | Clientes/CEP | 4 | Implementado, aguardando validação | contador `cepRequest` ignora respostas antigas | inspeção estática | Cobrir retorno fora de ordem em teste automatizado/navegador | serviço de CEP |
| CLI-03 | Clientes/status/histórico | 4 | Parcialmente concluído | Normalização e status existem; histórico continua com consultas por pedido e há textos dinâmicos a revisar | testes de clientes | Corrigir mensagens, consultas excessivas e estados demonstrativos | API de histórico |
| PRO-01 | Produtos/cadastro retomável | 1/4 | Parcialmente concluído | `product-create-operation.js` guarda raiz/variações confirmadas e bloqueia retry ambíguo | produtos 10/10; suíte total | Falta reconciliação segura para resposta perdida e retomada concluinte | backend INT-07 |
| PRO-02 | Produtos/quantidades | 3/4 | Parcialmente concluído | modelo rejeita frações em estoque/mínimo; inputs locais ainda aceitam e nulos são normalizados para zero | testes de produtos | `step=1`, campo compartilhado e erro por variação; preservar desconhecido | — |
| EST-01 | Classificação de estoque | 4/5 | Parcialmente concluído | `shared/inventory-status.js` usado por Produtos/Estoque; backend de alertas usa `<=` e só valores conhecidos | testes de modelos; inspeção backend | Homologar igualdade ao mínimo, inativos e Dashboard/Relatórios | D2/backend |
| EST-02 | Histórico/período | 3 | Implementado, aguardando validação | `DateRangeFields` e `validateDateRange` integrados ao histórico | suíte total; lint/build | Validar preservar consulta anterior e seleção em intervalo inválido | — |
| EST-03 | Consulta/ajuste | 4 | Parcialmente concluído | ajuste tem prévia e bloqueio de saldo; erros ainda podem ficar no painel geral | inspeção | Associar quantidade/motivo aos campos e consolidar componentes | — |
| VEN-01 | Cliente por ID | 3 | Não iniciado | `sales-model.js` filtra cliente por nome; select usa nome como valor | testes de vendas | Trocar filtro selecionado para `clienteId` sem perder busca textual | — |
| VEN-02 | Rascunho por sessão | 1 | Concluído e validado | draft por `ownerId` e `session.generation()`; revisão usa fonte protegida | vendas 7/7; suíte total | Nenhuma funcional no escopo atual | contrato de idempotência futura |
| VEN-03 | Estados/valores de vendas | 4 | Parcialmente concluído | estados loading/erro/vazio existem; detalhes tratam cancelamento/exclusão distintos; valor nulo ainda precisa revisão em todas as células | testes de vendas | Não exibir nulo como R$ 0,00 e revisar estado durante erro/loading | — |
| FOR-01 | Fornecedores/formulários | 3/4 | Parcialmente concluído | filtros e formulários ainda usam campos nativos locais em pontos importantes | lint/build | Migrar para componentes compartilhados, máscaras e erros por campo | — |
| FOR-02 | Fornecedores/confirmação | 4 | Parcialmente concluído | confirmação em painel e rodapé próprio ainda existem | inspeção | Remover rodapé duplicado e mover foco da confirmação | — |
| FIN-01 | Financeiro/vínculos | 4/5 | Parcialmente concluído | bloqueio de vinculado é exibido, mas edição/exclusão continuam renderizadas e pedido pode parecer alterável | inspeção; modelos financeiros | Refletir restrições do serviço na UI | backend D3 |
| FIN-02 | Financeiro/lançamentos | 4/5 | Bloqueado pelo back-end | front exige recebimento, forma e pedido; backend rejeita `PENDENTE` conforme contrato atual | modelo financeiro; controller/serviço conferidos | Definir pendentes, manuais e datas opcionais antes de alterar UI | backend D3 |
| FIN-03 | Financeiro/estilos | 2/6 | Parcialmente concluído | CSS financeiro ainda contém seletores amplos e variantes independentes | lint/build | Escopar tabela, tokens e badges | — |
| FIN-04 | Financeiro/nulos | 4/6 | Parcialmente concluído | `montarDashboard` chama `centavos` e pode lançar para valor nulo; hook só valida array | testes de modelo; inspeção | Validar DTO na fronteira e preservar desconhecido diferente de zero | contrato de leitura |
| REL-01 | Relatórios/filtros | 3 | Parcialmente concluído | `reportFilters` não envia depósito/conta/centro/marca, mas `reportTypes` ainda os anuncia | testes de relatórios | Remover referências inexistentes da apresentação | contrato de relatório |
| REL-02 | Relatórios/validação/exportação | 3/7 | Parcialmente concluído | datas são validadas; margem é enviada sem validação explícita; CSV usa `result.rows` completos, não a página | relatórios 9/9; suíte total | Validar percentuais/margens e homologar exportação com backend | INT-08 |
| FUN-01 | Funcionários/exclusão | 4/5 | Parcialmente concluído | protege último admin, mas confirmação começa aberta e ativo elegível pode ir direto à exclusão | modelos/testes de funcionários | Inativação antes de exclusão, auto-proteção e confirmação correta | D5/backend |
| FUN-02 | Funcionários/acesso | 4/5 | Parcialmente concluído | edição sem senha foi ajustada; textos ainda dizem convite e existe `ConviteEnviado` | testes de modelo; inspeção | Remover fluxo de convite simulado e alinhar cópia/rota | contrato `/usuarios`, D6 |
| FUN-03 | Funcionários/lista | 3/4 | Parcialmente concluído | pesquisa/paginação existem; vazio ainda não distingue equipe vazia de busca sem resultado | testes de modelo; inspeção | Estados vazios e matriz informativa; não alterar permissões | D7 |
| CFG-01 | Configurações | 4 | Parcialmente concluído | preferência tem loading/retry/disabled; erro de senha marca erro global dos três campos | testes de settings; lint/build | Associar confirmação ao campo e extrair consulta ao padrão de hook | API de auth |
| ARQ-01 | Provider/transporte | 6 | Parcialmente concluído | `ClientesProvider` continua envolvendo rotas privadas e dispara lista/indicadores; Axios é transporte ativo | inspeção `App.jsx`/context | Restringir provider e documentar/cancelar leituras antigas | arquitetura |
| ARQ-02 | Legado/showcase | 6 | Parcialmente concluído | showcase bloqueado em produção e link só em DEV; `src/app`/`src/widgets`/CSS antigo continuam no disco | `dev-auth` + build; inspeção | Inventariar consumidores antes de remover legado | D8 |
| QA-01 | QA | 7/8 | Concluído e validado | fixtures e testes ajustados | **123/123**, lint/build | Falta homologação visual/manual e backend real | ambiente de homologação |
| D1 | Dashboard | 5 | Bloqueado pelo back-end | front preparado para `inicio`/`fim`; `/dashboard/gerencial` versionado aceita `dias` | controller backend conferido | Aprovar contrato e testar séries/totais | backend |
| D2 | Estoque | 5 | Parcialmente concluído | helper front usa limite inclusivo e preserva nulos; alertas backend usam limite inclusivo | modelos + serviço backend conferidos | Homologar todos os consumidores e inativos | backend/decisão |
| D3 | Financeiro | 5 | Bloqueado pelo back-end | tela segue DTO obrigatório atual | serviço/controller conferidos | Decidir pendente/manual/estorno e alterar contrato antes do front | backend |
| D4 | Relatórios | 5 | Parcialmente concluído | chaves efetivamente consultadas estão restritas no modelo/API | testes de relatório | Remover textos de filtros inexistentes | — |
| D5 | Funcionários | 5 | Bloqueado pelo back-end | front calcula último admin localmente; DELETE e regras concorrentes são servidor | serviço/controller conferidos | Matriz de exclusão/inativação e garantia concorrente | backend |
| D6 | Funcionários | 5 | Parcialmente concluído | edição sem senha suportada no front; convite ainda aparece na cópia/rota | testes de modelo | Confirmar fluxo direto versus convite | backend/decisão |
| D7 | Permissões | 5 | Adiado | nenhuma permissão foi alterada | inspeção de `permissions.js` | Homologar matriz em decisão separada | decisão do produto |
| D8 | Showcases | 5 | Concluído e validado | rotas de estados redirecionam em produção; link de Funcionários só aparece em DEV | `tests/dev-auth.test.mjs`; build | Nenhuma funcional no gate atual | — |
| V1 | Homologação visual | 7/8 | Implementado, aguardando validação | sidebar compactada, CSS responsivo e componentes com ARIA | lint/build; sem inspeção visual completa | Comparar com guia/Pencil, teclado, leitor de tela e zoom | design/homologação |

## Percentuais

Critério: percentual estrito = IDs funcionais **Concluído e validado / 37 IDs funcionais**. Estados parciais e “aguardando validação” não contam como concluídos. D1–D8 e V1 são decisões/validação e ficam separados.

| Etapa | Base | Concluídos validados | Percentual estrito | Situação |
|---|---:|---:|---:|---|
| 0 — preparação/diagnóstico/Spec Kit | 1 | 1 | 100% | Concluída |
| 1 — correções críticas (PRO-01, VEN-02) | 2 | 1 | 50% | PRO-01 parcial; VEN-02 concluído |
| 2 — componentes compartilhados (UI-01..08) | 8 | 0 | 0% | Todos parciais |
| 3 — inputs e filtros (ACE-01, DASH-01, CLI-01..02, EST-02, VEN-01, REL-01..02) | 9 | 0 | 0% | Implementações aguardam validação ou contrato |
| 4 — correções por módulo (CLI-03, PRO-02, EST-03, VEN-03, FOR-01..02, FIN-01..04, FUN-01..03, CFG-01) | 16 | 0 | 0% | Parcialidades e dependências |
| 5 — regras D1–D8 | 8 | 1 | 12,5% | D8 concluído; D7 adiado; D1/D3/D5 bloqueados |
| 6 — arquitetura/integração/responsividade (EST-01, ARQ-01..02) | 3 | 0 | 0% | Parcial; V1 aguarda homologação |
| 7 — homologação/QA (DASH-02, QA-01, V1) | 3 | 1 | 33,3% | QA automatizado concluído; visual pendente |
| **Front-end funcional (sem decisões/V1)** | **37** | **2** | **5,4%** | **VEN-02 e QA-01 concluídos; 29 parciais, 3 aguardando validação, 2 bloqueados e 1 não iniciado conforme matriz** |

Os percentuais são deliberadamente conservadores: “código existente” não equivale a critério de aceite concluído sem teste específico ou homologação visual.

## Respostas objetivas

- **Etapa não iniciada:** nenhuma etapa ficou totalmente sem trabalho; as Etapas 2–7 foram tocadas, mas nenhuma além da 0 está integralmente concluída.
- **Etapas iniciadas e não concluídas:** 1, 2, 3, 4, 5, 6 e 7.
- **Etapa pulada:** não; a Etapa 5 está limitada por decisões/contratos e a Etapa 7 ainda não teve homologação visual completa.
- **Tarefas não implementadas:** VEN-01 permanece não iniciado; parte de UI-01..08, ACE-01, PRO-02, FIN-01..04, FUN-01..03 e ARQ-01..02 permanece parcial.
- **Implementado e não mencionado no relatório anterior:** `DateRangeFields`, `inventory-status`, operação retomável de Produtos, isolamento de rascunho de Vendas, gate DEV de showcases, skip link, sidebar compactada e code splitting do Vite.
- **Marcados como concluídos sem aceite integral:** PRO-01 e a padronização geral não podem ser declarados concluídos; a matriz acima corrige essa interpretação.
- **Somente mocks:** os 123 testes são unitários/textuais com adapters/mocks; não comprovam ciclo completo com backend implantado, contas reais, concorrência real ou exportação real.
- **Pendências exclusivamente de front-end:** UI-01..08, ACE-01, CLI-01..03, PRO-02, EST-02/03, VEN-01/03, FOR-01/02, FIN-03/04, REL-01/02, FUN-02/03, CFG-01, parte de ARQ-02 e V1.
- **Bloqueadas pelo backend:** DASH-01/D1, FIN-02/D3, parte de PRO-01, EST-01/D2, FUN-01/D5 e decisões de contrato de D6.
- **Regra aprovada ainda não implementada:** exclusão/inativação completa de Funcionários, regras financeiras pendentes/estornos e intervalo livre do Dashboard.
- **Decisões que precisam de esclarecimento:** D1, D2, D3, D5, D6 e D7; D7 continua adiado e não foi alterado.
- **Próxima etapa recomendada:** validar contratos D1/D2/D3/D5/D6 com backend/produto; em paralelo concluir UI-01..04 e os filtros locais que não dependem de contrato; depois executar homologação visual da Etapa 7.

