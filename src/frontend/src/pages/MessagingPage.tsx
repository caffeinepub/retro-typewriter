import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetUnreadMessages, useSendMessage, useMarkMessagesAsRead } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Mail, Send } from 'lucide-react';

export default function MessagingPage() {
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState('');
  const [selectedSender, setSelectedSender] = useState<string | null>(null);
  
  const { identity } = useInternetIdentity();
  const { data: unreadMessages, isLoading } = useGetUnreadMessages();
  const sendMessage = useSendMessage();
  const markAsRead = useMarkMessagesAsRead();

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!recipient.trim() || !message.trim()) {
      toast.error('Recipient and message are required');
      return;
    }

    try {
      await sendMessage.mutateAsync({ recipient: recipient.trim(), content: message.trim() });
      toast.success('Message sent successfully');
      setRecipient('');
      setMessage('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message');
      console.error(error);
    }
  };

  const handleMarkAsRead = async (sender: string) => {
    try {
      await markAsRead.mutateAsync(sender);
      toast.success('Messages marked as read');
    } catch (error) {
      toast.error('Failed to mark messages as read');
      console.error(error);
    }
  };

  const groupedMessages = unreadMessages?.reduce((acc, msg) => {
    const key = msg.sender.toString();
    if (!acc[key]) acc[key] = [];
    acc[key].push(msg);
    return acc;
  }, {} as Record<string, typeof unreadMessages>);

  return (
    <div className="page-container">
      <div className="page-header">
        <Mail size={24} />
        <h1 className="page-title">ENCRYPTED MESSAGING</h1>
      </div>

      <div className="messaging-layout">
        <div className="terminal-panel">
          <div className="panel-header">
            <span className="panel-title">SEND MESSAGE</span>
          </div>
          <div className="panel-content">
            <form onSubmit={handleSend} className="message-form">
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
                <Label htmlFor="message" className="terminal-label">MESSAGE</Label>
                <Textarea
                  id="message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="terminal-textarea"
                  placeholder="Type your encrypted message..."
                  rows={4}
                />
              </div>
              <Button
                type="submit"
                disabled={sendMessage.isPending}
                className="terminal-button-primary"
              >
                <Send size={16} />
                {sendMessage.isPending ? 'SENDING...' : 'SEND MESSAGE'}
              </Button>
            </form>
          </div>
        </div>

        <div className="terminal-panel">
          <div className="panel-header">
            <span className="panel-title">INBOX ({unreadMessages?.length || 0} UNREAD)</span>
          </div>
          <div className="panel-content">
            {isLoading ? (
              <div className="loading-text">Loading messages...</div>
            ) : !unreadMessages || unreadMessages.length === 0 ? (
              <div className="empty-state">No unread messages</div>
            ) : (
              <div className="message-list">
                {Object.entries(groupedMessages || {}).map(([sender, messages]) => (
                  <div key={sender} className="message-group">
                    <div className="message-sender">
                      FROM: {sender.substring(0, 20)}...
                    </div>
                    {messages.map((msg, idx) => (
                      <div key={idx} className="message-item">
                        <div className="message-content">{msg.content}</div>
                      </div>
                    ))}
                    <Button
                      onClick={() => handleMarkAsRead(sender)}
                      className="terminal-button-secondary"
                      size="sm"
                    >
                      MARK AS READ
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
