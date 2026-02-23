import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Map, Flag } from 'lucide-react';

export default function TerritoryPage() {
  const [url, setUrl] = useState('');
  const [claimedTerritories, setClaimedTerritories] = useState<Array<{ url: string; timestamp: string }>>([]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url.trim()) {
      toast.error('URL is required');
      return;
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      toast.error('Invalid URL format');
      return;
    }

    // Check for duplicates
    if (claimedTerritories.some(t => t.url === url)) {
      toast.error('This territory has already been claimed');
      return;
    }

    // Simulate claim
    setClaimedTerritories([
      ...claimedTerritories,
      { url, timestamp: new Date().toISOString() }
    ]);
    toast.success('Virtual territory claimed successfully');
    setUrl('');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <Map size={24} />
        <h1 className="page-title">VIRTUAL TERRITORY</h1>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">CLAIM TERRITORY</span>
        </div>
        <div className="panel-content">
          <p className="info-text">
            Claim virtual websites and URLs as digital land within the Online Country.
            Each claim is recorded with ownership data and timestamps.
          </p>
          <form onSubmit={handleClaim} className="territory-form">
            <div className="form-group">
              <Label htmlFor="url" className="terminal-label">WEBSITE URL</Label>
              <Input
                id="url"
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="terminal-input-field"
                placeholder="https://example.com"
              />
            </div>
            <Button
              type="submit"
              className="terminal-button-primary"
            >
              <Flag size={16} />
              CLAIM TERRITORY
            </Button>
          </form>
        </div>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">YOUR TERRITORIES ({claimedTerritories.length})</span>
        </div>
        <div className="panel-content">
          {claimedTerritories.length === 0 ? (
            <div className="empty-state">No territories claimed yet</div>
          ) : (
            <div className="territory-list">
              {claimedTerritories.map((territory, idx) => (
                <div key={idx} className="territory-item">
                  <div className="territory-url">{territory.url}</div>
                  <div className="territory-timestamp">
                    Claimed: {new Date(territory.timestamp).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">ALL CLAIMED TERRITORIES</span>
        </div>
        <div className="panel-content">
          <div className="empty-state">
            Territory map visualization coming soon
          </div>
        </div>
      </div>
    </div>
  );
}
