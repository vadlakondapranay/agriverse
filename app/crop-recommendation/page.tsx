'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { MapPin, Volume2, VolumeX } from 'lucide-react';

export default function CropRecommendation() {
  const { t, i18n } = useTranslation('common');
  const [formData, setFormData] = useState({
    location: '',
    soilType: '',
    budget: '',
    previousCrop: '',
    previousCropOther: '',
    season: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          // Reverse geocoding to get location name
          fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=${i18n.language}`)
            .then(res => res.json())
            .then(data => {
              if (data.locality) {
                setFormData(prev => ({ ...prev, location: `${data.locality}, ${data.countryName || ''}` }));
              }
            })
            .catch(() => {});
        },
        () => {}
      );
    }
  }, []);

  const getSpeechLang = () => {
    const langMap: any = {
      'en': 'en-US',
      'hi': 'hi-IN',
      'ur': 'ur-PK',
      'te': 'te-IN'
    };
    return langMap[i18n.language] || 'en-US';
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      if (isSpeaking) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = getSpeechLang();
      utterance.rate = 0.9;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
      setIsSpeaking(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/api/crop-recommendation', {
        ...formData,
        previousCrop: formData.previousCrop === 'other' ? formData.previousCropOther : formData.previousCrop,
      });
      setResult(response.data);
    } catch (error) {
      console.error('Error:', error);
      alert(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
        {t('cropRecommendation.title')}
      </h1>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('cropRecommendation.location')}
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder={t('common.autoDetect')}
                required
              />
              <button
                type="button"
                onClick={() => {
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(
                      (position) => {
                        const { latitude, longitude } = position.coords;
                        fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=${i18n.language}`)
                          .then(res => res.json())
                          .then(data => {
                            if (data.locality) {
                              setFormData(prev => ({ ...prev, location: `${data.locality}, ${data.countryName || ''}` }));
                            }
                          });
                      }
                    );
                  }
                }}
                className="px-4 py-2 bg-primary-100 text-primary-700 rounded-md hover:bg-primary-200 flex items-center gap-2"
              >
                <MapPin className="w-4 h-4" />
                {t('common.auto')}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('cropRecommendation.soilType')}
            </label>
            <select
              value={formData.soilType}
              onChange={(e) => setFormData({ ...formData, soilType: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            >
              <option value="">{t('common.selectSoilType')}</option>
              <option value="alluvial">{t('soilTypes.alluvial')}</option>
              <option value="black">{t('soilTypes.black')}</option>
              <option value="red">{t('soilTypes.red')}</option>
              <option value="laterite">{t('soilTypes.laterite')}</option>
              <option value="mountain">{t('soilTypes.mountain')}</option>
              <option value="saline">{t('soilTypes.saline')}</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('cropRecommendation.budget')}
            </label>
            <input
              type="number"
              value={formData.budget}
              onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('cropRecommendation.previousCrop')}
            </label>
            <select
              value={formData.previousCrop}
              onChange={(e) => setFormData({ ...formData, previousCrop: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            >
              <option value="">{t('common.selectPreviousCrop')}</option>
              <option value="rice">{t('crops.rice')}</option>
              <option value="wheat">{t('crops.wheat')}</option>
              <option value="cotton">{t('crops.cotton')}</option>
              <option value="sugarcane">{t('crops.sugarcane')}</option>
              <option value="maize">{t('crops.maize')}</option>
              <option value="other">{t('cropRecommendation.other')}</option>
            </select>
            {formData.previousCrop === 'other' && (
              <input
                type="text"
                value={formData.previousCropOther}
                onChange={(e) => setFormData({ ...formData, previousCropOther: e.target.value })}
                className="w-full mt-2 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder={t('common.enterCropName')}
                required
              />
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('cropRecommendation.season')}
            </label>
            <select
              value={formData.season}
              onChange={(e) => setFormData({ ...formData, season: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            >
              <option value="">{t('common.selectSeason')}</option>
              <option value="rabi">{t('seasons.rabi')}</option>
              <option value="kharif">{t('seasons.kharif')}</option>
              <option value="monsoon">{t('seasons.monsoon')}</option>
              <option value="summer">{t('seasons.summer')}</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-3 px-6 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t('common.processing') : t('cropRecommendation.getRecommendation')}
          </button>
        </form>

        {result && (
          <div className="mt-8 p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg border-2 border-green-300 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-semibold text-gray-900">
                {t('cropRecommendation.recommendedCrop')}
              </h2>
              <button
                onClick={() => {
                  const text = `${t('common.recommendedCropText')}: ${result.crop} ${result.cropType || ''}. ${result.fertilizers?.join('. ') || ''}. ${result.pesticides?.join('. ') || ''}`;
                  speakText(text);
                }}
                className={`p-2 rounded-full ${isSpeaking ? 'bg-red-100 text-red-700' : 'bg-primary-100 text-primary-700'} hover:bg-primary-200 transition-colors`}
              >
                {isSpeaking ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-white rounded-lg shadow-sm">
                <div className="text-6xl">{result.image || '🌾'}</div>
                <div>
                  <p className="text-2xl font-bold text-primary-700 mb-1">
                    {result.crop}
                  </p>
                  {result.cropType && (
                    <p className="text-lg text-gray-600">
                      {t('common.variety')}: {result.cropType}
                    </p>
                  )}
                </div>
              </div>
              {result.fertilizers && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {t('cropRecommendation.fertilizer')}
                  </h3>
                  <ul className="list-disc list-inside text-gray-700">
                    {result.fertilizers.map((f: string, i: number) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
              {result.pesticides && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {t('cropRecommendation.pesticide')}
                  </h3>
                  <ul className="list-disc list-inside text-gray-700">
                    {result.pesticides.map((p: string, i: number) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

