'use client';

import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Mic, Send, MessageSquare } from 'lucide-react';
import axios from 'axios';

export default function Assistant() {
  const { t, i18n } = useTranslation('common');
  const [messages, setMessages] = useState<Array<{ role: string; content: string }>>([]);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const getPreWrittenQuestions = () => {
    const questions: any = {
      en: [
        'What is the best time to plant rice?',
        'How to control pests in wheat crops?',
        'What fertilizers are needed for cotton?',
        'How to improve soil health?',
        'What is crop rotation?',
      ],
      hi: [
        'चावल लगाने का सबसे अच्छा समय क्या है?',
        'गेहूं की फसल में कीटों को कैसे नियंत्रित करें?',
        'कपास के लिए कौन सी खाद की आवश्यकता है?',
        'मिट्टी के स्वास्थ्य में कैसे सुधार करें?',
        'फसल चक्र क्या है?',
      ],
      ur: [
        'چاول لگانے کا بہترین وقت کیا ہے؟',
        'گندم کی فصل میں کیڑوں کو کیسے کنٹرول کریں؟',
        'کپاس کے لیے کون سی کھاد درکار ہے؟',
        'مٹی کی صحت کیسے بہتر بنائیں؟',
        'فصل کی گردش کیا ہے؟',
      ],
      te: [
        'వరి నాటడానికి ఉత్తమ సమయం ఏమిటి?',
        'గోధుమ పంటలలో కీటకాలను ఎలా నియంత్రించాలి?',
        'పత్తికి ఏ ఎరువులు అవసరం?',
        'న ch భూమి ఆరోగ్యాన్ని ఎలా మెరుగుపరచాలి?',
        'పంట భ్రమణం అంటే ఏమిటి?',
      ],
    };
    return questions[i18n.language] || questions.en;
  };

  const preWrittenQuestions = getPreWrittenQuestions();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async (message: string) => {
    if (!message.trim()) return;

    const userMessage = { role: 'user', content: message };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:8000/api/assistant', {
        message,
        language: i18n.language,
      });
      const assistantMessage = { role: 'assistant', content: response.data.response };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = {
        role: 'assistant',
        content: mounted ? t('common.error') : 'Sorry, I encountered an error. Please try again.',
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const recognitionRef = useRef<any>(null);

  const startListening = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      // Stop any existing recognition
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }

      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      
      // Set language based on current UI language
      const langMap: any = {
        'en': 'en-US',
        'hi': 'hi-IN',
        'ur': 'ur-PK',
        'te': 'te-IN'
      };
      recognition.lang = langMap[i18n.language] || 'en-US';
      recognition.continuous = false;
      recognition.interimResults = true; // Show interim results for better UX

      recognition.onstart = () => {
        setListening(true);
      };

      recognition.onresult = (event: any) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
        
        // If final result, stop listening
        if (event.results[event.resultIndex].isFinal) {
          setListening(false);
        }
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setListening(false);
        if (event.error === 'no-speech') {
          // User didn't speak, just stop
        } else if (event.error === 'not-allowed') {
          alert(mounted ? t('common.speechNotSupported') : 'Microphone permission denied');
        }
      };

      recognition.onend = () => {
        setListening(false);
        recognitionRef.current = null;
      };

      try {
        recognition.start();
      } catch (error) {
        console.error('Error starting recognition:', error);
        setListening(false);
      }
    } else {
      alert(mounted ? t('common.speechNotSupported') : 'Speech recognition not supported in your browser');
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
      setListening(false);
    }
  };

  // Prevent hydration mismatch by using default text until mounted
  const getText = (key: string, defaultValue: string) => mounted ? t(key) : defaultValue;
  
  const assistantTitle = getText('assistant.title', 'Voice Farming Assistant');
  const startConversation = getText('common.startConversation', 'Start a conversation or select a pre-written question');
  const questionsLabel = getText('assistant.questions', 'Pre-written Questions');
  const typeMessage = getText('common.typeMessage', 'Type your message...');
  const stopListeningText = getText('assistant.stopListening', 'Stop Listening');
  const speakText = getText('assistant.speak', 'Speak');
  const listeningText = getText('assistant.listening', 'Listening...');
  const errorText = getText('common.error', 'Sorry, I encountered an error. Please try again.');

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
        {assistantTitle}
      </h1>

      <div className="bg-white rounded-lg shadow-lg p-6 h-[600px] flex flex-col">
        <div className="flex-1 overflow-y-auto mb-4 space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <p>{startConversation}</p>
            </div>
          )}
          {messages.map((msg, index) => (
            <div
              key={index}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-4 ${
                  msg.role === 'user'
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-lg p-4">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="mb-4">
          <h3 className="text-sm font-medium text-gray-700 mb-2">
            {questionsLabel}:
          </h3>
          <div className="flex flex-wrap gap-2">
            {preWrittenQuestions.map((q, index) => (
              <button
                key={index}
                onClick={() => sendMessage(q)}
                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded-full"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={typeMessage}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <button
            type="button"
            onClick={listening ? stopListening : startListening}
            className={`px-4 py-2 rounded-md transition-all ${
              listening
                ? 'bg-red-600 text-white animate-pulse'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
            title={listening ? stopListeningText : speakText}
          >
            <Mic className={`w-5 h-5 ${listening ? 'animate-pulse' : ''}`} />
          </button>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
        {listening && (
          <div className="text-sm text-red-600 mt-2 text-center flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
            <span>{listeningText}</span>
            <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
          </div>
        )}
      </div>
    </div>
  );
}

