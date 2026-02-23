import { useState } from 'react';
import { useSaveCallerUserProfile } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

export default function ProfileSetup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const saveProfile = useSaveCallerUserProfile();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Name is required');
      return;
    }

    try {
      await saveProfile.mutateAsync({
        name: name.trim(),
        email: email.trim() || undefined,
      });
      toast.success('Profile created successfully');
    } catch (error) {
      toast.error('Failed to create profile');
      console.error(error);
    }
  };

  return (
    <div className="terminal-container">
      <div className="scanlines" />
      <div className="profile-setup-container">
        <div className="terminal-panel">
          <div className="panel-header">
            <span className="panel-title">CITIZEN REGISTRATION</span>
          </div>
          <div className="panel-content">
            <p className="setup-message">
              Welcome to the Online Country experiment. Please register your identity to become a citizen.
            </p>
            <form onSubmit={handleSubmit} className="setup-form">
              <div className="form-group">
                <Label htmlFor="name" className="terminal-label">NAME *</Label>
                <Input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="terminal-input-field"
                  placeholder="Enter your name"
                  required
                />
              </div>
              <div className="form-group">
                <Label htmlFor="email" className="terminal-label">EMAIL (Optional)</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="terminal-input-field"
                  placeholder="Enter your email"
                />
              </div>
              <Button
                type="submit"
                disabled={saveProfile.isPending}
                className="terminal-button-primary"
              >
                {saveProfile.isPending ? 'REGISTERING...' : 'REGISTER AS CITIZEN'}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
