import { useState } from 'react';
import { useAddDocument } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { FileText, Upload } from 'lucide-react';

export default function DocumentsPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const addDocument = useAddDocument();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error('Please select a file');
      return;
    }

    try {
      setUploadProgress(0);
      await addDocument.mutateAsync(selectedFile);
      toast.success('Document uploaded successfully');
      setSelectedFile(null);
      setUploadProgress(0);
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload document');
      console.error(error);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <FileText size={24} />
        <h1 className="page-title">DOCUMENT STORAGE</h1>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">UPLOAD DOCUMENT</span>
        </div>
        <div className="panel-content">
          <div className="upload-section">
            <div className="form-group">
              <Label htmlFor="file" className="terminal-label">SELECT FILE</Label>
              <Input
                id="file"
                type="file"
                onChange={handleFileSelect}
                className="terminal-input-field"
              />
            </div>
            {selectedFile && (
              <div className="file-info">
                <div className="info-label">SELECTED:</div>
                <div className="info-value">{selectedFile.name}</div>
                <div className="info-label">SIZE:</div>
                <div className="info-value">{(selectedFile.size / 1024).toFixed(2)} KB</div>
              </div>
            )}
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || addDocument.isPending}
              className="terminal-button-primary"
            >
              <Upload size={16} />
              {addDocument.isPending ? 'UPLOADING...' : 'UPLOAD DOCUMENT'}
            </Button>
          </div>
        </div>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <span className="panel-title">YOUR DOCUMENTS</span>
        </div>
        <div className="panel-content">
          <div className="empty-state">
            Document listing feature coming soon. Documents are securely stored.
          </div>
        </div>
      </div>
    </div>
  );
}
