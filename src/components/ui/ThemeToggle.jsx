import { useTheme } from '../../contexts/ThemeContext';
import Icon from '../AppIcon';
import Button from './Button';

const ThemeToggle = ({ className = '', size = 'icon', variant = 'ghost' }) => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <Button
      variant={variant}
      size={size}
      onClick={toggleTheme}
      className={`cursor-pointer ${className}`}
      title={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
      aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
    >
      <Icon 
        name={isDarkMode ? 'Sun' : 'Moon'} 
        size={size === 'icon' ? 18 : 16} 
        className="transition-transform duration-200 hover:rotate-12"
      />
    </Button>
  );
};

export default ThemeToggle;
