import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Newspaper, Send } from 'lucide-react';

export default function NewsPage() {
  const [outletName, setOutletName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [guidelines, setGuidelines] = useState('');

  const handleSubmitOutlet = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!outletName.trim() || !purpose.trim() || !guidelines.trim()) {
      toast.error('All fields are required');
      return;
    }

    toast.success('News outlet application submitted for AI and admin review');
    setOutletName('');
    setPurpose('');
    setGuidelines('');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <Newspaper size={24} />
        <h1 className="page-title">FREE PRESS</h1>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">NEWS OUTLET APPLICATION</span>
        </div>
        <div className="panel-content">
          <p className="info-text">
            Apply to establish an approved news outlet. All applications are reviewed by AI
            and admin to ensure journalistic standards and editorial integrity.
          </p>
          <form onSubmit={handleSubmitOutlet} className="outlet-form">
            <div className="form-group">
              <Label htmlFor="outletName" className="terminal-label">OUTLET NAME *</Label>
              <Input
                id="outletName"
                type="text"
                value={outletName}
                onChange={(e) => setOutletName(e.target.value)}
                className="terminal-input-field"
                placeholder="Enter news outlet name"
              />
            </div>
            <div className="form-group">
              <Label htmlFor="purpose" className="terminal-label">PURPOSE *</Label>
              <Textarea
                id="purpose"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="terminal-textarea"
                placeholder="Describe your outlet's mission and focus"
                rows={3}
              />
            </div>
            <div className="form-group">
              <Label htmlFor="guidelines" className="terminal-label">EDITORIAL GUIDELINES *</Label>
              <Textarea
                id="guidelines"
                value={guidelines}
                onChange={(e) => setGuidelines(e.target.value)}
                className="terminal-textarea"
                placeholder="Outline your editorial standards and practices"
                rows={3}
              />
            </div>
            <Button
              type="submit"
              className="terminal-button-primary"
            >
              <Send size={16} />
              SUBMIT APPLICATION
            </Button>
          </form>
        </div>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">NEWS FEED</span>
        </div>
        <div className="panel-content">
          <div className="empty-state">
            No articles published yet. Be the first approved outlet!
          </div>
        </div>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">APPROVED OUTLETS</span>
        </div>
        <div className="panel-content">
          <div className="empty-state">
            No approved news outlets yet
          </div>
        </div>
      </div>
    </div>
  );
}
