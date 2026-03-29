'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { AlertTriangle, CloudRain, Wind, MapPin, Volume2, VolumeX, Droplets, Sun, Snowflake } from 'lucide-react';

export default function Alerts() {
  const { t, i18n } = useTranslation('common');
  const [location, setLocation] = useState('');
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Sample risks and solutions - using translations
  const getSampleRisks = () => [
    {
      type: "rain",
      title: t('alerts.sampleRisks.rain.title'),
      risk: t('alerts.sampleRisks.rain.risk'),
      solution: t('alerts.sampleRisks.rain.solution'),
      icon: <CloudRain className="w-6 h-6" />,
      color: "blue"
    },
    {
      type: "drought",
      title: t('alerts.sampleRisks.drought.title'),
      risk: t('alerts.sampleRisks.drought.risk'),
      solution: t('alerts.sampleRisks.drought.solution'),
      icon: <Sun className="w-6 h-6" />,
      color: "orange"
    },
    {
      type: "wind",
      title: t('alerts.sampleRisks.wind.title'),
      risk: t('alerts.sampleRisks.wind.risk'),
      solution: t('alerts.sampleRisks.wind.solution'),
      icon: <Wind className="w-6 h-6" />,
      color: "gray"
    },
    {
      type: "frost",
      title: t('alerts.sampleRisks.frost.title'),
      risk: t('alerts.sampleRisks.frost.risk'),
      solution: t('alerts.sampleRisks.frost.solution'),
      icon: <Snowflake className="w-6 h-6" />,
      color: "cyan"
    },
    {
      type: "pest",
      title: t('alerts.sampleRisks.pest.title'),
      risk: t('alerts.sampleRisks.pest.risk'),
      solution: t('alerts.sampleRisks.pest.solution'),
      icon: <AlertTriangle className="w-6 h-6" />,
      color: "red"
    },
    {
      type: "disease",
      title: t('alerts.sampleRisks.disease.title'),
      risk: t('alerts.sampleRisks.disease.risk'),
      solution: t('alerts.sampleRisks.disease.solution'),
      icon: <Droplets className="w-6 h-6" />,
      color: "purple"
    }
  ];

  const sampleRisks = getSampleRisks();

  // Get user location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=${i18n.language}`)
            .then(res => res.json())
            .then(data => {
              if (data.locality) {
                setLocation(`${data.locality}, ${data.countryName || ''}`);
              }
            })
            .catch(() => {});
        },
        () => {}
      );
    }
  }, []);

  const fetchAlerts = async () => {
    if (!location) return;
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:8000/api/alerts', {
        location,
      });
      setAlerts(response.data.alerts || []);
    } catch (error) {
      console.error('Error:', error);
      alert('Error fetching alerts. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (location) {
      const timer = setInterval(fetchAlerts, 300000); // Fetch every 5 minutes
      fetchAlerts();
      return () => clearInterval(timer);
    }
  }, [location]);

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

  const getAlertIcon = (type: string) => {
    const risks = getSampleRisks();
    const risk = risks.find(r => r.type === type?.toLowerCase());
    return risk ? risk.icon : <AlertTriangle className="w-6 h-6" />;
  };

  const getColorClass = (type: string) => {
    const risks = getSampleRisks();
    const risk = risks.find(r => r.type === type?.toLowerCase());
    const colors: any = {
      blue: "border-blue-500 bg-blue-50",
      orange: "border-orange-500 bg-orange-50",
      gray: "border-gray-500 bg-gray-50",
      cyan: "border-cyan-500 bg-cyan-50",
      red: "border-red-500 bg-red-50",
      purple: "border-purple-500 bg-purple-50",
      yellow: "border-yellow-500 bg-yellow-50"
    };
    return colors[risk?.color || 'yellow'] || "border-yellow-500 bg-yellow-50";
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
        {t('alerts.title')}
      </h1>

      <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
        <div className="flex gap-4">
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder={t('common.autoDetect')}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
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
                          setLocation(`${data.locality}, ${data.countryName || ''}`);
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
          <button
            onClick={fetchAlerts}
            disabled={loading || !location}
            className="bg-primary-600 text-white py-2 px-6 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50"
          >
            {loading ? t('common.loading') : t('alerts.title')}
          </button>
        </div>
      </div>

      {/* Sample Risks Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('common.commonRisks')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sampleRisks.map((risk, index) => (
            <div
              key={index}
              className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${getColorClass(risk.type)} hover:shadow-lg transition-shadow`}
            >
              <div className="flex items-start gap-4">
                <div className={`text-${risk.color}-600 flex-shrink-0`}>{risk.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">{risk.title}</h3>
                    <button
                      onClick={() => speakText(`${risk.title}. ${risk.risk}. Solutions: ${risk.solution}`)}
                      className={`p-1 rounded ${isSpeaking ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'} hover:bg-gray-200`}
                    >
                      {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">{t('alerts.risk')}:</p>
                    <p className="text-sm text-gray-600">{risk.risk}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-1">{t('alerts.solution')}:</p>
                    <p className="text-sm text-gray-600">{risk.solution}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Weather Alerts */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('common.liveAlerts')}</h2>
        <div className="space-y-4">
          {alerts.length > 0 ? (
            alerts.map((alert, index) => (
              <div
                key={index}
                className={`bg-white rounded-lg shadow-md p-6 border-l-4 ${getColorClass(alert.type)} hover:shadow-lg transition-shadow`}
              >
                <div className="flex items-start gap-4">
                  <div className="text-yellow-600 flex-shrink-0">{getAlertIcon(alert.type)}</div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {t('alerts.weatherAlert')}: {alert.title}
                      </h3>
                      <button
                        onClick={() => speakText(`${alert.title}. ${alert.risk}. Solutions: ${alert.solution}`)}
                        className={`p-1 rounded ${isSpeaking ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'} hover:bg-gray-200`}
                      >
                        {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                    </div>
                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        {t('alerts.risk')}:
                      </p>
                      <p className="text-gray-600">{alert.risk}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        {t('alerts.solution')}:
                      </p>
                      <p className="text-gray-600">{alert.solution}</p>
                    </div>
                    {alert.date && (
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(alert.date).toLocaleString()}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-gray-500 bg-white rounded-lg">
              <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <p>{t('common.enterLocationAlerts')}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

