'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { TrendingUp, DollarSign } from 'lucide-react';

export default function YieldPrediction() {
  const { t } = useTranslation('common');
  const [formData, setFormData] = useState({
    crop: '',
    area: '',
    bags: '',
    marketPrice: '',
    investment: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/api/yield-prediction', formData);
      setResult(response.data);
    } catch (error) {
      console.error('Error:', error);
      alert('Error calculating profit. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
        {t('yieldPrediction.title')}
      </h1>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('yieldPrediction.crop')}
            </label>
            <input
              type="text"
              value={formData.crop}
              onChange={(e) => setFormData({ ...formData, crop: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('yieldPrediction.area')}
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('yieldPrediction.bags')}
            </label>
            <input
              type="number"
              value={formData.bags}
              onChange={(e) => setFormData({ ...formData, bags: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('yieldPrediction.marketPrice')}
            </label>
            <input
              type="number"
              value={formData.marketPrice}
              onChange={(e) => setFormData({ ...formData, marketPrice: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('yieldPrediction.investment')}
            </label>
            <input
              type="number"
              value={formData.investment}
              onChange={(e) => setFormData({ ...formData, investment: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-3 px-6 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t('common.calculating') : t('yieldPrediction.calculate')}
          </button>
        </form>

        {result && (
          <div className="mt-8 p-6 bg-green-50 rounded-lg border border-green-200">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">Results</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-5 h-5 text-primary-600" />
                  <span className="text-sm font-medium text-gray-600">
                    {t('yieldPrediction.revenue')}
                  </span>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  ₹{result.revenue?.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-gray-600">
                    {t('yieldPrediction.profit')}
                  </span>
                </div>
                <p className="text-2xl font-bold text-green-600">
                  ₹{result.profit?.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
            {result.profitMargin && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  Profit Margin: <span className="font-semibold">{result.profitMargin}%</span>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

