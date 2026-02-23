import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createRouter, createRootRoute, createRoute, Outlet } from '@tanstack/react-router';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { Toaster } from '@/components/ui/sonner';
import Header from './components/Header';
import ProfileSetup from './components/ProfileSetup';
import HomePage from './pages/HomePage';
import MessagingPage from './pages/MessagingPage';
import DocumentsPage from './pages/DocumentsPage';
import TokensPage from './pages/TokensPage';
import BusinessPage from './pages/BusinessPage';
import GovernmentPage from './pages/GovernmentPage';
import TerritoryPage from './pages/TerritoryPage';
import NewsPage from './pages/NewsPage';
import FlashcardsPage from './pages/FlashcardsPage';
import StudyMaterialsPage from './pages/StudyMaterialsPage';
import { useGetCallerUserProfile } from './hooks/useQueries';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

function Layout() {
  return (
    <div className="terminal-container">
      <div className="scanlines" />
      <Header />
      <main className="terminal-main">
        <Outlet />
      </main>
      <footer className="terminal-footer">
        <span>
          Built with <span className="heart">♥</span> using{' '}
          <a
            href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
              typeof window !== 'undefined' ? window.location.hostname : 'online-country'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="caffeine-link"
          >
            caffeine.ai
          </a>
        </span>
        <span className="year">© {new Date().getFullYear()}</span>
      </footer>
      <Toaster />
    </div>
  );
}

function AppContent() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  
  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  if (isInitializing) {
    return (
      <div className="terminal-container">
        <div className="scanlines" />
        <div className="terminal-loading">
          <div className="loading-text">INITIALIZING SYSTEM...</div>
        </div>
      </div>
    );
  }

  if (showProfileSetup) {
    return <ProfileSetup />;
  }

  const rootRoute = createRootRoute({
    component: Layout,
  });

  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: HomePage,
  });

  const messagingRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/messages',
    component: MessagingPage,
  });

  const documentsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/documents',
    component: DocumentsPage,
  });

  const tokensRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/tokens',
    component: TokensPage,
  });

  const businessRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/business',
    component: BusinessPage,
  });

  const governmentRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/government',
    component: GovernmentPage,
  });

  const territoryRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/territory',
    component: TerritoryPage,
  });

  const newsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/news',
    component: NewsPage,
  });

  const flashcardsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/flashcards',
    component: FlashcardsPage,
  });

  const studyMaterialsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/study-materials',
    component: StudyMaterialsPage,
  });

  const routeTree = rootRoute.addChildren([
    indexRoute,
    messagingRoute,
    documentsRoute,
    tokensRoute,
    businessRoute,
    governmentRoute,
    territoryRoute,
    newsRoute,
    flashcardsRoute,
    studyMaterialsRoute,
  ]);

  const router = createRouter({ routeTree });

  return <RouterProvider router={router} />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
