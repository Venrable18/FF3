import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
import NotFound from "pages/NotFound";
import PlaceBetModal from './pages/place-bet-modal';
import MainDashboard from './pages/main-dashboard';
import LandingPage from './pages/landing-page';
import BettingHistorySidebar from './pages/betting-history-sidebar';
import MatchSearchModal from './pages/match-search-modal';

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <ScrollToTop />
      <RouterRoutes>
        {/* Define your route here */}
        <Route path="/" element={<BettingHistorySidebar />} />
        <Route path="/place-bet-modal" element={<PlaceBetModal />} />
        <Route path="/main-dashboard" element={<MainDashboard />} />
        <Route path="/landing-page" element={<LandingPage />} />
        <Route path="/betting-history-sidebar" element={<BettingHistorySidebar />} />
        <Route path="/match-search-modal" element={<MatchSearchModal />} />
        <Route path="*" element={<NotFound />} />
      </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;
