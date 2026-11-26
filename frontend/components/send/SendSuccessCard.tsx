'use client';

import { useState, useEffect } from 'react';
import { CheckCircle2, AlertCircle, ArrowRight, Bookmark, X, Loader2, Check, ExternalLink, Copy } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { getExplorerTxUrl } from '@/lib/chains';

export type TransactionStage = 'PENDING' | 'SUCCESSFUL' | 'FAILED';

interface SendSuccessCardProps {
  amount?: string;
  asset?: string;
  recipientAddress?: string;
  selectedNetwork: string;
  chainName?: string;
  isInternal?: boolean;
  txHash?: string | null;
  transactionId?: string | null;
  initialStage?: TransactionStage;
  onViewHistory: () => void;
  onBackToWallet?: () => void;
}

export default function SendSuccessCard({
  amount,
  asset,
  recipientAddress,
  selectedNetwork,
  chainName,
  isInternal = false,
  txHash,
  transactionId,
  initialStage,
  onViewHistory,
  onBackToWallet,
}: SendSuccessCardProps) {
  const router = useRouter();
  const displayNetwork = chainName || (selectedNetwork.charAt(0).toUpperCase() + selectedNetwork.slice(1));

  // 3-Stage Lifecycle State: PENDING | SUCCESSFUL | FAILED
  const [stage, setStage] = useState<TransactionStage>(
    initialStage || (isInternal ? 'SUCCESSFUL' : 'PENDING')
  );
  const [currentTxHash, setCurrentTxHash] = useState<string | null>(txHash || null);
  const [failureReason, setFailureReason] = useState<string | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);

  // Save recipient states
  const [isSaved, setIsSaved] = useState<boolean | null>(null);
  const [isPromptDismissed, setIsPromptDismissed] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [saveLabel, setSaveLabel] = useState('');
  const [saveNote, setSaveNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Poll transaction lifecycle status until terminal state (SUCCESSFUL or FAILED)
  useEffect(() => {
    const lookupKey = currentTxHash || transactionId;
    if (!lookupKey || isInternal || stage !== 'PENDING') return;

    let isMounted = true;
    let pollCount = 0;
    const maxPolls = 40; // ~100s

    const interval = setInterval(async () => {
      if (!isMounted || pollCount >= maxPolls) {
        clearInterval(interval);
        return;
      }
      pollCount++;

      try {
        const res: any = await api.getTransaction(lookupKey);
        if (!isMounted || !res || !res.success) return;

        // Use sqlc-generated lifecycle stage or map status
        const serverStage: TransactionStage | undefined = res.stage;
        const tx = res.transaction;

        if (tx?.tx_hash && !currentTxHash) {
          setCurrentTxHash(tx.tx_hash);
        }

        if (serverStage === 'SUCCESSFUL' || serverStage === 'FAILED') {
          setStage(serverStage);
          if (serverStage === 'FAILED' && tx?.flag_detail) {
            setFailureReason(tx.flag_detail);
          }
          clearInterval(interval);
          return;
        }

        const rawStatus = (tx?.status || '').toLowerCase();
        if (['confirmed', 'completed', 'finalized', 'received', 'sent'].includes(rawStatus)) {
          setStage('SUCCESSFUL');
          clearInterval(interval);
        } else if (['failed', 'reorged', 'rejected', 'dropped', 'cancelled', 'expired'].includes(rawStatus)) {
          setStage('FAILED');
          if (tx?.flag_detail) {
            setFailureReason(tx.flag_detail);
          }
          clearInterval(interval);
        }
      } catch (err) {
        // Silently continue polling
      }
    }, 2500);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [currentTxHash, transactionId, isInternal, stage]);

  // Check if address is already saved
  useEffect(() => {
    if (!recipientAddress) return;
    const checkNetwork = isInternal ? 'internal' : selectedNetwork;
    api.checkSavedAddress(recipientAddress, checkNetwork)
      .then(res => {
        if (res && res.is_saved) {
          setIsSaved(true);
        } else {
          setIsSaved(false);
        }
      })
      .catch(() => {
        setIsSaved(false);
      });
  }, [recipientAddress, selectedNetwork, isInternal]);

  const handleCopyHash = () => {
    if (!currentTxHash) return;
    navigator.clipboard.writeText(currentTxHash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const explorerUrl = currentTxHash ? getExplorerTxUrl(selectedNetwork, currentTxHash) : null;

  const handleSaveRecipient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveLabel.trim() || !recipientAddress) return;

    setIsSaving(true);
    setSaveError(null);
    try {
      const net = isInternal ? 'internal' : selectedNetwork;
      await api.createSavedAddress({
        label: saveLabel.trim(),
        network: net,
        address: recipientAddress,
        asset: asset,
        note: saveNote.trim() ? saveNote.trim() : undefined,
        is_favorite: false,
      });
      setSaveSuccess(true);
      setIsSaved(true);
      setIsFormOpen(false);
    } catch (err: any) {
      setSaveError(err.message || 'Failed to save recipient');
    } finally {
      setIsSaving(false);
    }
  };

  const formatRecipient = (addr?: string) => {
    if (!addr) return '';
    if (addr.startsWith('@')) return addr;
    if (addr.length <= 16) return addr;
    return `${addr.slice(0, 8)}...${addr.slice(-6)}`;
  };

  const handleBackToWallet = () => {
    if (onBackToWallet) {
      onBackToWallet();
    } else {
      router.push('/wallet');
    }
  };

  // Render Save Recipient section
  const renderSaveRecipientWidget = () => {
    if (isSaved === null) return null;
    if (isSaved && !saveSuccess) {
      return (
        <div className="mb-6 p-3 bg-cyan/10 border border-cyan/20 rounded-xl flex items-center justify-center gap-2 text-xs text-cyan animate-fade-in">
          <Bookmark className="w-3.5 h-3.5 fill-cyan" />
          <span>This recipient is saved in your address book.</span>
        </div>
      );
    }

    if (saveSuccess) {
      return (
        <div className="mb-6 p-3 bg-success/15 border border-success/30 rounded-xl flex items-center justify-center gap-2 text-xs text-success animate-fade-in font-medium">
          <Check className="w-4 h-4" />
          <span>Recipient saved to your address book successfully!</span>
        </div>
      );
    }

    if (isPromptDismissed) return null;

    if (!isFormOpen) {
      return (
        <div className="mb-6 p-4 bg-gradient-to-r from-deep-navy/80 to-midnight/90 border border-cyan/25 rounded-2xl text-left animate-fade-in flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg shadow-cyan/5">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-cyan/15 text-cyan shrink-0 mt-0.5">
              <Bookmark className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-text-primary flex items-center gap-1.5">
                <span>Save recipient for next time?</span>
                <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-cyan/20 text-cyan">New</span>
              </div>
              <p className="text-[11px] text-text-secondary mt-0.5">
                Save this address to your address book for faster one-tap transfers.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            <button
              type="button"
              onClick={() => setIsPromptDismissed(true)}
              className="px-3 py-1.5 rounded-xl text-xs font-medium text-text-secondary hover:text-text-primary hover:bg-white/5 transition-all"
            >
              Not now
            </button>
            <button
              type="button"
              onClick={() => {
                if (isInternal && recipientAddress?.startsWith('@')) {
                  setSaveLabel(recipientAddress);
                } else {
                  setSaveLabel('');
                }
                setIsFormOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-cyan text-midnight font-bold text-xs hover:bg-cyan/90 transition-all shadow-sm"
            >
              Save address
            </button>
          </div>
        </div>
      );
    }

    // Inline Save Form
    return (
      <form
        onSubmit={handleSaveRecipient}
        className="mb-6 p-5 bg-midnight/95 border border-cyan/35 rounded-2xl text-left animate-fade-in space-y-4 shadow-xl"
      >
        <div className="flex items-center justify-between pb-2 border-b border-border/60">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-cyan" />
            <span className="text-xs font-bold text-text-primary uppercase tracking-wider">Save Recipient Details</span>
          </div>
          <button
            type="button"
            onClick={() => setIsFormOpen(false)}
            className="p-1 rounded text-text-secondary hover:text-text-primary"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {saveError && (
          <div className="p-2.5 rounded-lg bg-danger/10 border border-danger/25 text-danger text-xs">
            {saveError}
          </div>
        )}

        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-semibold text-text-secondary uppercase tracking-tight mb-1">
              Recipient Name / Label *
            </label>
            <input
              type="text"
              autoFocus
              value={saveLabel}
              onChange={e => setSaveLabel(e.target.value)}
              placeholder="e.g. My Binance wallet, Alice Personal"
              required
              className="w-full px-3 py-2 bg-deep-navy/80 border border-border focus:border-cyan rounded-xl text-xs text-text-primary placeholder:text-text-secondary/50 focus:outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-text-secondary uppercase tracking-tight mb-1">
                Network
              </label>
              <div className="px-3 py-2 bg-deep-navy/40 border border-border/50 rounded-xl text-xs text-text-secondary">
                {displayNetwork}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-text-secondary uppercase tracking-tight mb-1">
                Asset (Optional)
              </label>
              <div className="px-3 py-2 bg-deep-navy/40 border border-border/50 rounded-xl text-xs text-cyan font-semibold">
                {asset || 'Any'}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-text-secondary uppercase tracking-tight mb-1">
              Recipient Address
            </label>
            <div className="px-3 py-2 bg-deep-navy/40 border border-border/50 rounded-xl text-xs font-mono text-cyan truncate">
              {recipientAddress}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-text-secondary uppercase tracking-tight mb-1">
              Optional Note
            </label>
            <input
              type="text"
              value={saveNote}
              onChange={e => setSaveNote(e.target.value)}
              placeholder="e.g. Personal trading account"
              className="w-full px-3 py-2 bg-deep-navy/80 border border-border focus:border-cyan rounded-xl text-xs text-text-primary placeholder:text-text-secondary/50 focus:outline-none transition-all"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setIsFormOpen(false)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium text-text-secondary hover:text-text-primary"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSaving || !saveLabel.trim()}
            className="px-4 py-2 rounded-xl bg-cyan text-midnight font-bold text-xs hover:bg-cyan/90 transition-all flex items-center gap-1.5 shadow-md shadow-cyan/20 disabled:opacity-50"
          >
            {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Save recipient</span>
          </button>
        </div>
      </form>
    );
  };

  // Render 3-Stage Status Pill: PENDING | SUCCESSFUL | FAILED
  const renderStatusBadge = () => {
    switch (stage) {
      case 'SUCCESSFUL':
        return (
          <span className="text-xs font-bold px-3 py-1 rounded-full uppercase bg-success/15 text-success border border-success/30 flex items-center gap-1.5 shadow-sm shadow-success/10">
            <Check className="w-3.5 h-3.5" />
            SUCCESSFUL
          </span>
        );
      case 'FAILED':
        return (
          <span className="text-xs font-bold px-3 py-1 rounded-full uppercase bg-danger/15 text-danger border border-danger/30 flex items-center gap-1.5 shadow-sm shadow-danger/10">
            <X className="w-3.5 h-3.5" />
            FAILED
          </span>
        );
      case 'PENDING':
      default:
        return (
          <span className="text-xs font-bold px-3 py-1 rounded-full uppercase bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center gap-1.5 shadow-sm shadow-amber-500/10">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
            PENDING
          </span>
        );
    }
  };

  // Internal Transfer Success View
  if (isInternal) {
    return (
      <div className="main-card animate-fade-in text-center p-8 sm:p-12">
        <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-success" />
        </div>
        <h2 className="text-2xl font-bold text-text-primary mb-2">
          Transfer Completed!
        </h2>
        <p className="text-text-secondary mb-8 max-w-md mx-auto text-sm sm:text-base">
          Your internal transfer has been processed instantly with zero network fees.
        </p>

        <div className="p-5 bg-deep-navy/40 border border-border rounded-xl mb-6 text-left space-y-4">
          {amount && asset && (
            <div className="flex items-center justify-between pb-3 border-b border-border/50">
              <span className="text-xs text-text-secondary uppercase tracking-wider">Amount</span>
              <span className="text-base font-bold text-text-primary">
                {amount} <span className="text-cyan">{asset}</span>
              </span>
            </div>
          )}

          {recipientAddress && (
            <div className="pb-3 border-b border-border/50">
              <div className="text-xs text-text-secondary uppercase tracking-wider mb-1">Recipient</div>
              <div className="text-sm font-mono text-cyan break-all bg-card-bg/60 p-2 rounded-lg border border-border/40">
                {recipientAddress}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pb-3 border-b border-border/50">
            <span className="text-xs text-text-secondary uppercase tracking-wider">Network</span>
            <span className="text-sm font-semibold text-text-primary">
              Internal (Off-chain Instant)
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-text-secondary uppercase tracking-wider">Status</span>
            <span className="text-xs font-bold px-3 py-1 rounded-full uppercase bg-success/15 text-success border border-success/30 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              SUCCESSFUL
            </span>
          </div>
        </div>

        {/* Save recipient prompt */}
        {renderSaveRecipientWidget()}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onViewHistory}
            className="cta-button w-full flex items-center justify-center gap-2"
          >
            <span>View History</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={handleBackToWallet}
            className="secondary-button w-full flex items-center justify-center gap-2"
          >
            <span>Back to Wallet</span>
          </button>
        </div>
      </div>
    );
  }

  // On-Chain Crypto Transfer 3-Stage Lifecycle View
  return (
    <div className="main-card animate-fade-in text-center p-8 sm:p-12">
      {stage === 'SUCCESSFUL' && (
        <div className="w-20 h-20 bg-success/15 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-success/10">
          <CheckCircle2 className="w-10 h-10 text-success" />
        </div>
      )}

      {stage === 'FAILED' && (
        <div className="w-20 h-20 bg-danger/15 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-danger/10">
          <AlertCircle className="w-10 h-10 text-danger" />
        </div>
      )}

      {stage === 'PENDING' && (
        <div className="w-20 h-20 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 relative">
          <Loader2 className="w-10 h-10 text-amber-400 animate-spin" />
        </div>
      )}

      <h1 className="text-2xl sm:text-3xl font-bold text-text-primary mb-3">
        {stage === 'SUCCESSFUL' && 'Transaction Successful'}
        {stage === 'FAILED' && 'Transaction Failed'}
        {stage === 'PENDING' && 'Transaction Pending'}
      </h1>

      <p className="text-text-secondary mb-8 max-w-md mx-auto text-sm sm:text-base leading-relaxed">
        {stage === 'SUCCESSFUL' && 'Your transaction has completed successfully and blockchain confirmations have been verified.'}
        {stage === 'FAILED' && (failureReason || 'Your transaction could not be completed. Any reserved funds have been safely returned to your available balance.')}
        {stage === 'PENDING' && 'Your transaction has been submitted to the blockchain network. Funds remain reserved until confirmation depth is reached.'}
      </p>

      <div className="p-5 bg-deep-navy/40 border border-border rounded-xl mb-6 text-left space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-border/50">
          <span className="text-sm font-semibold text-text-primary">Amount Sent:</span>
          <span className="text-sm sm:text-base font-bold text-text-primary">
            {amount} <span className="text-cyan">{asset}</span>
          </span>
        </div>

        <div className="flex items-center justify-between pb-3 border-b border-border/50">
          <span className="text-sm font-semibold text-text-primary">Network:</span>
          <span className="text-sm font-semibold text-text-primary">
            {displayNetwork}
          </span>
        </div>

        <div className="flex items-center justify-between pb-3 border-b border-border/50">
          <span className="text-sm font-semibold text-text-primary">Recipient:</span>
          <span className="text-sm font-mono text-cyan" title={recipientAddress}>
            {formatRecipient(recipientAddress)}
          </span>
        </div>

        {currentTxHash && (
          <div className="pb-3 border-b border-border/50">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-text-secondary uppercase tracking-wider font-semibold">Transaction Hash</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyHash}
                  className="text-xs text-text-secondary hover:text-cyan flex items-center gap-1 transition-colors"
                  title="Copy Hash"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copiedHash ? 'Copied' : 'Copy'}</span>
                </button>
                {explorerUrl && (
                  <a
                    href={explorerUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-cyan hover:underline flex items-center gap-1"
                  >
                    <span>Explorer</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
            <div className="p-2 rounded-lg bg-card-bg/60 border border-border/40 font-mono text-xs text-text-secondary break-all">
              {currentTxHash}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-text-primary">Status:</span>
          {renderStatusBadge()}
        </div>
      </div>

      {/* Save recipient prompt */}
      {renderSaveRecipientWidget()}

      <p className="text-xs sm:text-sm text-text-secondary mb-8 max-w-md mx-auto leading-relaxed">
        {stage === 'PENDING' ? (
          <>
            You can keep this page open for live status or check your{' '}
            <Link href="/history" className="text-cyan hover:underline font-medium">
              transaction history
            </Link>{' '}
            anytime.
          </>
        ) : (
          <>
            Review the updated balances in your{' '}
            <Link href="/history" className="text-cyan hover:underline font-medium">
              transaction history
            </Link>
            .
          </>
        )}
      </p>

      <div className="flex gap-3">
        <button
          onClick={handleBackToWallet}
          className="cta-button w-full flex items-center justify-center gap-2"
        >
          <span>Back to Wallet</span>
        </button>
      </div>
    </div>
  );
}

