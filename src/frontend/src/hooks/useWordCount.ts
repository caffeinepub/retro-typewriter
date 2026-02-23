import { useMemo } from 'react';

/**
 * Custom hook that calculates word count from a text string.
 * Words are counted by splitting on whitespace and filtering empty strings.
 */
export function useWordCount(text: string): number {
  return useMemo(() => {
    if (!text || text.trim().length === 0) {
      return 0;
    }
    
    // Split on whitespace and filter out empty strings
    const words = text
      .trim()
      .split(/\s+/)
      .filter(word => word.length > 0);
    
    return words.length;
  }, [text]);
}
