Sistema Web de Controle de Estoque desenvolvido em HTML, CSS e JavaScript puro. Permite o gerenciamento completo de produtos (CRUD), registro de dados fiscais (NF-e, lote, fabricação e validade), baixa de estoque com histórico automático das saídas e acompanhamento por meio de um dashboard que se recalcula em tempo real conforme os filtros aplicados.

Principais recursos:
Cadastro e edição com validação automática de datas e alertas de vencimento.

Baixa de produção com cálculo imediato do novo saldo e log de retiradas.

Filtros combinados por busca textual, categoria, status de validade e período (Geral, Anual, Mensal e Diário), além de ordenação nas colunas.

Exportação e backup em CSV (compatível com Excel) e JSON.

Versão Demo: utiliza login simulado e localStorage com dados fictícios, sem expor credenciais reais. Na versão de produção, a autenticação e a persistência são feitas via Supabase (PostgreSQL + Auth + RLS).
