import { useState, useEffect, useRef } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useDeposit, useCreateAccount, useGetBalance } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import StudyToolsPanel from '../components/StudyToolsPanel';
import { BookOpen } from 'lucide-react';

export default function HomePage() {
  const [text, setText] = useState('');
  const [sentenceCount, setSentenceCount] = useState(0);
  const [showStudyTools, setShowStudyTools] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { identity } = useInternetIdentity();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: balance } = useGetBalance();
  const deposit = useDeposit();
  const createAccount = useCreateAccount();

  const isAuthenticated = !!identity;

  useEffect(() => {
    if (textareaRef.current && isAuthenticated) {
      textareaRef.current.focus();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    // Count sentences (simple: split by . ! ?)
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    setSentenceCount(sentences.length);
  }, [text]);

  const evaluateSentenceQuality = (sentence: string): number => {
    // Simple AI-like quality evaluation
    const words = sentence.trim().split(/\s+/);
    const wordCount = words.length;
    
    // Quality factors
    let score = 0;
    
    // Length (5-20 words is ideal)
    if (wordCount >= 5 && wordCount <= 20) score += 3;
    else if (wordCount >= 3) score += 1;
    
    // Capitalization
    if (sentence[0] === sentence[0].toUpperCase()) score += 1;
    
    // Punctuation
    if (/[.!?]$/.test(sentence.trim())) score += 1;
    
    // Variety (unique words)
    const uniqueWords = new Set(words.map(w => w.toLowerCase()));
    if (uniqueWords.size / wordCount > 0.7) score += 2;
    
    return Math.min(score, 5); // Max 5 tokens per sentence
  };

  const handleEvaluate = async () => {
    if (!text.trim()) {
      toast.error('Please write something first');
      return;
    }

    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    let totalTokens = 0;

    for (const sentence of sentences) {
      const quality = evaluateSentenceQuality(sentence);
      totalTokens += quality;
    }

    try {
      // Create account if it doesn't exist
      if (balance === BigInt(0)) {
        try {
          await createAccount.mutateAsync();
        } catch (error: any) {
          if (!error.message.includes('already exists')) {
            throw error;
          }
        }
      }

      await deposit.mutateAsync(BigInt(totalTokens));
      toast.success(`Earned ${totalTokens} tokens! Quality evaluation complete.`);
      setText('');
      setSentenceCount(0);
    } catch (error) {
      toast.error('Failed to award tokens');
      console.error(error);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="terminal-welcome">
        <div className="welcome-panel">
          <h1 className="welcome-title">
            <span className="title-bracket">[</span>
            WELCOME TO THE ONLINE COUNTRY EXPERIMENT
            <span className="title-bracket">]</span>
          </h1>
          <p className="welcome-text">
            A digital nation where quality writing earns you currency. Build businesses, claim territory, 
            and participate in governance. Your words have value here.
          </p>
          <p className="welcome-text">
            Login to begin your journey as a citizen of the online country.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="home-content">
        <div className="welcome-message">
          Welcome, <span className="user-name">{userProfile?.name || 'Citizen'}</span>
        </div>

        <div className="typing-section">
          <div className="sentence-gauge">
            <span className="gauge-label">SENTENCES:</span>
            <span className="gauge-count">{sentenceCount}</span>
            <div className="gauge-bar">
              <div 
                className="gauge-fill" 
                style={{ width: `${Math.min((sentenceCount / 10) * 100, 100)}%` }}
              />
            </div>
          </div>

          <div className="typing-area">
            <textarea
              ref={textareaRef}
              className="terminal-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your quality sentences here... Each sentence will be evaluated for token rewards."
            />
          </div>

          <div className="action-bar">
            <Button
              onClick={handleEvaluate}
              disabled={!text.trim() || deposit.isPending}
              className="terminal-button-primary"
            >
              {deposit.isPending ? 'EVALUATING...' : 'EVALUATE & EARN TOKENS'}
            </Button>
            <Button
              onClick={() => setShowStudyTools(!showStudyTools)}
              className="terminal-button-secondary"
              style={{ marginLeft: '1rem' }}
            >
              <BookOpen size={16} />
              {showStudyTools ? 'HIDE STUDY TOOLS' : 'SHOW STUDY TOOLS'}
            </Button>
          </div>
        </div>
      </div>

      {showStudyTools && (
        <StudyToolsPanel onClose={() => setShowStudyTools(false)} />
      )}
    </>
  );
}
