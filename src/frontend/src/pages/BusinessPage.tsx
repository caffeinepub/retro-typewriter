import { useState } from 'react';
import { useSubmitBusinessTemplate } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Building2, Send } from 'lucide-react';

export default function BusinessPage() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const submitBusiness = useSubmitBusinessTemplate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim() || !description.trim() || !address.trim()) {
      toast.error('All fields are required');
      return;
    }

    try {
      await submitBusiness.mutateAsync({
        name: name.trim(),
        description: description.trim(),
        address: address.trim(),
      });
      toast.success('Business application submitted for AI review');
      setName('');
      setDescription('');
      setAddress('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit business application');
      console.error(error);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <Building2 size={24} />
        <h1 className="page-title">BUSINESS REGISTRY</h1>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">BUSINESS APPLICATION</span>
        </div>
        <div className="panel-content">
          <p className="info-text">
            Submit your business application for AI and admin review. Approved businesses
            will be registered as official entities within the Online Country.
          </p>
          <form onSubmit={handleSubmit} className="business-form">
            <div className="form-group">
              <Label htmlFor="name" className="terminal-label">BUSINESS NAME *</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="terminal-input-field"
                placeholder="Enter business name"
              />
            </div>
            <div className="form-group">
              <Label htmlFor="description" className="terminal-label">DESCRIPTION *</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="terminal-textarea"
                placeholder="Describe your business purpose and services"
                rows={4}
              />
            </div>
            <div className="form-group">
              <Label htmlFor="address" className="terminal-label">VIRTUAL ADDRESS *</Label>
              <Input
                id="address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="terminal-input-field"
                placeholder="Enter virtual address or URL"
              />
            </div>
            <Button
              type="submit"
              disabled={submitBusiness.isPending}
              className="terminal-button-primary"
            >
              <Send size={16} />
              {submitBusiness.isPending ? 'SUBMITTING...' : 'SUBMIT APPLICATION'}
            </Button>
          </form>
        </div>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">APPROVED BUSINESSES</span>
        </div>
        <div className="panel-content">
          <div className="empty-state">
            No approved businesses yet. Be the first to establish a company!
          </div>
        </div>
      </div>
    </div>
  );
}
