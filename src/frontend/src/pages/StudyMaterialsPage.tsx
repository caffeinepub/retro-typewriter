import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, Trash2, Download, Library } from 'lucide-react';
import { toast } from 'sonner';
import { useGetUserStudyMaterials, useAddStudyMaterial, useDeleteStudyMaterial } from '../hooks/useQueries';
import { ExternalBlob } from '../backend';
import StudyMaterialCard from '../components/StudyMaterialCard';

export default function StudyMaterialsPage() {
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: studyMaterials = [], isLoading } = useGetUserStudyMaterials();
  const addMaterial = useAddStudyMaterial();
  const deleteMaterial = useDeleteStudyMaterial();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const blob = ExternalBlob.fromBytes(bytes).withUploadProgress((percentage) => {
        setUploadProgress(percentage);
      });

      const contentUrl = blob.getDirectURL();
      const title = file.name;

      await addMaterial.mutateAsync({ title, contentUrl });
      toast.success('Study material uploaded successfully!');
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload study material');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDelete = async (materialId: bigint) => {
    if (!confirm('Are you sure you want to delete this study material?')) return;

    try {
      await deleteMaterial.mutateAsync(materialId);
      toast.success('Study material deleted');
    } catch (error) {
      toast.error('Failed to delete study material');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <Library size={32} />
        <h1 className="page-title">STUDY MATERIALS</h1>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <h2 className="panel-title">UPLOAD STUDY MATERIAL</h2>
        </div>
        <div className="panel-content">
          <p className="info-text" style={{ marginBottom: '1rem' }}>
            Upload PDFs, text files, images, and other educational resources to access while studying or writing papers.
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.txt,.doc,.docx,.png,.jpg,.jpeg,.gif"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="terminal-button-primary"
          >
            <Upload size={16} />
            {uploading ? `UPLOADING... ${uploadProgress}%` : 'UPLOAD FILE'}
          </Button>
        </div>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <h2 className="panel-title">YOUR STUDY MATERIALS</h2>
        </div>
        <div className="panel-content">
          {isLoading ? (
            <div className="empty-state">Loading study materials...</div>
          ) : studyMaterials.length === 0 ? (
            <div className="empty-state">No study materials yet. Upload files to get started!</div>
          ) : (
            <div className="study-materials-grid">
              {studyMaterials.map((material) => (
                <StudyMaterialCard
                  key={material.id.toString()}
                  material={material}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
