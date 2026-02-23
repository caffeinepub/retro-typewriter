import { useState } from 'react';
import { useGetBalance, useTransfer } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Coins, Send } from 'lucide-react';

export default function TokensPage() {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const { data: balance, isLoading } = useGetBalance();
  const transfer = useTransfer();

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!recipient.trim() || !amount) {
      toast.error('Recipient and amount are required');
      return;
    }

    const transferAmount = BigInt(amount);
    if (transferAmount <= 0) {
      toast.error('Amount must be greater than 0');
      return;
    }

    try {
      await transfer.mutateAsync({ to: recipient.trim(), amount: transferAmount });
      toast.success('Tokens transferred successfully');
      setRecipient('');
      setAmount('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to transfer tokens');
      console.error(error);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <Coins size={24} />
        <h1 className="page-title">TOKEN SYSTEM</h1>
      </div>

      <div className="token-balance-panel">
        <div className="balance-display">
          <div className="balance-label">YOUR BALANCE</div>
          <div className="balance-amount">
            {isLoading ? '...' : Number(balance || 0)} TOKENS
          </div>
        </div>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">TRANSFER TOKENS</span>
        </div>
        <div className="panel-content">
          <form onSubmit={handleTransfer} className="transfer-form">
            <div className="form-group">
              <Label htmlFor="recipient" className="terminal-label">RECIPIENT PRINCIPAL ID</Label>
              <Input
                id="recipient"
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="terminal-input-field"
                placeholder="Enter principal ID"
              />
            </div>
            <div className="form-group">
              <Label htmlFor="amount" className="terminal-label">AMOUNT</Label>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="terminal-input-field"
                placeholder="Enter amount"
                min="1"
              />
            </div>
            <Button
              type="submit"
              disabled={transfer.isPending}
              className="terminal-button-primary"
            >
              <Send size={16} />
              {transfer.isPending ? 'TRANSFERRING...' : 'TRANSFER TOKENS'}
            </Button>
          </form>
        </div>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">HOW TO EARN TOKENS</span>
        </div>
        <div className="panel-content">
          <div className="info-text">
            <p>• Write quality sentences on the home page</p>
            <p>• AI evaluates grammar, clarity, and structure</p>
            <p>• Earn 1-5 tokens per sentence based on quality</p>
            <p>• Use tokens for transactions within the country</p>
          </div>
        </div>
      </div>
    </div>
  );
}
