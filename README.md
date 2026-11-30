# FakeBank

Demonstração de internet banking no navegador. O painel mostra saldo, extrato com filtros, Pix e pagamento de boleto. Os dados são fictícios e ficam só na memória da aba: nenhum valor é enviado a uma instituição financeira.

A primeira versão deste repositório era um front-end em React que lia um JSON local (início, extrato e menu) e deixava Pix e Pagamentos como atalhos. Esta versão reescreve a interface em Angular, mantém essas quatro áreas e completa o fluxo.

O nome do titular da conta de demonstração é o mesmo do mock original do repositório. Agência, conta, chave Pix e lançamentos são fictícios, criados para a interface.

## O que a demonstração faz

- Início com saldo, entradas e saídas do mês, atalhos e as últimas movimentações. O saldo pode ser ocultado.
- Extrato com busca, tipo e período. A lista e a soma acompanham o filtro.
- Pix para enviar, com formulário reativo, e para receber, com uma chave de demonstração.
- Pagamentos para quitar um boleto fictício e para ver dados de recebimento.
- Cada envio ou pagamento entra no extrato e reduz o saldo. Dá para restaurar o cenário inicial.

A navegação entre as telas, na mesma aba, preserva o que foi feito. Recarregar a página volta ao mock original.

## Capturas de tela

![Painel inicial com saldo, resumo do mês e últimas movimentações](docs/screenshots/inicio.png)

![Extrato filtrado nos últimos 7 dias](docs/screenshots/extrato.png)

![Pix enviado e dados para receber](docs/screenshots/pix.png)

![Pagamento de boleto registrado](docs/screenshots/pagamentos.png)

![Painel em tela estreita](docs/screenshots/mobile.png)

## Stack

- Angular 22, com componentes standalone, sem Zone.js e com signals no saldo, no extrato e nos filtros
- Reactive Forms na transferência Pix e no pagamento de boleto
- Bootstrap 5
- Vitest e TypeScript
- Publicação estática na Vercel

## Como executar

É preciso o Node.js 22.

```bash
npm install
npm start
```

Abra [http://localhost:4200](http://localhost:4200).

```bash
npm test
npm run build
```

O build de produção fica em `dist/fake-bank/browser`.

## Deploy na Vercel

O `vercel.json` define o comando de build, a pasta de saída e o rewrite das rotas para `index.html`. Não há variáveis de ambiente.

1. Importe este repositório na Vercel.
2. O comando `npm run build` e a saída `dist/fake-bank/browser` já vêm do `vercel.json`.
3. Faça o deploy.

## Demonstração online

Substitua pelo endereço do deploy:

https://seu-projeto.vercel.app

## Acessibilidade

- Página em `pt-BR`, com link para pular ao conteúdo e com cabeçalho, navegação e conteúdo principal.
- Campos com rótulo. Erros ligados ao campo por `aria-invalid` e anunciados com `role="alert"`.
- A página atual usa `aria-current="page"`.
- Entrada e saída aparecem escritas, além da cor.
- Alvos de toque de pelo menos 44 px e menu empilhado em tela estreita.
- `prefers-reduced-motion` desliga transições.

## Estrutura

- `src/app/core` — mock, saldo, filtros e validação
- `src/app/pages` — início, extrato, Pix e pagamentos
- `src/app/shared` — lista de movimentações
