'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Satellite, Activity } from 'lucide-react';

export default function CropHealth() {
  const { t, i18n } = useTranslation('common');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [healthData, setHealthData] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/api/crop-health', {
        location,
      });
      setHealthData(response.data);
    } catch (error) {
      console.error('Error:', error);
      alert('Error fetching crop health data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'healthy':
        return 'bg-green-500';
      case 'moderate':
        return 'bg-yellow-500';
      case 'poor':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'healthy':
        return t('cropHealth.healthy');
      case 'moderate':
        return t('cropHealth.moderate');
      case 'poor':
        return t('cropHealth.poor');
      default:
        return status;
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
        {t('cropHealth.title')}
      </h1>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="flex gap-4">
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={t('common.enterLocation')}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-primary-600 text-white py-2 px-6 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? t('common.analyzing') : t('common.analyze')}
            </button>
          </div>
        </form>

        {healthData && (
          <div className="space-y-6">
            <div className="flex items-center gap-4 p-6 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
              <Satellite className="w-12 h-12 text-primary-600" />
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {t('cropHealth.status')}
                </h3>
                <div className="flex items-center gap-3">
                  <div className={`w-4 h-4 rounded-full ${getStatusColor(healthData.status)}`}></div>
                  <span className="text-lg font-medium text-gray-800">
                    {getStatusText(healthData.status)}
                  </span>
                </div>
                {healthData.ndvi && (
                  <p className="text-sm text-gray-600 mt-2">
                    NDVI Index: {healthData.ndvi.toFixed(3)}
                  </p>
                )}
                {healthData.coordinates && (
                  <p className="text-xs text-gray-500 mt-1">
                    Location: {healthData.coordinates.lat.toFixed(4)}, {healthData.coordinates.lon.toFixed(4)}
                  </p>
                )}
              </div>
            </div>

            {healthData.recommendations && healthData.recommendations.length > 0 && (
              <div className="p-6 bg-blue-50 rounded-lg">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Recommendations</h3>
                <ul className="list-disc list-inside text-gray-700 space-y-1">
                  {healthData.recommendations.map((rec: string, i: number) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {!healthData && (
          <div className="text-center py-12 text-gray-500">
            <Activity className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <p>{t('common.enterLocationHealth')}</p>
          </div>
        )}
      </div>
    </div>
  );
}

