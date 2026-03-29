'use client';

import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, X, Globe, User, LogOut, BarChart3 } from 'lucide-react';

export default function Navbar() {
  const { t, i18n } = useTranslation('common');
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी' },
    { code: 'ur', name: 'اردو' },
    { code: 'te', name: 'తెలుగు' },
  ];

  useEffect(() => {
    // Set mounted to true after component mounts (client-side only)
    setMounted(true);
  }, []);

  useEffect(() => {
    // Check if user is logged in
    const checkUser = () => {
      const userData = localStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      } else {
        setUser(null);
      }
    };
    
    checkUser();
    
    // Check user on focus (for logout from other tabs)
    window.addEventListener('focus', checkUser);
    
    // Custom event listener for same-tab logout
    const handleUserChange = () => checkUser();
    window.addEventListener('userChanged', handleUserChange);
    
    return () => {
      window.removeEventListener('focus', checkUser);
      window.removeEventListener('userChanged', handleUserChange);
    };
  }, []);

  useEffect(() => {
    // Close dropdowns when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (profileOpen && !(event.target as Element).closest('.profile-dropdown')) {
        setProfileOpen(false);
      }
      if (langOpen && !(event.target as Element).closest('.lang-dropdown')) {
        setLangOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [profileOpen, langOpen]);

  const changeLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    setLangOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setProfileOpen(false);
    // Dispatch custom event for same-tab updates
    window.dispatchEvent(new Event('userChanged'));
    router.push('/');
  };

  // Prevent hydration mismatch by using default text until mounted
  // This ensures server and client render the same content initially
  const getText = (key: string, defaultValue: string) => mounted ? t(key) : defaultValue;
  
  const homeText = getText('nav.home', 'Home');
  const appNameText = getText('appName', 'AgriVerse');
  const cropRecText = getText('nav.cropRecommendation', 'Crop Recommendation');
  const pestDetText = getText('nav.pestDetection', 'Pest Detection');
  const cropHealthText = getText('nav.cropHealth', 'Crop Health');
  const yieldPredText = getText('nav.yieldPrediction', 'Yield Prediction');
  const alertsText = getText('nav.alerts', 'Alerts');
  const schemesText = getText('nav.schemes', 'Government Schemes');
  const assistantText = getText('nav.assistant', 'Voice Assistant');
  const profileText = getText('nav.profile', 'Profile');
  const cropAnalyticsText = getText('nav.cropAnalytics', 'Crop Analytics');
  const languageText = getText('nav.language', 'Language');
  const loginText = getText('auth.login', 'Login');
  const registerText = getText('auth.register', 'Register');
  const logoutText = getText('auth.logout', 'Logout');

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="text-xl font-bold text-primary-600 whitespace-nowrap">
              🌾 {appNameText}
            </Link>
          </div>

          <div className="hidden lg:flex items-center gap-1 text-sm flex-1 justify-center max-w-4xl">
            <Link href="/" className="text-gray-700 hover:text-primary-600 px-2 py-2 whitespace-nowrap text-xs">
              {homeText}
            </Link>
            <Link href="/crop-recommendation" className="text-gray-700 hover:text-primary-600 px-2 py-2 whitespace-nowrap text-xs">
              {cropRecText}
            </Link>
            <Link href="/pest-detection" className="text-gray-700 hover:text-primary-600 px-2 py-2 whitespace-nowrap text-xs">
              {pestDetText}
            </Link>
            <Link href="/crop-health" className="text-gray-700 hover:text-primary-600 px-2 py-2 whitespace-nowrap text-xs">
              {cropHealthText}
            </Link>
            <Link href="/yield-prediction" className="text-gray-700 hover:text-primary-600 px-2 py-2 whitespace-nowrap text-xs">
              {yieldPredText}
            </Link>
            <Link href="/alerts" className="text-gray-700 hover:text-primary-600 px-2 py-2 whitespace-nowrap text-xs">
              {alertsText}
            </Link>
            <Link href="/schemes" className="text-gray-700 hover:text-primary-600 px-2 py-2 whitespace-nowrap text-xs">
              {schemesText}
            </Link>
            <Link href="/assistant" className="text-gray-700 hover:text-primary-600 px-2 py-2 whitespace-nowrap text-xs">
              {assistantText}
            </Link>

            {user ? (
              <div className="relative profile-dropdown">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center text-gray-700 hover:text-primary-600 px-2 py-2"
                >
                  <User className="w-5 h-5 mr-1" />
                  <span className="text-sm">{user.name || user.email?.split('@')[0]}</span>
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                    <Link 
                      href="/profile" 
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 flex items-center"
                      onClick={() => setProfileOpen(false)}
                    >
                      <User className="w-4 h-4 mr-2" />
                      {profileText}
                    </Link>
                    <Link 
                      href="/crop-analytics" 
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-primary-50 flex items-center"
                      onClick={() => setProfileOpen(false)}
                    >
                      <BarChart3 className="w-4 h-4 mr-2" />
                      {cropAnalyticsText}
                    </Link>
                    <hr className="my-1" />
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-red-50 text-red-600 flex items-center"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      {logoutText}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <Link href="/login" className="text-gray-700 hover:text-primary-600 px-2 py-2 text-xs whitespace-nowrap">
                  {loginText}
                </Link>
                <Link href="/register" className="bg-primary-600 text-white px-3 py-2 rounded-md hover:bg-primary-700 text-xs whitespace-nowrap">
                  {registerText}
                </Link>
              </div>
            )}
          </div>

          <div className="hidden lg:flex items-center gap-2">
            <div className="relative lang-dropdown">
              <button
                onClick={() => setLangOpen(!langOpen)}
                className="flex items-center text-gray-700 hover:text-primary-600 px-2 py-2"
              >
                <Globe className="w-5 h-5" />
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang.code)}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-primary-50"
                    >
                      {lang.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-gray-700"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="md:hidden">
          <div className="px-2 pt-2 pb-3 space-y-1 bg-white">
            <Link href="/" className="block px-3 py-2 text-gray-700">
              {homeText}
            </Link>
            <Link href="/crop-recommendation" className="block px-3 py-2 text-gray-700">
              {cropRecText}
            </Link>
            <Link href="/pest-detection" className="block px-3 py-2 text-gray-700">
              {pestDetText}
            </Link>
            <Link href="/crop-health" className="block px-3 py-2 text-gray-700">
              {cropHealthText}
            </Link>
            <Link href="/yield-prediction" className="block px-3 py-2 text-gray-700">
              {yieldPredText}
            </Link>
            <Link href="/alerts" className="block px-3 py-2 text-gray-700">
              {alertsText}
            </Link>
            <Link href="/schemes" className="block px-3 py-2 text-gray-700">
              {schemesText}
            </Link>
            <Link href="/assistant" className="block px-3 py-2 text-gray-700">
              {assistantText}
            </Link>
            {user ? (
              <>
                <Link href="/profile" className="block px-3 py-2 text-gray-700">
                  {profileText}
                </Link>
                <Link href="/crop-analytics" className="block px-3 py-2 text-gray-700">
                  {cropAnalyticsText}
                </Link>
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-3 py-2 text-gray-700 text-red-600"
                >
                  {logoutText}
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="block px-3 py-2 text-gray-700">
                  {loginText}
                </Link>
                <Link href="/register" className="block px-3 py-2 text-primary-600 font-medium">
                  {registerText}
                </Link>
              </>
            )}
            <div className="px-3 py-2 border-t border-gray-200 mt-2">
              <div className="text-xs text-gray-500 mb-1 px-3">{languageText}</div>
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => changeLanguage(lang.code)}
                  className="block w-full text-left text-gray-700 py-1 px-3"
                >
                  {lang.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

