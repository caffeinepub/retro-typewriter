import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, Trash2, BookOpen } from 'lucide-react';
import { toast } from 'sonner';
import { useGetUserFlashcardSets, useUploadFlashcardSet, useDeleteFlashcardSet } from '../hooks/useQueries';
import { parseFlashcardFile } from '../utils/flashcardParser';
import FlashcardStudyInterface from '../components/FlashcardStudyInterface';
import type { FlashcardSet } from '../backend';

export default function FlashcardsPage() {
  const [selectedSet, setSelectedSet] = useState<FlashcardSet | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: flashcardSets = [], isLoading } = useGetUserFlashcardSets();
  const uploadSet = useUploadFlashcardSet();
  const deleteSet = useDeleteFlashcardSet();

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const cards = await parseFlashcardFile(file);
      
      if (cards.length === 0) {
        toast.error('No valid flashcards found in file');
        return;
      }

      const title = file.name.replace(/\.(json|csv)$/i, '');
      await uploadSet.mutateAsync({ title, cards });
      toast.success(`Uploaded ${cards.length} flashcards successfully!`);
      
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to upload flashcards');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (setId: bigint) => {
    if (!confirm('Are you sure you want to delete this flashcard set?')) return;

    try {
      await deleteSet.mutateAsync(setId);
      toast.success('Flashcard set deleted');
      if (selectedSet && selectedSet.id === setId) {
        setSelectedSet(null);
      }
    } catch (error) {
      toast.error('Failed to delete flashcard set');
    }
  };

  if (selectedSet) {
    return (
      <FlashcardStudyInterface
        flashcardSet={selectedSet}
        onBack={() => setSelectedSet(null)}
      />
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <BookOpen size={32} />
        <h1 className="page-title">FLASHCARDS</h1>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <h2 className="panel-title">UPLOAD FLASHCARD SET</h2>
        </div>
        <div className="panel-content">
          <p className="info-text" style={{ marginBottom: '1rem' }}>
            Upload flashcard sets in JSON or CSV format. JSON format: array of objects with "question" and "answer" fields. 
            CSV format: two columns (question, answer).
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv"
            onChange={handleFileUpload}
            style={{ display: 'none' }}
          />
          <Button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="terminal-button-primary"
          >
            <Upload size={16} />
            {uploading ? 'UPLOADING...' : 'UPLOAD FILE'}
          </Button>
        </div>
      </div>

      <div className="terminal-panel">
        <div className="panel-header">
          <h2 className="panel-title">YOUR FLASHCARD SETS</h2>
        </div>
        <div className="panel-content">
          {isLoading ? (
            <div className="empty-state">Loading flashcard sets...</div>
          ) : flashcardSets.length === 0 ? (
            <div className="empty-state">No flashcard sets yet. Upload a file to get started!</div>
          ) : (
            <div className="flashcard-sets-grid">
              {flashcardSets.map((set) => (
                <div key={set.id.toString()} className="flashcard-set-card">
                  <div className="set-info">
                    <h3 className="set-title">{set.title}</h3>
                    <p className="set-count">{set.cards.length} cards</p>
                  </div>
                  <div className="set-actions">
                    <Button
                      onClick={() => setSelectedSet(set)}
                      className="terminal-button-primary"
                      style={{ flex: 1 }}
                    >
                      STUDY
                    </Button>
                    <Button
                      onClick={() => handleDelete(set.id)}
                      className="terminal-button-secondary"
                      disabled={deleteSet.isPending}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
