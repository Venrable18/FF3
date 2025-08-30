import { useLocation, useNavigate } from 'react-router-dom';
import Icon from '../AppIcon';
import Button from './Button';
import ThemeToggle from './ThemeToggle';

const TopNavigationBar = ({ 
  isAuthenticated = true, 
  onNavigate, 
  className = '',
  sidebarOpen = false,
  onToggleSidebar,
  walletConnected = false,
  tokenBalance = '0.00',
  onWalletConnect,
  onWalletDisconnect
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigation = (path) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      navigate(path);
    }
  };

  const handleWalletClick = () => {
    if (walletConnected) {
      onWalletDisconnect && onWalletDisconnect();
    } else {
      onWalletConnect && onWalletConnect();
    }
  };

  const navigationItems = [
    {
      label: 'Search Matches',
      path: '/match-search-modal',
      icon: 'Search',
      tooltip: 'Find matches to bet on'
    }
  ];

  const isActivePath = (path) => {
    return location?.pathname === path;
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-[1000] bg-background border-b border-border theme-transition ${className}`} role="banner">
      <div className="flex items-center justify-between h-16 px-5">
        {/* Logo Section */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => handleNavigation('/landing-page')}
            className="flex items-center space-x-2 hover:opacity-80 transition-smooth cursor-pointer"
            aria-label="Go to homepage"
          >
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Icon name="Zap" size={20} color="white" />
            </div>
            <span className="text-xl font-semibold text-foreground">
              FlareFootball
            </span>
          </button>
          

        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-1" aria-label="Primary">
          {navigationItems?.map((item) => (
            <button
              key={item?.path}
              onClick={() => handleNavigation(item?.path)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-smooth hover:bg-muted cursor-pointer ${
                isActivePath(item?.path)
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              title={item?.tooltip}
              aria-current={isActivePath(item?.path) ? 'page' : undefined}
            >
              <Icon name={item?.icon} size={16} />
              <span>{item?.label}</span>
            </button>
          ))}
        </nav>

        {/* Right Section */}
        <div className="flex items-center space-x-3">
          {/* Wallet Status */}
          <div className="hidden sm:flex items-center space-x-2">
            <button
              onClick={handleWalletClick}
              className={`flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-smooth cursor-pointer ${
                walletConnected
                  ? 'bg-success/10 text-success border border-success/20 hover:bg-success/20' :'bg-warning/10 text-warning border border-warning/20 hover:bg-warning/20'
              }`}
              aria-pressed={walletConnected}
              aria-label={walletConnected ? 'Disconnect wallet' : 'Connect wallet'}
            >
              <Icon 
                name={walletConnected ? 'Wallet' : 'WalletX'} 
                size={16} 
              />
              <span className="font-mono">
                {walletConnected ? `${tokenBalance} ETH` : 'Connect'}
              </span>
            </button>
          </div>

          {/* Theme Toggle */}
          <ThemeToggle className="w-10 h-10" />

          {/* Mobile Menu & Sidebar Toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleSidebar}
            className="w-10 h-10"
            title="Toggle menu"
            aria-label="Toggle menu"
            aria-expanded={sidebarOpen}
            aria-controls="mobile-nav"
          >
            <Icon 
              name={sidebarOpen ? 'X' : 'Menu'} 
              size={18} 
            />
          </Button>
        </div>
      </div>

    </header>
  );
};

export default TopNavigationBar;