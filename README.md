# GitHub Timeline

Digite um nome de usuário do GitHub e veja os repositórios públicos dele organizados em uma
linha do tempo.

**Site:** https://pedroviniciusmd.github.io/repo-timeline/

## Stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/) para desenvolvimento e build
- [oxlint](https://oxc.rs/docs/guide/usage/linter) para lint
- `fetch` nativo e `useState` (sem bibliotecas de HTTP ou de estado)
- CSS puro com variáveis CSS

## Como rodar

Requisitos: [Node.js](https://nodejs.org/) e npm.

```sh
npm install      # instala as dependências
npm run dev      # servidor local de desenvolvimento
npm run build    # checa os tipos e gera o site em dist/
npm run lint     # roda o oxlint
```

## Licença

[MIT](LICENSE)
