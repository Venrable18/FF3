import ErrorBoundary from "components/ErrorBoundary";
import ScrollToTop from "components/ScrollToTop";
import NotFound from "pages/NotFound";
import { BrowserRouter, Route, Routes as RouterRoutes } from "react-router-dom";
import BettingHistorySidebar from './pages/betting-history-sidebar';
import LandingPage from './pages/landing-page';
import MainDashboard from './pages/main-dashboard';
import MatchSearchModal from './pages/match-search-modal';
import PlaceBetModal from './pages/place-bet-modal';

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <ScrollToTop />
        <RouterRoutes>
          {/* Main Dashboard - Default route */}
          <Route path="/" element={<MainDashboard />} />
          
          {/* Main Dashboard */}
          <Route path="/main-dashboard" element={<MainDashboard />} />
          
          {/* Landing Page */}
          <Route path="/landing-page" element={<LandingPage />} />
          
          {/* Betting History Sidebar */}
          <Route path="/betting-history-sidebar" element={<BettingHistorySidebar />} />
          
          {/* Match Search Modal */}
          <Route path="/match-search-modal" element={<MatchSearchModal />} />
          
          {/* Place Bet Modal */}
          <Route path="/place-bet-modal" element={<PlaceBetModal />} />
          
          {/* 404 Not Found */}
          <Route path="*" element={<NotFound />} />
        </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;
