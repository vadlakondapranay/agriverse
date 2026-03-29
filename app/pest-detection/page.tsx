'use client';

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { Upload, Image as ImageIcon } from 'lucide-react';

export default function PestDetection() {
  const { t } = useTranslation('common');
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image || !duration) return;

    setLoading(true);
    const formData = new FormData();
    formData.append('image', image);
    formData.append('duration', duration);

    try {
      const response = await axios.post('http://localhost:8000/api/pest-detection', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setResult(response.data);
    } catch (error) {
      console.error('Error:', error);
      alert('Error detecting pest/disease. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
        {t('pestDetection.title')}
      </h1>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('pestDetection.uploadImage')}
            </label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-primary-400 transition-colors">
              <div className="space-y-1 text-center">
                {preview ? (
                  <img src={preview} alt="Preview" className="mx-auto h-48 w-auto rounded-md" />
                ) : (
                  <>
                    <ImageIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="flex text-sm text-gray-600">
                      <label className="relative cursor-pointer bg-white rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-primary-500">
                        <span>Upload a file</span>
                        <input
                          type="file"
                          className="sr-only"
                          accept="image/*"
                          onChange={handleImageChange}
                          required
                        />
                      </label>
                      <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                  </>
                )}
              </div>
            </div>
            {preview && (
              <button
                type="button"
                onClick={() => {
                  setImage(null);
                  setPreview(null);
                }}
                className="mt-2 text-sm text-red-600 hover:text-red-700"
              >
                Remove image
              </button>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('pestDetection.duration')}
            </label>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            >
              <option value="">{t('common.selectDuration')}</option>
              <option value="1day">{t('durations.1day')}</option>
              <option value="2days">{t('durations.2days')}</option>
              <option value="1week">{t('durations.1week')}</option>
              <option value="more">{t('durations.more')}</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading || !image || !duration}
            className="w-full bg-primary-600 text-white py-3 px-6 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? t('common.detecting') : t('pestDetection.detect')}
          </button>
        </form>

        {result && (
          <div className="mt-8 p-6 bg-yellow-50 rounded-lg border border-yellow-200">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              {t('pestDetection.solution')}
            </h2>
            <div className="space-y-4">
              {result.disease && (
                <div>
                  <p className="text-lg font-medium text-gray-900 mb-2">
                    Detected: {result.disease}
                  </p>
                </div>
              )}
              {result.traditionalMethods && result.traditionalMethods.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {t('pestDetection.traditionalMethods')}
                  </h3>
                  <ul className="list-disc list-inside text-gray-700">
                    {result.traditionalMethods.map((method: string, i: number) => (
                      <li key={i}>{method}</li>
                    ))}
                  </ul>
                </div>
              )}
              {result.pesticides && result.pesticides.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {t('pestDetection.pesticides')}
                  </h3>
                  <ul className="list-disc list-inside text-gray-700">
                    {result.pesticides.map((pesticide: string, i: number) => (
                      <li key={i}>{pesticide}</li>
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

