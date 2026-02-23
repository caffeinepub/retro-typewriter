import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ChevronLeft, ChevronRight, Shuffle, List } from 'lucide-react';
import FlashcardViewer from './FlashcardViewer';
import { useFlashcardSession } from '../hooks/useFlashcardSession';
import type { FlashcardSet } from '../backend';

interface FlashcardStudyInterfaceProps {
  flashcardSet: FlashcardSet;
  onBack: () => void;
}

export default function FlashcardStudyInterface({ flashcardSet, onBack }: FlashcardStudyInterfaceProps) {
  const {
    currentIndex,
    currentCard,
    reviewMode,
    cardStatuses,
    reviewedCount,
    totalCards,
    nextCard,
    previousCard,
    markAsKnown,
    markAsNeedsReview,
    toggleReviewMode,
    resetSession,
  } = useFlashcardSession(flashcardSet.cards);

  const [showOnlyNeedsReview, setShowOnlyNeedsReview] = useState(false);

  const needsReviewCards = flashcardSet.cards.filter((_, idx) => 
    cardStatuses[idx] === 'needs-review'
  );

  const handleToggleFocusedPractice = () => {
    setShowOnlyNeedsReview(!showOnlyNeedsReview);
    resetSession();
  };

  const cardsToStudy = showOnlyNeedsReview ? needsReviewCards : flashcardSet.cards;
  const progress = totalCards > 0 ? (reviewedCount / totalCards) * 100 : 0;

  return (
    <div className="page-container">
      <div className="page-header">
        <Button onClick={onBack} className="terminal-button-secondary">
          <ArrowLeft size={16} />
          BACK
        </Button>
        <h1 className="page-title">{flashcardSet.title}</h1>
      </div>

      <div className="study-controls">
        <Button
          onClick={toggleReviewMode}
          className="terminal-button-secondary"
        >
          <Shuffle size={16} />
          {reviewMode === 'sequential' ? 'SEQUENTIAL' : 'RANDOM'}
        </Button>
        <Button
          onClick={handleToggleFocusedPractice}
          className="terminal-button-secondary"
          disabled={needsReviewCards.length === 0}
        >
          <List size={16} />
          {showOnlyNeedsReview ? 'ALL CARDS' : 'NEEDS REVIEW ONLY'}
        </Button>
        <Button
          onClick={resetSession}
          className="terminal-button-secondary"
        >
          RESET SESSION
        </Button>
      </div>

      <div className="progress-panel">
        <div className="progress-info">
          <span>Progress: {reviewedCount} / {totalCards} cards reviewed</span>
          <span>Card {currentIndex + 1} of {cardsToStudy.length}</span>
        </div>
        <div className="progress-bar-container">
          <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {currentCard && (
        <FlashcardViewer
          card={currentCard}
          onPrevious={previousCard}
          onNext={nextCard}
          onMarkKnown={markAsKnown}
          onMarkNeedsReview={markAsNeedsReview}
          hasPrevious={currentIndex > 0}
          hasNext={currentIndex < cardsToStudy.length - 1}
          cardStatus={cardStatuses[currentIndex]}
        />
      )}

      {!currentCard && (
        <div className="terminal-panel">
          <div className="panel-content">
            <div className="empty-state">
              {showOnlyNeedsReview 
                ? 'No cards marked as "needs review". Great job!'
                : 'No cards available in this set.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
