import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const HeaderSection = () => {
  const navigate = useNavigate();

  const handleLogoClick = () => {
    navigate('/landing-page');
  };



  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border theme-transition">
      <div className="max-w-7xl mx-auto px-5 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <button
            onClick={handleLogoClick}
            className="flex items-center space-x-3 hover:opacity-80 transition-smooth cursor-pointer"
          >
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <Icon name="Zap" size={20} color="white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-foreground">
                Flare<span className="text-primary">Football</span>
              </h1>
            </div>
          </button>

          {/* Right Section */}
          <div className="flex items-center space-x-3">
            {/* Navigation Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/main-dashboard')}
              iconName="ArrowRight"
              iconPosition="right"
              className="hidden sm:flex cursor-pointer"
            >
              Go to App
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default HeaderSection;