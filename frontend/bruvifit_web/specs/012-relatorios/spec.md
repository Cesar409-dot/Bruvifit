# Relatórios reais e downloads
Manter Vendas (início, fim, pagamento e categoria), Estoque (fornecedor por ID e nível), Financeiro (status) e Produtos (categoria e margem mínima/máxima). As etiquetas dos cartões derivam dessas opções reais. Remover promessas de depósito, conta, centro de custo e marca. O relatório de Estoque também segue [D2](../009-estoque-endpoints/spec.md). A filtragem e os cálculos no servidor preservam sua autoridade.

Validar datas, ordem, números finitos e faixas numéricas/percentuais antes de consultar. Preservar os limites do respectivo domínio e os extremos opcionais já aceitos. Inversão mantém resultado, totais, página e filtro aplicado, com erro junto ao campo. Aplicar/limpar validamente volta à primeira página. Rascunho não dispara busca em blur. Uma data única é válida. O piso temporal do Dashboard não se aplica.

**Aceite.** Com mais de dez linhas, exportar todas as linhas elegíveis a partir da página 2. Alterar um campo sem aplicar, inclusive para um intervalo inválido, não altera o recorte exportado. Comparar totais, ordenação, cabeçalhos e filtros na mesma base estável. Preservar PDF de Vendas/Financeiro, CSV de Estoque/Produtos e o CSV de Vendas construído sobre a prévia integral. Prévia e exportação do servidor são leituras distintas: se a base mudar entre elas, filtros iguais não garantem um snapshot idêntico. Para paridade exata sob escrita concorrente, ver INT-08 no [plano](../001-padronizacao-frontend/plan.md#dependências-de-servidor).

Requisito autorizado: preservar os quatro cards em /relatorios; Gerar abre /relatorios/{vendas,estoque,financeiro,produtos}; Exportar baixa imediatamente PDF/CSV correspondente. Telas usam shell, componentes, CSS e tokens existentes, conforme constituição e visual-guidelines. Pedido explícito autoriza backend e telas além do escopo frontend local. Sem commits, push ou DDL.

## Contratos e critérios

- GET /relatorios/{tipo}: contrato único title, emittedAt, filters, criteria, metrics, columns, rows, groups, options. Todos os dados filtrados, indicadores calculados no servidor antes da paginação visual. GET /relatorios/{tipo}/{pdf|csv} usa exatamente a mesma consulta/cálculos. Vendas e Financeiro PDF, Estoque e Produtos CSV; tipos/formatos/filtros inválidos retornam 400.
- Vendas efetivas: CONCLUIDO, ENTREGUE, FINALIZADO; pedidos abertos/cancelados não geram receita realizada de venda. Data pedido e pagamento previsto do pedido, sem confundir recebimento. Categoria filtra itens; total filtrado usa subtotais dos itens selecionados, total original do pedido é informativo e somado uma vez sem filtro de categoria. Sem junção a financeiro que multiplique itens.
- Estoque: saldo_estoque de Produto, todos os produtos como dashboard; zero Sem estoque, positivo <= mínimo Baixo, mínimo/saldo ausentes indisponíveis. Custo cadastrado custo_materia_prima, mesma base da dashboard (não preço de venda). Fornecedores agregados à parte por produto, sem multiplicar saldo. Sem depósito no modelo.
- Financeiro: receitas/despesas não canceladas/estornadas para competência; somente RECEBIDO/PAGO para fluxo realizado. PENDENTE não recebido. Linhas canceladas podem ser consultadas, mas não entram nos totais. Sem contas/centros inexistentes.
- Produtos: uma linha por produto, inclusive sem vendas; quantidade e receita dos itens de pedidos efetivos. Margem bruta estimada a custo atual somente se há custo e receita positiva; não equivale a margem histórica auditada. Sem marca no modelo.
- CSV UTF-8 BOM, ponto e vírgula, aspas duplicadas, multiline e proteção contra fórmulas. PDF real Apache PDFBox 3.0.8, Apache 2.0, necessário para geração/validação, com quebras, cabeçalhos repetidos e paginação. Nenhuma outra biblioteca nova.
- Axios autenticado, responseType blob, Content-Disposition exposto no CORS apenas a origens já permitidas; validar formato antes de baixar, revogar object URL, trava imediata por relatório contra duplo clique, loading/erro claros.

## Plano e validação

1. Schema vivo e contratos analisados, branch limpa e HEAD==origin/develop.
2. Repositório JDBC de projeções, serviço read-only central, DTO do relatório e exportador PDF/CSV; endpoints JWT.
3. Conectar cards, quatro rotas intermediárias reutilizando uma página parametrizada, filtros/opções reais e totalizadores do servidor; sem mudar o CSS dos cards.
4. Testar cálculos com múltiplos itens, cancelados, pendentes, ausência de custo, filtros/vazio, PDF multipágina/render e CSV adversarial; JWT/headers/erros; testes frontend, lint/build e regressões.
5. Validar com MySQL somente leitura e downloads no navegador, conferir conteúdo/arquivos e ausência de alterações nos dados.
