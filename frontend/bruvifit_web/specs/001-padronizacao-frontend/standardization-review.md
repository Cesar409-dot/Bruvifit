# Revisao de padronizacao das telas

## Escopo analisado

Foram comparadas as areas Produtos, Clientes, Financeiro e Funcionarios, incluindo listagens, formularios, detalhes, estados, filtros, indicadores, tabelas e modais.

## Ponto de referencia

Clientes ja consumia os componentes compartilhados de `src/components/ui` e `src/components/layout`. Esse foi o padrao de composicao usado, sem criar uma nova estrutura de pagina.

## Componentes consolidados

- `src/components/ui/StatusBadge.jsx`: estados semanticos com texto, foco visivel e suporte a `span` ou `button`. Usado por Produtos, Clientes, Financeiro e Funcionarios.
- `src/components/ui/StatCard.jsx`: recebeu `className` opcional e passou a ser usado pelos indicadores de Produtos e Financeiro, alem de Clientes.
- `src/components/layout/PageHeader.jsx`: passou a compor tambem Produtos e Financeiro.
- `src/components/ui/FilterBar.jsx`: padroniza grade responsiva, ordem das acoes, foco e botoes de limpeza/aplicacao em Produtos, Clientes e Funcionarios.
- `src/components/ui/TextField.jsx` e `src/components/ui/SelectField.jsx`: passaram a ser usados nos filtros de Produtos e Clientes; Funcionarios usa adaptadores locais sobre os mesmos componentes.
- O Financeiro passou a usar `FilterBar`, `Card`, `TextField` e `SelectField` com data inicial, data final, tipo e forma de pagamento. Os indicadores, graficos e tabela sao recalculados a partir do resultado filtrado; a data inicial maior que a final e rejeitada com mensagem associada aos campos.

## Componentes preservados

Filtros, tabelas, botoes locais e formularios de Funcionarios nao foram migrados em massa. Seus contratos de props, estados de loading/erro, navegacao e interacoes ainda diferem; uma migracao ampla exigiria aprovacao visual e testes de comportamento proprios.

## Divergencias registradas

- O shell ativo usa React Router e os componentes compartilhados; o legado em `src/app` e `src/widgets` permanece fora desta refatoracao.
- O Financeiro permanece com Chart.js, conforme `specs/002-chartjs-financeiro`.
- Tokens duplicados e conflitos de nomenclatura continuam pendentes conforme `visual-guidelines.md`.

## Registro de continuidade — auditoria 2026-12-01

A execução foi confrontada novamente com o diagnóstico original. A suíte atual tem 123 testes aprovados, mas isso valida modelos, adapters e regressões textuais; não substitui homologação visual nem integração com contas/backend reais. A matriz individual e o cálculo conservador de conclusão estão em [auditoria-conclusao-2026-12-01.md](./auditoria-conclusao-2026-12-01.md).

O próximo marco recomendado é validar D1, D2, D3, D5 e D6 com os contratos responsáveis, enquanto as pendências exclusivamente de front-end (componentes compartilhados, filtros, estados, foco e acessibilidade) são concluídas. D7 continua adiado e não houve alteração de permissões. Nenhuma mudança funcional foi feita nesta auditoria.

## Execução da Etapa 2 — 2026-12-01

Foram padronizados botões/links, campos, intervalos de data, paginação e estados de notificação. O shell recebeu ajustes responsivos para tablet/mobile; breadcrumbs e links ativos da sidebar foram corrigidos para acessibilidade. A validação automatizada terminou com 123/123 testes, lint, build e `git diff --check` aprovados. UI-07 mantém uma pendência explícita: aplicar trap de foco completo aos modais legados. A Etapa 3 não foi iniciada.
