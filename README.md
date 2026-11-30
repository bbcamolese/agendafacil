# AgendaFácil – Sistema web de agendamento de serviços

Projeto Integrador: Programação WEB – CST em Análise e Desenvolvimento de Sistemas – UNISA (2026/4)
Autor: Bruno Barbosa Camolese (RA 5824508)
Orientadora: Profa. Ingrid Batista Conceição

## Sobre
Aplicação web para pequenos prestadores de serviço (barbearias, salões, clínicas, oficinas) organizarem clientes, serviços e horários, evitando conflitos de agenda e oferecendo indicadores simples de faturamento.

## Funcionalidades
- Cadastro de clientes (nome padronizado, telefone com máscara, e-mail opcional, bloqueio de telefone duplicado)
- Cadastro de serviços (duração e preço)
- Agendamentos com validação de conflito de horário, horário de funcionamento e domingos
- Agenda semanal em forma de matriz (horários × dias), com clique para agendar
- Pesquisa sequencial por nome e pesquisa binária recursiva por código
- Painel com contadores, faturamento, ticket médio e serviço mais/menos realizado
- Backup e restauração em JSON; dados de exemplo para demonstração

## Tecnologias
HTML5, CSS3 (Flexbox/Grid, responsivo) e JavaScript (ES6) puro. Os dados ficam no `localStorage` do navegador; não é necessário servidor nem instalação.

## Como executar
1. Baixe ou clone o repositório.
2. Abra o arquivo `index.html` em um navegador atualizado (Chrome, Edge ou Firefox).
3. No **Painel**, clique em **Carregar dados de exemplo** para ver o sistema com dados.

Versão on-line (GitHub Pages): habilite em *Settings → Pages → Branch: main / root*.

## Testes automatizados
Com o Node.js instalado:
```
node testes/testes.js
```

## Estrutura
```
index.html          página única (SPA) com as telas do sistema
css/style.css       estilos e layout responsivo
js/algoritmos.js    funções puras: pesquisa, ordenação, matriz, strings, estatísticas
js/dados.js         persistência dos registros no localStorage
js/app.js           interface: eventos, formulários e renderização das tabelas
testes/testes.js    25 testes automatizados das funções de algoritmos.js
```
