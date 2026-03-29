'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, BarChart3, Mail, Phone, ArrowRight } from 'lucide-react';

export default function Profile() {
  const { t } = useTranslation('common');
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (!userData) {
      router.push('/login');
      return;
    }
    setUser(JSON.parse(userData));
  }, [router]);

  if (!user) {
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('profile.title')}</h1>
        <p className="text-gray-600">{t('profile.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Info Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mb-4">
                <User className="w-12 h-12 text-primary-600" />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">{user.name || 'User'}</h2>
              <p className="text-gray-500 text-sm mt-1">{user.email}</p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center text-gray-700">
                <Mail className="w-5 h-5 mr-3 text-gray-400" />
                <span className="text-sm">{user.email}</span>
              </div>
              {user.phone && (
                <div className="flex items-center text-gray-700">
                  <Phone className="w-5 h-5 mr-3 text-gray-400" />
                  <span className="text-sm">{user.phone}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Crop Analytics Section */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('profile.cropAnalytics')}</h2>
                <p className="text-gray-600 text-sm">{t('profile.cropAnalyticsDesc')}</p>
              </div>
              <BarChart3 className="w-8 h-8 text-primary-600" />
            </div>

            <Link
              href="/crop-analytics"
              className="block bg-gradient-to-r from-primary-50 to-green-50 rounded-lg p-6 border-2 border-primary-200 hover:border-primary-400 transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                    <BarChart3 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{t('profile.viewAnalytics')}</h3>
                    <p className="text-sm text-gray-600">{t('profile.viewAnalyticsDesc')}</p>
                  </div>
                </div>
                <ArrowRight className="w-6 h-6 text-primary-600 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <div className="text-2xl font-bold text-blue-600 mb-1">0</div>
                <div className="text-sm text-gray-600">{t('profile.totalCrops')}</div>
              </div>
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <div className="text-2xl font-bold text-green-600 mb-1">0</div>
                <div className="text-sm text-gray-600">{t('profile.totalYield')}</div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                <div className="text-2xl font-bold text-yellow-600 mb-1">0</div>
                <div className="text-sm text-gray-600">{t('profile.totalProfit')}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}










