import { useState, useEffect } from 'react';
import type { Flashcard } from '../backend';

type CardStatus = 'known' | 'needs-review' | 'not-reviewed';
type ReviewMode = 'sequential' | 'random';

export function useFlashcardSession(cards: Flashcard[]) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reviewMode, setReviewMode] = useState<ReviewMode>('sequential');
  const [cardStatuses, setCardStatuses] = useState<Record<number, CardStatus>>({});
  const [reviewedCards, setReviewedCards] = useState<Set<number>>(new Set());
  const [shuffledIndices, setShuffledIndices] = useState<number[]>([]);

  useEffect(() => {
    if (cards.length > 0) {
      const indices = cards.map((_, idx) => idx);
      setShuffledIndices(shuffleArray([...indices]));
    }
  }, [cards]);

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const getActualIndex = (displayIndex: number): number => {
    if (reviewMode === 'random' && shuffledIndices.length > 0) {
      return shuffledIndices[displayIndex] || 0;
    }
    return displayIndex;
  };

  const currentCard = cards.length > 0 ? cards[getActualIndex(currentIndex)] : null;
  const totalCards = cards.length;
  const reviewedCount = reviewedCards.size;

  const nextCard = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const previousCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const markAsKnown = () => {
    const actualIndex = getActualIndex(currentIndex);
    setCardStatuses({ ...cardStatuses, [actualIndex]: 'known' });
    setReviewedCards(new Set(reviewedCards).add(actualIndex));
  };

  const markAsNeedsReview = () => {
    const actualIndex = getActualIndex(currentIndex);
    setCardStatuses({ ...cardStatuses, [actualIndex]: 'needs-review' });
    setReviewedCards(new Set(reviewedCards).add(actualIndex));
  };

  const toggleReviewMode = () => {
    const newMode = reviewMode === 'sequential' ? 'random' : 'sequential';
    setReviewMode(newMode);
    setCurrentIndex(0);
    if (newMode === 'random') {
      setShuffledIndices(shuffleArray(cards.map((_, idx) => idx)));
    }
  };

  const resetSession = () => {
    setCurrentIndex(0);
    setCardStatuses({});
    setReviewedCards(new Set());
    if (reviewMode === 'random') {
      setShuffledIndices(shuffleArray(cards.map((_, idx) => idx)));
    }
  };

  return {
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
  };
}
