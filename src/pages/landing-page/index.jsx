
import FeaturesSection from './components/FeaturesSection';
import FooterSection from './components/FooterSection';
import HeaderSection from './components/HeaderSection';
import HeroSection from './components/HeroSection';

const LandingPage = () => {



  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <HeaderSection />

      {/* Main Content */}
      <main className="pt-20 page-padding">
        {/* Hero Section */}
        <HeroSection />

        {/* Features Section */}
        <div className="gutter">
          <FeaturesSection />
        </div>
      </main>

      {/* Footer */}
      <FooterSection />
    </div>
  );
};

export default LandingPage;