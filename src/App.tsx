import { useState, useEffect } from 'react';
import { Eye } from 'lucide-react';
import { useObservers } from './hooks/useObservers';
import { useSystemState } from './hooks/useSystemState';
import { useFeedGenerator } from './hooks/useFeedGenerator';
import { useNeonMode } from './hooks/useNeonMode';
import { BackroomsTerminal } from './components/BackroomsTerminal';
import { SystemControls } from './components/SystemControls';
import { ObserverMonitor } from './components/ObserverMonitor';
import { ArchiveSection } from './components/ArchiveSection';
import { DevInfo } from './components/DevInfo';
import { ExternalRefs } from './components/ExternalRefs';
import { AnnouncementTicker } from './components/AnnouncementTicker';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { IntroScreen } from './components/IntroScreen';

function MainApp() {
  const { count } = useObservers();
  const { systemState, depthLevel, isLoading, startFeed, resetFeed, lastResetTime } = useSystemState();
  const { isNeonActive, toggleNeon } = useNeonMode();
  useFeedGenerator(systemState === 'running');

  const handleEnter = () => {
    startFeed();
  };

  const handleReset = () => {
    resetFeed();
  };


  return (
    <div className="app">
      <header className="header">
        <pre className="logo">
{`                                                                                                                                                                                                       
                                                                                                                                                                                                       
     OOOOOOOOO               NNNNNNNN        NNNNNNNN          EEEEEEEEEEEEEEEEEEEEEE                  CCCCCCCCCCCCC               OOOOOOOOO               IIIIIIIIII          NNNNNNNN        NNNNNNNN
   OO:::::::::OO             N:::::::N       N::::::N          E::::::::::::::::::::E               CCC::::::::::::C             OO:::::::::OO             I::::::::I          N:::::::N       N::::::N
 OO:::::::::::::OO           N::::::::N      N::::::N          E::::::::::::::::::::E             CC:::::::::::::::C           OO:::::::::::::OO           I::::::::I          N::::::::N      N::::::N
O:::::::OOO:::::::O          N:::::::::N     N::::::N          EE::::::EEEEEEEEE::::E            C:::::CCCCCCCC::::C          O:::::::OOO:::::::O          II::::::II          N:::::::::N     N::::::N
O::::::O   O::::::O          N::::::::::N    N::::::N            E:::::E       EEEEEE           C:::::C       CCCCCC          O::::::O   O::::::O            I::::I            N::::::::::N    N::::::N
O:::::O     O:::::O          N:::::::::::N   N::::::N            E:::::E                       C:::::C                        O:::::O     O:::::O            I::::I            N:::::::::::N   N::::::N
O:::::O     O:::::O          N:::::::N::::N  N::::::N            E::::::EEEEEEEEEE             C:::::C                        O:::::O     O:::::O            I::::I            N:::::::N::::N  N::::::N
O:::::O     O:::::O          N::::::N N::::N N::::::N            E:::::::::::::::E             C:::::C                        O:::::O     O:::::O            I::::I            N::::::N N::::N N::::::N
O:::::O     O:::::O          N::::::N  N::::N:::::::N            E:::::::::::::::E             C:::::C                        O:::::O     O:::::O            I::::I            N::::::N  N::::N:::::::N
O:::::O     O:::::O          N::::::N   N:::::::::::N            E::::::EEEEEEEEEE             C:::::C                        O:::::O     O:::::O            I::::I            N::::::N   N:::::::::::N
O:::::O     O:::::O          N::::::N    N::::::::::N            E:::::E                       C:::::C                        O:::::O     O:::::O            I::::I            N::::::N    N::::::::::N
O::::::O   O::::::O          N::::::N     N:::::::::N            E:::::E       EEEEEE           C:::::C       CCCCCC          O::::::O   O::::::O            I::::I            N::::::N     N:::::::::N
O:::::::OOO:::::::O          N::::::N      N::::::::N          EE::::::EEEEEEEE:::::E            C:::::CCCCCCCC::::C          O:::::::OOO:::::::O          II::::::II          N::::::N      N::::::::N
 OO:::::::::::::OO           N::::::N       N:::::::N          E::::::::::::::::::::E             CC:::::::::::::::C           OO:::::::::::::OO           I::::::::I          N::::::N       N:::::::N
   OO:::::::::OO             N::::::N        N::::::N          E::::::::::::::::::::E               CCC::::::::::::C             OO:::::::::OO             I::::::::I          N::::::N        N::::::N
     OOOOOOOOO               NNNNNNNN         NNNNNNN          EEEEEEEEEEEEEEEEEEEEEE                  CCCCCCCCCCCCC               OOOOOOOOO               IIIIIIIIII          NNNNNNNN         NNNNNNN
                                                                                                                                                                                                       
                                                                                                                                                                                                       
                                                                                                                                                                                                       
                                                                                                                                                                                                       
                                                                                                                                                                                                       
                                                                                                                                                                                                       
                                                                                                                                                                                                       `}
        </pre>
        <div className="header-bottom">
          <div className="tagline">The Coin Backrooms</div>
          <button
            onClick={toggleNeon}
            className={`neon-toggle-btn ${isNeonActive ? 'active' : ''}`}
            title={isNeonActive ? 'Disable Neon Mode' : 'Enable Neon Mode'}
          >
            <Eye className="neon-eye-icon" size={18} />
          </button>
        </div>
      </header>

      <main className="main">
        <AnnouncementTicker />

        <div className="content-grid">
          <BackroomsTerminal
            key={lastResetTime}
            isActive={systemState === 'running'}
            depthLevel={depthLevel}
          />

          <div className="sidebar">
            <SystemControls
              state={systemState}
              onEnter={handleEnter}
              onReset={handleReset}
            />
            <ObserverMonitor count={count} />
          </div>
        </div>

        <div className="two-col">
          <ExternalRefs />
          <DevInfo />
        </div>

        <ArchiveSection />
      </main>

      <footer className="footer">
        <div className="footer-text">
          ONECOIN BACKROOMS SYSTEM
        </div>
      </footer>
    </div>
  );
}

function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('admin_auth') === 'true';
  });

  if (!isAuthenticated) {
    return <AdminLogin onLogin={() => setIsAuthenticated(true)} />;
  }

  return <AdminDashboard onLogout={() => setIsAuthenticated(false)} />;
}

function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleIntroComplete = () => {
    setShowIntro(false);
  };

  if (currentPath === '/admin') {
    return <AdminPage />;
  }

  return (
    <>
      <MainApp />
      {showIntro && <IntroScreen onComplete={handleIntroComplete} />}
    </>
  );
}

export default App;
