"use client";

import { useCallback, useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { WalletMultiButton } from "@solana/wallet-adapter-react-ui";
import {
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import {
  AUCTION_WALLET,
  SOLANA_NETWORK,
  explorerAddressUrl,
  explorerTxUrl,
  shortenAddress,
} from "@/lib/solana";

type Bid = {
  amountSol: number;
  message: string;
  bidder: string;
  signature: string;
  timestamp: number;
};

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "success"; signature: string }
  | { kind: "error"; message: string };

export default function AuctionApp() {
  const { connection } = useConnection();
  const { publicKey, connected, sendTransaction } = useWallet();

  const [balance, setBalance] = useState<number | null>(null);
  const [amount, setAmount] = useState("0.01");
  const [message, setMessage] = useState("");
  const [lastBid, setLastBid] = useState<Bid | null>(null);
  const [history, setHistory] = useState<Bid[]>([]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const refreshBalance = useCallback(async () => {
    if (!publicKey) {
      setBalance(null);
      return;
    }
    const lamports = await connection.getBalance(publicKey);
    setBalance(lamports / LAMPORTS_PER_SOL);
  }, [connection, publicKey]);

  useEffect(() => {
    refreshBalance();
    if (!publicKey) return;
    const id = connection.onAccountChange(publicKey, (info) => {
      setBalance(info.lamports / LAMPORTS_PER_SOL);
    });
    return () => {
      connection.removeAccountChangeListener(id);
    };
  }, [connection, publicKey, refreshBalance]);

  const handleBid = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!publicKey) return;

      const amountSol = Number(amount);
      if (!Number.isFinite(amountSol) || amountSol <= 0) {
        setStatus({ kind: "error", message: "Digite um valor em SOL válido." });
        return;
      }

      try {
        setStatus({ kind: "sending" });

        const recipient = new PublicKey(AUCTION_WALLET);
        const lamports = Math.round(amountSol * LAMPORTS_PER_SOL);

        const transaction = new Transaction().add(
          SystemProgram.transfer({
            fromPubkey: publicKey,
            toPubkey: recipient,
            lamports,
          }),
        );

        const signature = await sendTransaction(transaction, connection);

        const { blockhash, lastValidBlockHeight } =
          await connection.getLatestBlockhash();
        await connection.confirmTransaction(
          { signature, blockhash, lastValidBlockHeight },
          "confirmed",
        );

        const bid: Bid = {
          amountSol,
          message: message.trim() || "(sem mensagem)",
          bidder: publicKey.toBase58(),
          signature,
          timestamp: Date.now(),
        };

        setLastBid(bid);
        setHistory((prev) => [bid, ...prev].slice(0, 5));
        setMessage("");
        setStatus({ kind: "success", signature });
        refreshBalance();
      } catch (err) {
        setStatus({
          kind: "error",
          message:
            err instanceof Error ? err.message : "Falha ao enviar o lance.",
        });
      }
    },
    [amount, connection, message, publicKey, refreshBalance, sendTransaction],
  );

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-sky-100 via-amber-50 to-yellow-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10 sm:py-16">
        <header className="flex flex-col items-center gap-2 text-center">
          <span className="text-6xl">🦆</span>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 sm:text-4xl">
            Leilão do Pato de Borracha
          </h1>
          <p className="max-w-md text-sm text-slate-600 dark:text-slate-400">
            Conecte sua carteira Solana, veja seu saldo e dê um lance com uma
            mensagem. Rede:{" "}
            <span className="font-semibold uppercase">{SOLANA_NETWORK}</span>
          </p>
        </header>

        <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200/60 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/60">
          <WalletMultiButton />
          {connected && publicKey ? (
            <div className="flex flex-col items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
              <span>
                Carteira:{" "}
                <a
                  className="font-mono underline decoration-dotted"
                  href={explorerAddressUrl(publicKey.toBase58())}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {shortenAddress(publicKey.toBase58())}
                </a>
              </span>
              <span className="text-lg font-semibold text-slate-900 dark:text-slate-50">
                {balance === null ? "…" : `${balance.toFixed(4)} SOL`}
              </span>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Conecte a Phantom para participar do leilão.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-amber-300/60 bg-amber-50/80 p-6 shadow-sm dark:border-amber-900/60 dark:bg-amber-950/30">
          <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
            Último lance
          </h2>
          {lastBid ? (
            <div className="flex flex-col gap-1">
              <span className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                {lastBid.amountSol} SOL
              </span>
              <span className="italic text-slate-700 dark:text-slate-300">
                “{lastBid.message}”
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                de {shortenAddress(lastBid.bidder)} ·{" "}
                <a
                  className="underline decoration-dotted"
                  href={explorerTxUrl(lastBid.signature)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  ver transação
                </a>
              </span>
            </div>
          ) : (
            <p className="text-slate-600 dark:text-slate-400">
              Nenhum lance ainda — seja o primeiro a arrematar o pato!
            </p>
          )}
        </div>

        <form
          onSubmit={handleBid}
          className="flex flex-col gap-4 rounded-2xl border border-slate-200/60 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/60"
        >
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Valor do lance (SOL)
            </label>
            <input
              type="number"
              min="0"
              step="0.001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-50"
              required
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Mensagem
            </label>
            <input
              type="text"
              maxLength={140}
              placeholder="Esse pato é meu!"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-amber-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-50"
            />
          </div>

          <button
            type="submit"
            disabled={!connected || status.kind === "sending"}
            className="rounded-full bg-amber-500 px-5 py-3 font-semibold text-white transition-colors hover:bg-amber-600 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
          >
            {status.kind === "sending" ? "Enviando lance…" : "Dar lance 🏆"}
          </button>

          {status.kind === "success" && (
            <p className="text-sm text-emerald-600 dark:text-emerald-400">
              Lance confirmado!{" "}
              <a
                className="underline decoration-dotted"
                href={explorerTxUrl(status.signature)}
                target="_blank"
                rel="noopener noreferrer"
              >
                ver no explorer
              </a>
            </p>
          )}
          {status.kind === "error" && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {status.message}
            </p>
          )}
        </form>

        {history.length > 1 && (
          <div className="rounded-2xl border border-slate-200/60 bg-white/70 p-6 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Lances anteriores nesta sessão
            </h2>
            <ul className="flex flex-col gap-2">
              {history.slice(1).map((bid) => (
                <li
                  key={bid.signature}
                  className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-300"
                >
                  <span>
                    {bid.amountSol} SOL — “{bid.message}”
                  </span>
                  <span className="text-xs text-slate-400">
                    {shortenAddress(bid.bidder)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <footer className="pt-4 text-center text-xs text-slate-400 dark:text-slate-500">
          Demo educacional — sem banco de dados, lances guardados apenas nesta
          sessão do navegador.
        </footer>
      </div>
    </div>
  );
}
