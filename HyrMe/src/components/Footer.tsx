import React from 'react';
import { Separator } from '@/components/ui/separator';
import { Link } from 'react-router-dom';
import { Shield, FileText, Mail } from 'lucide-react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    {
      icon: <Shield className="w-4 h-4" />,
      label: 'Privacy Policy',
      href: '/legal?tab=privacy',
    },
    {
      icon: <FileText className="w-4 h-4" />,
      label: 'Terms of Use',
      href: '/legal?tab=terms',
    },
    {
      icon: <Mail className="w-4 h-4" />,
      label: 'Contact Support',
      href: '/help?tab=contact',
    },
  ];

  return (
    <footer className="bg-muted/30 border-t border-border/50">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo/Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-hero flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-lg">JP</span>
            </div>
            <div>
              <h3 className="font-semibold text-foreground">Job Portal</h3>
              <p className="text-sm text-muted-foreground">Your next opportunity awaits</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-8">
            {footerLinks.map((link, index) => (
              <Link
                key={index}
                to={link.href}
                className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors group"
              >
                <span className="group-hover:scale-110 transition-transform">
                  {link.icon}
                </span>
                <span className="text-sm font-medium">{link.label}</span>
              </Link>
            ))}
          </nav>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {currentYear} Job Portal. All rights reserved.</p>
          <p className="flex items-center gap-2">
            Made with
            <span className="text-destructive animate-pulse">♥</span>
            for job seekers everywhere
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;