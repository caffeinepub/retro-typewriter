import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { X, BookOpen, Library } from 'lucide-react';
import { useGetUserFlashcardSets, useGetUserStudyMaterials } from '../hooks/useQueries';
import FlashcardViewer from './FlashcardViewer';
import { useFlashcardSession } from '../hooks/useFlashcardSession';
import type { FlashcardSet } from '../backend';

interface StudyToolsPanelProps {
  onClose: () => void;
}

export default function StudyToolsPanel({ onClose }: StudyToolsPanelProps) {
  const [activeTab, setActiveTab] = useState<'flashcards' | 'materials'>('flashcards');
  const [selectedSet, setSelectedSet] = useState<FlashcardSet | null>(null);

  const { data: flashcardSets = [] } = useGetUserFlashcardSets();
  const { data: studyMaterials = [] } = useGetUserStudyMaterials();

  const {
    currentIndex,
    currentCard,
    nextCard,
    previousCard,
    markAsKnown,
    markAsNeedsReview,
    cardStatuses,
  } = useFlashcardSession(selectedSet?.cards || []);

  return (
    <div className="study-tools-overlay">
      <div className="study-tools-panel">
        <div className="panel-header">
          <h2 className="panel-title">STUDY TOOLS</h2>
          <Button onClick={onClose} className="terminal-button-secondary">
            <X size={16} />
          </Button>
        </div>

        <div className="study-tabs">
          <button
            className={`study-tab ${activeTab === 'flashcards' ? 'active' : ''}`}
            onClick={() => setActiveTab('flashcards')}
          >
            <BookOpen size={16} />
            FLASHCARDS
          </button>
          <button
            className={`study-tab ${activeTab === 'materials' ? 'active' : ''}`}
            onClick={() => setActiveTab('materials')}
          >
            <Library size={16} />
            MATERIALS
          </button>
        </div>

        <div className="study-content">
          {activeTab === 'flashcards' && (
            <>
              {!selectedSet ? (
                <div className="study-list">
                  {flashcardSets.length === 0 ? (
                    <div className="empty-state">No flashcard sets available</div>
                  ) : (
                    flashcardSets.map((set) => (
                      <div
                        key={set.id.toString()}
                        className="study-item"
                        onClick={() => setSelectedSet(set)}
                      >
                        <span className="study-item-title">{set.title}</span>
                        <span className="study-item-count">{set.cards.length} cards</span>
                      </div>
                    ))
                  )}
                </div>
              ) : (
                <div className="mini-flashcard-viewer">
                  <Button
                    onClick={() => setSelectedSet(null)}
                    className="terminal-button-secondary"
                    style={{ marginBottom: '1rem' }}
                  >
                    ← BACK TO SETS
                  </Button>
                  {currentCard && (
                    <FlashcardViewer
                      card={currentCard}
                      onPrevious={previousCard}
                      onNext={nextCard}
                      onMarkKnown={markAsKnown}
                      onMarkNeedsReview={markAsNeedsReview}
                      hasPrevious={currentIndex > 0}
                      hasNext={currentIndex < (selectedSet?.cards.length || 0) - 1}
                      cardStatus={cardStatuses[currentIndex]}
                    />
                  )}
                </div>
              )}
            </>
          )}

          {activeTab === 'materials' && (
            <div className="study-list">
              {studyMaterials.length === 0 ? (
                <div className="empty-state">No study materials available</div>
              ) : (
                studyMaterials.map((material) => (
                  <div
                    key={material.id.toString()}
                    className="study-item"
                    onClick={() => window.open(material.content_url, '_blank')}
                  >
                    <span className="study-item-title">{material.title}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
