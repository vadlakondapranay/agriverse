'use client';

import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react';

export default function CropAnalytics() {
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

  // Sample data for the graph
  const sampleData = [
    { month: 'Jan', value: 65 },
    { month: 'Feb', value: 78 },
    { month: 'Mar', value: 90 },
    { month: 'Apr', value: 85 },
    { month: 'May', value: 95 },
    { month: 'Jun', value: 88 },
  ];

  const maxValue = Math.max(...sampleData.map(d => d.value));

  if (!user) {
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('analytics.title')}</h1>
        <p className="text-gray-600">{t('analytics.subtitle')}</p>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="text-center py-12">
          <div className="mb-6">
            <BarChart3 className="w-24 h-24 text-primary-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">{t('analytics.comingSoon')}</h2>
            <p className="text-gray-600 max-w-md mx-auto">{t('analytics.comingSoonDesc')}</p>
          </div>

          {/* Sample Graph Preview */}
          <div className="mt-12 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-8 border-2 border-dashed border-primary-300">
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">{t('analytics.sampleGraph')}</h3>
              <p className="text-sm text-gray-500">{t('analytics.sampleGraphDesc')}</p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-sm">
              <div className="flex items-end justify-center space-x-4 h-64 mb-4">
                {sampleData.map((item, index) => (
                  <div key={index} className="flex flex-col items-center flex-1">
                    <div
                      className="w-full bg-gradient-to-t from-primary-600 to-primary-400 rounded-t-lg hover:from-primary-700 hover:to-primary-500 transition-all cursor-pointer group relative"
                      style={{ height: `${(item.value / maxValue) * 200}px` }}
                    >
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                        {item.value}%
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-gray-600 font-medium">{item.month}</div>
                  </div>
                ))}
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-500">{t('analytics.cropHealthTrend')}</p>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-center space-x-6">
              <div className="flex items-center">
                <TrendingUp className="w-5 h-5 text-green-600 mr-2" />
                <span className="text-sm text-gray-700">{t('analytics.positiveTrend')}</span>
              </div>
              <div className="flex items-center">
                <TrendingDown className="w-5 h-5 text-red-600 mr-2" />
                <span className="text-sm text-gray-700">{t('analytics.negativeTrend')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}










