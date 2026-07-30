# 🦆 Leilão do Pato de Borracha

Um mini app Web3 onde você conecta a carteira **Phantom**, vê seu saldo em **SOL**
e dá um lance (valor + mensagem) em um leilão de patinho de borracha — tudo
registrado on-chain, na **Devnet** da Solana.

> 🎓 Projeto de aprendizado inicial do curso **Let's Co Create — Bloco 4**.
> Construído para praticar integração com carteiras Solana em um front-end Next.js.

---

## ✨ O que o app faz

- 🔌 **Conecta a carteira Phantom** via Solana Wallet Adapter
- 💰 **Mostra o saldo em SOL** da carteira conectada, atualizado em tempo real
- 🏆 **Envia lances on-chain**: cada lance é uma transferência real de SOL para a
  carteira do leilão, assinada pela sua Phantom
- 📝 **Mensagem junto do lance**, guardada apenas na sessão do navegador (sem
  banco de dados)
- 🔍 **Link direto para o Solana Explorer** de cada transação confirmada
- 🥇 Sempre mostra o **último lance** em destaque, com histórico da sessão logo
  abaixo

---

## 🎬 Demonstração

### 1. Tela inicial do leilão

Conexão da carteira e início do leilão, ainda sem nenhum lance dado.

![Tela inicial do leilão](docs/media/lance-inicial.gif)

### 2. Transação confirmada na Devnet

Depois de dar um lance, o app permite abrir a transação direto no Solana
Explorer (Devnet) e mostra o último lance atualizado na tela.

![Transação confirmada na Devnet](docs/media/transacao-devnet.gif)

### 3. Um lance maior se sobrepõe

Quando alguém dá um lance maior, ele se torna o novo "último lance" em
destaque, empurrando o anterior para o histórico da sessão.

![Lance maior se sobrepondo ao anterior](docs/media/lance-maior.gif)

---

## 🛠️ Stack

- [Next.js 16](https://nextjs.org) (App Router + Turbopack)
- [React 19](https://react.dev)
- [Tailwind CSS 4](https://tailwindcss.com)
- [@solana/web3.js](https://github.com/anza-xyz/solana-web3.js)
- [Solana Wallet Adapter](https://github.com/anza-xyz/wallet-adapter) (`wallet-adapter-react`, `wallet-adapter-react-ui`, `wallet-adapter-wallets`)

## 🚀 Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

### Configurando a Phantom para Devnet

Por padrão a Phantom só mostra a Mainnet. Para testar o leilão sem gastar SOL
de verdade:

1. Abra a Phantom → ⚙️ **Configurações** → **Developer Settings**
2. Ative **Testnet Mode**
3. No seletor de rede da Phantom, escolha **Solana Devnet**
4. Sem saldo? Pegue SOL de teste grátis em https://faucet.solana.com

### Variáveis de ambiente (opcionais)

Copie `.env.local.example` para `.env.local` se quiser customizar:

| Variável | Descrição | Padrão |
|---|---|---|
| `NEXT_PUBLIC_SOLANA_NETWORK` | Rede usada (`devnet`, `testnet`, `mainnet-beta`) | `devnet` |
| `NEXT_PUBLIC_SOLANA_RPC_URL` | Endpoint RPC customizado | cluster público da rede acima |
| `NEXT_PUBLIC_AUCTION_WALLET` | Endereço que recebe os lances | carteira devnet de demonstração |

## 📁 Estrutura

```
src/
├─ app/
│  ├─ layout.tsx        # Provider da carteira + fontes
│  └─ page.tsx          # Página principal
├─ components/
│  ├─ WalletContextProvider.tsx   # Contexto do Wallet Adapter (Phantom)
│  └─ AuctionApp.tsx              # UI do leilão (saldo, form de lance, histórico)
└─ lib/
   └─ solana.ts          # Config de rede, carteira do leilão e helpers de Explorer
```

## ⚠️ Aviso

Este é um projeto **educacional**. Não há banco de dados — os lances vivem
apenas na sessão do navegador e desaparecem ao recarregar a página. Use
sempre a **Devnet** para testar; a carteira do leilão é uma conta de
demonstração sem valor real.
