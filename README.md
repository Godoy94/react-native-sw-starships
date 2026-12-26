# Hangar Star Wars — React Native (Expo)

Hangar mobile de **naves de Star Wars** feito com **React Native + Expo (SDK 58) + TypeScript**. Explore as 36 naves da [SWAPI](https://swapi.info/) (API pública e sem chave), veja a **ficha técnica** (hiperdrive, tripulação, custo em créditos, carga e mais), **compare duas naves lado a lado** e monte sua **frota favorita**, salva no aparelho com AsyncStorage. Funciona em **iOS, Android e Web** (react-native-web), sem backend nem segredos.

<p align="center">
  <img src="docs/screenshot.png" alt="Hangar de naves de Star Wars com filtros de hiperdrive e classe" width="300" />
</p>

## Funcionalidades

- **Hangar**: cards com nome, classe traduzida, hiperdrive, tripulação e custo em créditos.
- **Busca** por nave, modelo, fabricante ou classe, tolerante a acentos e maiúsculas.
- **Filtros** por hiperdrive (rápidas < 1.0, padrão 1.0 a 2.0, lentas > 2.0) e por classe, e **ordenação** por nome, hiperdrive, custo e comprimento (valores desconhecidos sempre no fim).
- **Ficha técnica**: modelo, fabricante, classe, custo, comprimento, velocidade atmosférica, tripulação, passageiros, carga, consumíveis, hiperdrive, MGLT, filmes e outras naves da mesma classe.
- **Comparador lado a lado**: escolha duas naves, veja qual leva vantagem em cada característica (hiperdrive e custo: menor é melhor) e o placar final; inverta os lados ou limpe.
- **Frota favorita** persistida no AsyncStorage (Zustand `persist`), com atalho para comparar, remoção individual e limpeza com confirmação.
- **Estados de carregamento, erro com "Tentar novamente" e vazio**.
- **Visual espacial escuro com detalhes em amarelo**, pensado primeiro para celular, com rótulos de acessibilidade.

> Os nomes das naves e modelos vêm da API em inglês; toda a interface, classes e unidades estão em português.

## Stack

- Expo SDK 58, React Native 0.89, React 19, TypeScript (strict)
- Expo Router (navegação baseada em arquivos)
- Zustand + `@react-native-async-storage/async-storage`
- react-native-web (execução no navegador)
- Jest (`jest-expo`) + `@testing-library/react-native`
- ESLint (`eslint-config-expo`)
- GitHub Actions (lint, type check, testes e export web) em Node 22

## Estrutura de pastas

```
src/
├── app/          # Rotas (Expo Router): hangar, comparador, frota e ficha técnica
├── components/   # Cards, abas, busca, chips, botões e estados
├── services/     # Cliente HTTP e serviço da SWAPI
├── store/        # Frota e seleção do comparador persistidas no AsyncStorage
├── hooks/        # useAsync, useHydrated
├── utils/        # Formatação de números da SWAPI, traduções, filtros e comparação
├── theme/        # Paleta escura
├── types/        # Tipos do domínio
└── __tests__/    # Testes das telas
```

## Como rodar

Requer Node.js 22 ou superior.

```bash
npm install
npx expo start
```

Depois:

- **Expo Go (celular)**: instale o app **Expo Go**, escaneie o QR code exibido no terminal (celular e computador na mesma rede).
- **Emulador**: pressione `a` (Android) ou `i` (iOS, somente macOS).
- **Navegador**: pressione `w` ou rode `npm run web`.

### Scripts

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Jest (jest-expo + Testing Library)
npm run build:web   # expo export --platform web (gera dist/)
```

## API

- `https://swapi.info/api/starships` — lista completa de naves.
- `https://swapi.info/api/starships/{id}` — ficha de uma nave.

## Licença

Projeto de portfólio, uso livre para estudo. Star Wars é marca da Lucasfilm; este projeto não é afiliado.
