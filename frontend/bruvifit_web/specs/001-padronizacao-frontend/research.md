# Diagnóstico e decisões de pesquisa

## Linha de base e investigação dos 11 testes

Em 2026-12-01, a suíte registrou 147 testes, 136 aprovados e 11 falhas. Lint passou e o build passou com aviso de bundle grande. As falhas combinam mocks e expectativas antigas de sessão, fixture de senha incompatível com D6, aliases antigos de Produtos, avaliação rasa de componentes e um teste de preferências que não expande o componente real. O resultado orienta testes, sem alterar código nesta etapa.

## Dependências de servidor

| ID | Regra | Endpoint atual | Comportamento atual e esperado | DTOs/validações | Legado | Critérios e testes |
|---|---|---|---|---|---|---|
| INT-01 | D1 | dashboard gerencial | 7/28/90 hoje; esperado início/fim SP, hoje inclusivo, sem futuro | Map atual e datas validadas | aliases preservados | cartões, séries e exportação na mesma janela |
| INT-02 | D2 | estoque/alertas | divergência em zero e mínimo nulo; esperado zero sem estoque, positivo até mínimo baixo | helper único | alertas históricos | fronteiras, inativo sem notificação |
| INT-03 | D3 | financeiro | request atual rejeita pendente; esperado manual/automático e vínculos explícitos | FinanceiroRequest/Response condicionais | legado classificado | transação e idempotência |
| INT-04 | D3 | pedidos/{id}/cancelar | percorre itens; esperado compensar uma vez e cancelar pendências | PedidoComItens e versão | cancelado sem nova mutação | repetição e parcial |
| INT-05 | D5 | usuários | concorrência sem trava coletiva; esperado proteção no servidor | UsuarioRequest, hash preservado | vínculos impedem exclusão | último admin e própria conta |
| INT-06 | D6 | auth/me e auth/me/senha | esperado criação com senha e edição sem trocar credencial | senha forte sem hash na resposta | convite removido | criação, edição e troca própria |
| INT-07 | PRO-01 | produtos | POST sem idempotência e SKU nulo; esperado pré-validação e retomada | ProdutoRequest e chave futura | IDs e aliases mantidos | retry desconhecido bloqueado |
| INT-08 | Relatórios | /relatorios/* | exportação pode ler versão diferente; snapshot apenas se exigido | DTOs atuais | sem novas dimensões | conjunto aplicado coerente |
| INT-09 | VEN-02 | pedidos/com-itens | rascunho global; esperado dono por usuário e sessão | PedidoComItensRequest | aliases preservados | recarga, retry e troca de conta |

FRONT cobre UI e acessibilidade. BACK cobre regras, transações, DTOs, ACL e concorrência. INTEGRAÇÃO cobre contratos, sessão, retries, exportações e fixtures.

## Baseline

O bloco abaixo preserva a fotografia histórica registrada no início do trabalho. Na repetição de 2026-12-01, lint passou, build passou com aviso de bundle grande e a suíte completa ficou em 136/147.

Executado antes das alterações:

- `npm run lint`: passou.
- `node --test tests/funcionarios-model.test.mjs`: 6 passaram.
- `npm run build`: falhou ao resolver `react-router-dom` a partir de `src/main.jsx`; a dependência está em `package.json` e `package-lock.json`, mas ausente em `node_modules` (`npm ls react-router-dom` vazio). Falha preexistente/ambiental.

## Evidências

| Área | Arquivos | Atual | Padrão recomendado | Risco/ação |
|---|---|---|---|---|
| Roteamento | `src/main.jsx`, `src/App.jsx` | `BrowserRouter` e rotas React Router são ativos | Manter React Router como única navegação ativa | Baixo em Produtos; corrigido nesta entrega |
| Roteamento legado | `src/app/App.jsx`, `src/app/router/module-routes.js`, `src/widgets/*` | Implementação hash paralela e não montada pelo `main.jsx` | Não remover sem confirmar referências/deploy | Médio; pendência separada |
| Produtos | `src/pages/produtos/model/navigation.js` e consumidores | `window.location.hash` apesar de `BrowserRouter` | Injetar `useNavigate` nos componentes | Baixo, coberto por testes de código |
| Tokens | `src/styles/tokens.css`, `src/index.css` | aliases e valores duplicados | Consolidar após inventário de consumidores | Médio/alto; não alterar nesta fatia |
| CSS global | `src/styles/global.css`, `src/index.css`, `src/app/styles.css` | três camadas globais com sobreposição | Definir entrypoint e remover duplicação em PR próprio | Alto, exige comparação visual |
| Responsividade | `src/styles/global.css` | `body { min-width: 1280px }` | Validar com produto antes de remover | Médio; pendência |
| UI | `src/components/ui`, páginas | Button/Field compartilhados coexistem com Buttons/Fields locais | Migrar somente equivalências comprovadas | Médio; inventário pendente |
| UI | `src/pages/produtos/ui/index.jsx`, `cadastro/ui/index.jsx`, `detalhe/ui/index.jsx`, `funcionarios/ui/components/UI.jsx` | Buttons/Fields locais duplicam `src/components/ui`; `Card` local também existe | Comparar props, CSS e semântica antes de migrar | Médio; risco visual e de comportamento |
| HTTP | `src/shared/api/http-client.js`, APIs de Produtos/Funcionários | shared usa `fetch`, retorna `{ status, data }` e não lança por HTTP não-2xx; consumidores têm tratamento de erro com formato Axios | Definir contrato comum e normalização de erros sem migração automática | Alto; não alterar |
| Testes | `tests/` | dois arquivos Node nativos, sem script `test` | adicionar testes somente para contratos alterados | Baixo; teste de navegação adicionado/atualizado se necessário |

## Roteamento confirmado

`src/main.jsx` monta `BrowserRouter` e `src/App.jsx` registra `/acesso`, `/clientes`, `/produtos`, `/funcionarios/*` e fallback. `src/app/App.jsx` não é importado por `main.jsx`. `src/widgets/sidebar/index.jsx` e `src/pages/produtos/model/navigation.js` ainda escrevem hash; a primeira correção segura é remover o uso ativo do hash em Produtos. O legado permanece para decisão posterior.

## Token conflict register

- `--cor-borda`: `#A8C5B8` em `tokens.css` versus `#DDE3DC` observado em `index.css`/guia.
- Texto auxiliar: `#444444` versus `#6B746F`.
- Topbar: `72px` em token atual versus `80px` Figma.
- Card: `12px` em token atual versus `14px` em parte do CSS.
- `--cor-erro: #B42318`, borda de erro `#E3A9A2` e ação semântica Figma `#A13F35` não têm mapeamento único aprovado.
- `min-width: 1280px` conflita com responsividade proposta, ainda não homologada.

## Integrações e acessibilidade observadas

- `src/pages/produtos/api/products-repository.js` possui mock local persistido e repositório API, com endpoints ainda dependentes de contrato externo; isso deve permanecer explícito.
- `src/pages/funcionarios/api/funcionariosRepository.js` marca endpoints como não confirmados e implementa demo em `localStorage`; não converter isso em integração real.
- `src/components/ui/TextField.jsx` e `SelectField.jsx` já associam labels, erros e `aria-describedby`; componentes locais de Produtos não têm o mesmo contrato e devem ser avaliados antes de substituição.
- `src/components/layout/Sidebar.jsx` usa `NavLink` e semântica de navegação; o widget legado usa buttons com hash e não deve ser misturado ao shell ativo.

## Decisões não tomadas

Não migrar a aplicação inteira para `src/app/App.jsx`, não apagar legado, não escolher token vencedor, não migrar fetch/Axios e não remover `min-width` até haver aprovação e comparação visual/contratual.
