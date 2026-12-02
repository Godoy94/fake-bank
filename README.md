# FakeBank

[![CI](https://github.com/Godoy94/fake-bank/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/fake-bank/actions/workflows/ci.yml)

Demonstração de internet banking no navegador. O painel mostra saldo, extrato com filtros, Pix e pagamento de boleto. Os dados são fictícios e ficam só na memória da aba: nenhum valor é enviado a uma instituição financeira.

O repositório começou como um front-end em React que lia um JSON local. Depois a interface foi reescrita em Angular, com Pix e boleto funcionando de ponta a ponta. Agora as três versões estão juntas: Angular, React e Vue. Elas fazem a mesma coisa e usam o mesmo visual: Bootstrap 5 e a mesma folha de estilo.

O nome do titular da conta de demonstração é o mesmo do mock original. Agência, conta, chave Pix e lançamentos são inventados para a interface.

## O que a demonstração faz

- Início com saldo, entradas e saídas do mês, atalhos e as últimas movimentações. O saldo pode ser ocultado.
- Extrato com busca, tipo e período. A lista e a soma acompanham o filtro.
- Pix para enviar, com validação de chave, nome e valor, e para receber, com uma chave de demonstração.
- Pagamentos para quitar um boleto fictício e para ver dados de recebimento.
- Cada envio ou pagamento entra no extrato e reduz o saldo. Dá para restaurar o cenário inicial.

A navegação entre as telas, na mesma aba, preserva o que foi feito. Recarregar a página volta ao mock original.

## Capturas de tela

O visual é o mesmo nas três versões.

![Painel inicial com saldo, resumo do mês e últimas movimentações](docs/screenshots/inicio.png)

![Extrato filtrado nos últimos 7 dias](docs/screenshots/extrato.png)

![Pix enviado e dados para receber](docs/screenshots/pix.png)

![Pagamento de boleto registrado](docs/screenshots/pagamentos.png)

![Painel em tela estreita](docs/screenshots/mobile.png)

## As três versões

É preciso o Node.js 22. Cada pasta tem o próprio `package.json` e o próprio lockfile. Entre numa delas e instale só o que ela usa.

### Angular

Angular 22, componentes standalone, sem Zone.js, signals no saldo e nos filtros, e Reactive Forms no Pix e no boleto. Os testes usam o Vitest que já vinha com o projeto.

```bash
cd angular
npm install
npm start
```

`npm run dev` faz a mesma coisa. Abra [http://localhost:4200](http://localhost:4200).

```bash
npm test
npm run build
```

O build de produção fica em `angular/dist/fake-bank/browser`.

### React

React 19, Vite e TypeScript. O estado da conta fica num store pequeno, observado pelos componentes. Os testes usam Vitest e Testing Library.

```bash
cd react
npm install
npm run dev
```

`npm start` também sobe o Vite. Abra [http://localhost:5173](http://localhost:5173).

```bash
npm test
npm run build
```

### Vue

Vue 3, Vite e TypeScript, com a Composition API. A conta é um objeto reativo injetado nas páginas. Os testes usam Vitest e Testing Library.

```bash
cd vue
npm install
npm run dev
```

`npm start` também funciona. Abra [http://localhost:5174](http://localhost:5174).

```bash
npm test
npm run build
```

## Testes

O CI, em `.github/workflows/ci.yml`, instala, testa e gera o build das três pastas em jobs separados. O badge no topo aponta para esse workflow.

Os testes cobrem a lógica de verdade, não só a presença de um texto:

- leitura de valores em real (`10,50`, `1.234,56`) e rejeição de valor ambíguo ou negativo
- saldo e resumo do mês calculados em centavos
- filtro do extrato por texto (sem acento), tipo, valor e período, inclusive no limite dos 7 dias
- CPF, e-mail, telefone, chave aleatória, linha digitável de 47 ou 48 números e data de vencimento
- Pix e boleto que recusam saldo insuficiente, nome vazio ou linha inválida, e a restauração do cenário inicial
- os fluxos na tela: ocultar saldo, filtrar o extrato, enviar um Pix e pagar um boleto

## Deploy na Vercel

O `vercel.json` na raiz publica a versão Angular. O comando de build e a pasta de saída já estão lá. Não há variáveis de ambiente.

1. Importe este repositório na Vercel.
2. O `vercel.json` instala e builda a pasta `angular`.
3. Faça o deploy.

As versões React e Vue geram um site estático em `dist/` e podem ser publicadas do mesmo jeito, apontando o projeto para a pasta correspondente.

## Acessibilidade

- Página em `pt-BR`, com link para pular ao conteúdo e com cabeçalho, navegação e conteúdo principal.
- Campos com rótulo. Erros ligados ao campo por `aria-invalid` e anunciados com `role="alert"`.
- A página atual usa `aria-current="page"`.
- Entrada e saída aparecem escritas, além da cor.
- Alvos de toque de pelo menos 44 px e menu empilhado em tela estreita.
- `prefers-reduced-motion` desliga transições.

## Estrutura

- `angular/` — app Angular, com mock, saldo, filtros e validação em `src/app/core`
- `react/` e `vue/` — as mesmas regras de negócio em `src/core`, e as telas de início, extrato, Pix e pagamentos
- `docs/screenshots/` — capturas da interface
