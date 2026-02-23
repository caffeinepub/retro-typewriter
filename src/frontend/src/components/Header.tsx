import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useCountUnreadMessages, useGetBalance, useIsCallerAdmin } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Mail, FileText, Coins, Building2, Landmark, Map, Newspaper, Home, BookOpen, Library } from 'lucide-react';

export default function Header() {
  const navigate = useNavigate();
  const { login, clear, loginStatus, identity } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: unreadCount } = useCountUnreadMessages();
  const { data: balance } = useGetBalance();
  const { data: isAdmin } = useIsCallerAdmin();

  const isAuthenticated = !!identity;
  const disabled = loginStatus === 'logging-in';

  const handleAuth = async () => {
    if (isAuthenticated) {
      await clear();
      queryClient.clear();
      navigate({ to: '/' });
    } else {
      try {
        await login();
      } catch (error: any) {
        console.error('Login error:', error);
        if (error.message === 'User is already authenticated') {
          await clear();
          setTimeout(() => login(), 300);
        }
      }
    }
  };

  return (
    <header className="terminal-header">
      <div className="header-title" onClick={() => navigate({ to: '/' })}>
        <span className="title-bracket">[</span>
        <span className="title-text">ONLINE COUNTRY</span>
        <span className="title-bracket">]</span>
      </div>

      {isAuthenticated && (
        <nav className="terminal-nav">
          <button onClick={() => navigate({ to: '/' })} className="nav-button">
            <Home size={16} />
            <span>HOME</span>
          </button>
          <button onClick={() => navigate({ to: '/messages' })} className="nav-button">
            <Mail size={16} />
            <span>MESSAGES</span>
            {unreadCount && Number(unreadCount) > 0 && (
              <Badge className="nav-badge">{Number(unreadCount)}</Badge>
            )}
          </button>
          <button onClick={() => navigate({ to: '/documents' })} className="nav-button">
            <FileText size={16} />
            <span>DOCS</span>
          </button>
          <button onClick={() => navigate({ to: '/flashcards' })} className="nav-button">
            <BookOpen size={16} />
            <span>FLASHCARDS</span>
          </button>
          <button onClick={() => navigate({ to: '/study-materials' })} className="nav-button">
            <Library size={16} />
            <span>STUDY</span>
          </button>
          <button onClick={() => navigate({ to: '/tokens' })} className="nav-button">
            <Coins size={16} />
            <span>TOKENS</span>
            {balance && <span className="token-display">{Number(balance)}</span>}
          </button>
          <button onClick={() => navigate({ to: '/business' })} className="nav-button">
            <Building2 size={16} />
            <span>BUSINESS</span>
          </button>
          <button onClick={() => navigate({ to: '/government' })} className="nav-button">
            <Landmark size={16} />
            <span>GOV</span>
            {isAdmin && <Badge className="admin-badge">ADMIN</Badge>}
          </button>
          <button onClick={() => navigate({ to: '/territory' })} className="nav-button">
            <Map size={16} />
            <span>TERRITORY</span>
          </button>
          <button onClick={() => navigate({ to: '/news' })} className="nav-button">
            <Newspaper size={16} />
            <span>NEWS</span>
          </button>
        </nav>
      )}

      <Button
        onClick={handleAuth}
        disabled={disabled}
        className="auth-button"
        variant="outline"
      >
        {loginStatus === 'logging-in' ? 'CONNECTING...' : isAuthenticated ? 'LOGOUT' : 'LOGIN'}
      </Button>
    </header>
  );
}
