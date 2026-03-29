'use client';

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';
import { Sprout, Bug, Satellite, TrendingUp, AlertTriangle, FileText, Mic } from 'lucide-react';

export default function Home() {
  const { t } = useTranslation('common');

  const features = useMemo(() => [
    {
      icon: <Sprout className="w-12 h-12 text-primary-600" />,
      emoji: '🌾',
      title: t('nav.cropRecommendation'),
      description: t('home.features.cropRecommendation'),
      link: '/crop-recommendation',
      gradient: 'from-green-400 to-emerald-500',
    },
    {
      icon: <Bug className="w-12 h-12 text-primary-600" />,
      emoji: '🐛',
      title: t('nav.pestDetection'),
      description: t('home.features.pestDetection'),
      link: '/pest-detection',
      gradient: 'from-red-400 to-orange-500',
    },
    {
      icon: <Satellite className="w-12 h-12 text-primary-600" />,
      emoji: '🛰️',
      title: t('nav.cropHealth'),
      description: t('home.features.cropHealth'),
      link: '/crop-health',
      gradient: 'from-blue-400 to-cyan-500',
    },
    {
      icon: <TrendingUp className="w-12 h-12 text-primary-600" />,
      emoji: '📈',
      title: t('nav.yieldPrediction'),
      description: t('home.features.yieldPrediction'),
      link: '/yield-prediction',
      gradient: 'from-yellow-400 to-amber-500',
    },
    {
      icon: <AlertTriangle className="w-12 h-12 text-primary-600" />,
      emoji: '⚠️',
      title: t('nav.alerts'),
      description: t('home.features.alerts'),
      link: '/alerts',
      gradient: 'from-orange-400 to-red-500',
    },
    {
      icon: <FileText className="w-12 h-12 text-primary-600" />,
      emoji: '📋',
      title: t('nav.schemes'),
      description: t('home.features.schemes'),
      link: '/schemes',
      gradient: 'from-purple-400 to-pink-500',
    },
    {
      icon: <Mic className="w-12 h-12 text-primary-600" />,
      emoji: '🎤',
      title: t('nav.assistant'),
      description: t('home.features.assistant'),
      link: '/assistant',
      gradient: 'from-indigo-400 to-blue-500',
    },
  ], [t]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-12">
        <div className="mb-6">
          <span className="text-7xl">🌾</span>
        </div>
        <h1 className="text-5xl font-bold text-gray-900 mb-4 bg-gradient-to-r from-primary-600 to-green-600 bg-clip-text text-transparent">
          {t('common.welcome')} {t('appName')}
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          {t('common.description')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {features.map((feature, index) => (
          <Link
            key={index}
            href={feature.link}
            className="group bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-primary-300 hover:-translate-y-1"
          >
            <div className="flex flex-col items-center text-center">
              <div className={`mb-4 w-20 h-20 rounded-full bg-gradient-to-br ${feature.gradient} flex items-center justify-center text-4xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                {feature.emoji}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                {feature.title}
              </h3>
              <p className="text-gray-600">{feature.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

