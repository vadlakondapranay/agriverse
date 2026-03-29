'use client';

import { useTranslation } from 'react-i18next';
import { FileText, ExternalLink } from 'lucide-react';

export default function Schemes() {
  const { t } = useTranslation('common');

  const schemes = [
    {
      title: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
      description: 'Direct income support scheme providing ₹6,000 per year to all landholding farmer families',
      link: 'https://pmkisan.gov.in/',
    },
    {
      title: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
      description: 'Crop insurance scheme providing financial support to farmers in case of crop loss',
      link: 'https://pmfby.gov.in/',
    },
    {
      title: 'Kisan Credit Card (KCC)',
      description: 'Credit facility for farmers to meet their short-term credit requirements',
      link: 'https://www.india.gov.in/spotlight/kisan-credit-card-kcc',
    },
    {
      title: 'Soil Health Card Scheme',
      description: 'Scheme to provide soil health cards to farmers to improve soil fertility',
      link: 'https://soilhealth.dac.gov.in/',
    },
    {
      title: 'National Mission for Sustainable Agriculture',
      description: 'Promotes sustainable agriculture practices and resource conservation',
      link: 'https://nmsa.dac.gov.in/',
    },
    {
      title: 'Micro Irrigation Fund',
      description: 'Financial assistance for micro-irrigation systems to improve water use efficiency',
      link: 'https://www.nabard.org/',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
        {t('schemes.title')}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {schemes.map((scheme, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow-md p-6 hover:shadow-xl transition-shadow duration-300 border border-gray-100"
          >
            <div className="flex items-start gap-4 mb-4">
              <FileText className="w-8 h-8 text-primary-600 flex-shrink-0" />
              <h3 className="text-lg font-semibold text-gray-900">{scheme.title}</h3>
            </div>
            <p className="text-gray-600 mb-4">{scheme.description}</p>
            <a
              href={scheme.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium"
            >
              {t('schemes.learnMore')}
              <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}











