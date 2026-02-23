import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Check, X } from 'lucide-react';
import type { Flashcard } from '../backend';

interface FlashcardViewerProps {
  card: Flashcard;
  onPrevious: () => void;
  onNext: () => void;
  onMarkKnown: () => void;
  onMarkNeedsReview: () => void;
  hasPrevious: boolean;
  hasNext: boolean;
  cardStatus?: 'known' | 'needs-review' | 'not-reviewed';
}

export default function FlashcardViewer({
  card,
  onPrevious,
  onNext,
  onMarkKnown,
  onMarkNeedsReview,
  hasPrevious,
  hasNext,
  cardStatus = 'not-reviewed',
}: FlashcardViewerProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleNext = () => {
    setIsFlipped(false);
    onNext();
  };

  const handlePrevious = () => {
    setIsFlipped(false);
    onPrevious();
  };

  const handleMarkKnown = () => {
    onMarkKnown();
    setIsFlipped(false);
    if (hasNext) {
      onNext();
    }
  };

  const handleMarkNeedsReview = () => {
    onMarkNeedsReview();
    setIsFlipped(false);
    if (hasNext) {
      onNext();
    }
  };

  return (
    <div className="flashcard-viewer">
      <div 
        className={`flashcard ${isFlipped ? 'flipped' : ''}`}
        onClick={handleFlip}
      >
        <div className="flashcard-inner">
          <div className="flashcard-front">
            <div className="flashcard-label">QUESTION</div>
            <div className="flashcard-content">{card.question}</div>
            <div className="flashcard-hint">Click to flip</div>
          </div>
          <div className="flashcard-back">
            <div className="flashcard-label">ANSWER</div>
            <div className="flashcard-content">{card.answer}</div>
            <div className="flashcard-hint">Click to flip back</div>
          </div>
        </div>
      </div>

      {cardStatus !== 'not-reviewed' && (
        <div className={`card-status-badge ${cardStatus}`}>
          {cardStatus === 'known' ? 'KNOWN' : 'NEEDS REVIEW'}
        </div>
      )}

      <div className="flashcard-controls">
        <Button
          onClick={handlePrevious}
          disabled={!hasPrevious}
          className="terminal-button-secondary"
        >
          <ChevronLeft size={16} />
          PREVIOUS
        </Button>

        <div className="assessment-buttons">
          <Button
            onClick={handleMarkNeedsReview}
            className="terminal-button-secondary needs-review-btn"
          >
            <X size={16} />
            NEEDS REVIEW
          </Button>
          <Button
            onClick={handleMarkKnown}
            className="terminal-button-primary known-btn"
          >
            <Check size={16} />
            KNOWN
          </Button>
        </div>

        <Button
          onClick={handleNext}
          disabled={!hasNext}
          className="terminal-button-secondary"
        >
          NEXT
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
}
