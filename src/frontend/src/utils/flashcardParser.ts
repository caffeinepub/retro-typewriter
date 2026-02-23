import type { Flashcard } from '../backend';

export async function parseFlashcardFile(file: File): Promise<Flashcard[]> {
  const text = await file.text();
  const extension = file.name.split('.').pop()?.toLowerCase();

  if (extension === 'json') {
    return parseJSON(text);
  } else if (extension === 'csv') {
    return parseCSV(text);
  } else {
    throw new Error('Unsupported file format. Please use JSON or CSV.');
  }
}

function parseJSON(text: string): Flashcard[] {
  try {
    const data = JSON.parse(text);
    
    if (!Array.isArray(data)) {
      throw new Error('JSON must be an array of flashcard objects');
    }

    const flashcards: Flashcard[] = [];
    
    for (const item of data) {
      if (!item.question || !item.answer) {
        throw new Error('Each flashcard must have "question" and "answer" fields');
      }
      
      flashcards.push({
        question: String(item.question).trim(),
        answer: String(item.answer).trim(),
      });
    }

    return flashcards;
  } catch (error: any) {
    throw new Error(`Invalid JSON format: ${error.message}`);
  }
}

function parseCSV(text: string): Flashcard[] {
  try {
    const lines = text.split('\n').filter(line => line.trim());
    
    if (lines.length === 0) {
      throw new Error('CSV file is empty');
    }

    const flashcards: Flashcard[] = [];
    
    // Skip header if it looks like a header
    const startIndex = lines[0].toLowerCase().includes('question') ? 1 : 0;
    
    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Simple CSV parsing (handles basic cases)
      const parts = line.split(',').map(part => part.trim().replace(/^["']|["']$/g, ''));
      
      if (parts.length < 2) {
        throw new Error(`Line ${i + 1}: CSV must have at least 2 columns (question, answer)`);
      }
      
      const question = parts[0];
      const answer = parts[1];
      
      if (!question || !answer) {
        throw new Error(`Line ${i + 1}: Question and answer cannot be empty`);
      }
      
      flashcards.push({
        question,
        answer,
      });
    }

    if (flashcards.length === 0) {
      throw new Error('No valid flashcards found in CSV');
    }

    return flashcards;
  } catch (error: any) {
    throw new Error(`Invalid CSV format: ${error.message}`);
  }
}
