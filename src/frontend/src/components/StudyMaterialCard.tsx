import { Button } from '@/components/ui/button';
import { Download, Trash2, FileText, Image, File } from 'lucide-react';
import type { StudyMaterial } from '../backend';

interface StudyMaterialCardProps {
  material: StudyMaterial;
  onDelete: (id: bigint) => void;
}

export default function StudyMaterialCard({ material, onDelete }: StudyMaterialCardProps) {
  const getFileIcon = (filename: string) => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext || '')) {
      return <Image size={24} />;
    }
    if (['pdf', 'doc', 'docx', 'txt'].includes(ext || '')) {
      return <FileText size={24} />;
    }
    return <File size={24} />;
  };

  const getFileType = (filename: string) => {
    const ext = filename.split('.').pop()?.toUpperCase();
    return ext || 'FILE';
  };

  const handleDownload = () => {
    window.open(material.content_url, '_blank');
  };

  return (
    <div className="study-material-card">
      <div className="material-icon">
        {getFileIcon(material.title)}
      </div>
      <div className="material-info">
        <h3 className="material-title">{material.title}</h3>
        <span className="material-type">{getFileType(material.title)}</span>
      </div>
      <div className="material-actions">
        <Button
          onClick={handleDownload}
          className="terminal-button-secondary"
          title="Download/View"
        >
          <Download size={16} />
        </Button>
        <Button
          onClick={() => onDelete(material.id)}
          className="terminal-button-secondary"
          title="Delete"
        >
          <Trash2 size={16} />
        </Button>
      </div>
    </div>
  );
}
