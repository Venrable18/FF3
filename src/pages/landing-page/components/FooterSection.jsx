import React from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';

const FooterSection = () => {
  const navigate = useNavigate();
  const currentYear = new Date()?.getFullYear();

  const footerLinks = {
    platform: [
      { label: 'How it Works', path: '/how-it-works' },
      { label: 'Match Insurance', path: '/insurance' },
      { label: 'Flare Tokens', path: '/tokens' },
      { label: 'Security', path: '/security' }
    ],
    support: [
      { label: 'Help Center', path: '/help' },
      { label: 'Contact Us', path: '/contact' },
      { label: 'Community', path: '/community' },
      { label: 'Bug Reports', path: '/bugs' }
    ],
    legal: [
      { label: 'Terms of Service', path: '/terms' },
      { label: 'Privacy Policy', path: '/privacy' },
      { label: 'Cookie Policy', path: '/cookies' },
      { label: 'Compliance', path: '/compliance' }
    ]
  };

  const socialLinks = [
    { name: 'Twitter', icon: 'Twitter', url: 'https://twitter.com/flarefootball' },
    { name: 'Discord', icon: 'MessageCircle', url: 'https://discord.gg/flarefootball' },
    { name: 'Telegram', icon: 'Send', url: 'https://t.me/flarefootball' },
    { name: 'GitHub', icon: 'Github', url: 'https://github.com/flarefootball' }
  ];

  const handleLinkClick = (path) => {
    navigate(path);
  };

  return (
    <footer className="bg-muted/10 border-t border-border">
      <div className="max-w-7xl mx-auto px-5 py-16">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 mb-12">
          {/* Brand Section */}
          <div className="lg:col-span-2">
  
            {/* Web3 Badges */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 px-3 py-2 bg-success/10 text-success rounded-lg text-sm">
                <Icon name="Shield" size={16} />
                <span>Web3 Secured</span>
              </div>
              <div className="flex items-center space-x-2 px-3 py-2 bg-primary/10 text-primary rounded-lg text-sm">
                <Icon name="Zap" size={16} />
                <span>Flare Network</span>
              </div>
            </div>
          </div>




        </div>

        {/* Social Links & Newsletter */}
        <div className="flex flex-col md:flex-row items-center justify-between py-8 border-t border-border">
          <div className="flex items-center space-x-6 mb-4 md:mb-0">
            <span className="text-sm text-muted-foreground">Follow us:</span>
            {socialLinks?.map((social, index) => (
              <a
                key={index}
                href={social?.url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center hover:bg-primary hover:text-white transition-smooth"
                title={social?.name}
              >
                <Icon name={social?.icon} size={18} />
              </a>
            ))}
          </div>

          <div className="flex items-center space-x-4 text-sm text-muted-foreground">
            <span>Stay updated with FlareFootball</span>
            <div className="flex items-center space-x-2 px-3 py-2 bg-muted/50 rounded-lg">
              <Icon name="Bell" size={16} />
              <span>Notifications</span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-border text-sm text-muted-foreground">
          <div className="flex items-center space-x-6 mb-4 md:mb-0">
            <span>© {currentYear} FlareFootball. All rights reserved.</span>
            <div className="flex items-center space-x-2">
              <Icon name="MapPin" size={14} />
              <span>Decentralized • Global</span>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
              <span>Network Status: Online</span>
            </div>
            <div className="flex items-center space-x-2">
              <Icon name="Activity" size={14} />
              <span>Flare Network</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default FooterSection;