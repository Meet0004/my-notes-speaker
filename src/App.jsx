import React, { useState, useEffect } from 'react';
import { Volume2, Pause, Play, SkipBack, SkipForward, Settings, Moon, Sun } from 'lucide-react';

export default function TextToSpeechApp() {
  const [text, setText] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = speechSynthesis.getVoices();
      setVoices(availableVoices);
      if (availableVoices.length > 0 && !selectedVoice) {
        setSelectedVoice(availableVoices[0]);
      }
    };

    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
  }, [selectedVoice]);

  const speak = () => {
    if (!text.trim()) {
      alert('Please enter some text to speak!');
      return;
    }

    if (isPaused) {
      speechSynthesis.resume();
      setIsPaused(false);
      setIsSpeaking(true);
      return;
    }

    // Force stop any ongoing speech
    speechSynthesis.cancel();
    
    // Small delay to ensure clean start
    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = volume;
      
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }

      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };

      utterance.onerror = (e) => {
        console.error('Speech error:', e);
        setIsSpeaking(false);
        setIsPaused(false);
      };

      speechSynthesis.speak(utterance);
    }, 100);
  };

  const pause = () => {
    speechSynthesis.pause();
    setIsPaused(true);
    setIsSpeaking(false);
  };

  const stop = () => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  const skipForward = () => {
    const words = text.split(' ');
    const currentIndex = Math.floor(words.length * 0.1);
    const newText = words.slice(currentIndex).join(' ');
    setText(newText);
    stop();
  };

  const skipBackward = () => {
    stop();
    speak();
  };

  const sampleNotes = `Email Sync System Project Overview:

Question 1: What is this project?
This is an Email Sync System that automatically syncs, categorizes, and helps manage emails from multiple accounts.

Question 2: How does categorization work?
The system uses keyword pattern matching to categorize emails into Interested, Meeting Booked, Not Interested, Spam, Out of Office, and Uncategorized.

Question 3: What is the role of IMAP Service?
IMAP Service connects to email accounts and monitors them in real-time. It fetches the last 30 days of emails and uses IDLE mode to detect new emails instantly.

Question 4: What does RAG Service do?
RAG Service generates AI-powered reply suggestions. It can use OpenAI GPT or fallback to rule-based templates for different email scenarios.

Question 5: What is Elasticsearch?
Elasticsearch is a powerful search engine and database that stores all emails and enables super-fast full-text searches across millions of emails.

Question 6: What is Docker's role?
Docker runs Elasticsearch and the Node.js app in isolated containers, making setup easy and ensuring consistent environments across different machines.`;

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 to-indigo-100'} p-6 transition-colors duration-300`}>
      <div className="max-w-4xl mx-auto">
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-8 transition-colors duration-300`}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Volume2 className={`w-8 h-8 ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`} />
              <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Notes Speaker</h1>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-lg transition-colors`}
                title="Toggle Dark Mode"
              >
                {darkMode ? (
                  <Sun className="w-6 h-6 text-yellow-400" />
                ) : (
                  <Moon className="w-6 h-6 text-gray-600" />
                )}
              </button>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`p-2 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-lg transition-colors`}
              >
                <Settings className={`w-6 h-6 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`} />
              </button>
            </div>
          </div>

          <p className={`${darkMode ? 'text-gray-300' : 'text-gray-600'} mb-6`}>
            Paste your notes and listen to them being read aloud. Perfect for revision!
          </p>

          {showSettings && (
            <div className={`mb-6 p-4 ${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg space-y-4 transition-colors duration-300`}>
              <h3 className={`font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-700'} mb-3`}>Voice Settings</h3>
              
              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                  Voice (Select Female Voice)
                </label>
                <select
                  value={selectedVoice?.name || ''}
                  onChange={(e) => {
                    const voice = voices.find(v => v.name === e.target.value);
                    setSelectedVoice(voice);
                    stop(); // Stop current speech when changing voice
                  }}
                  className={`w-full p-2 border ${darkMode ? 'border-gray-600 bg-gray-800 text-gray-200' : 'border-gray-300 bg-white'} rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent`}
                >
                  {voices.map((voice) => (
                    <option key={voice.name} value={voice.name}>
                      {voice.name} ({voice.lang}) {voice.name.toLowerCase().includes('female') ? '👩' : voice.name.toLowerCase().includes('male') ? '👨' : ''}
                    </option>
                  ))}
                </select>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
                  Look for voices with "Female" in the name or try "Google UK English Female"
                </p>
              </div>

              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                  Speed: {rate.toFixed(1)}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={rate}
                  onChange={(e) => {
                    setRate(parseFloat(e.target.value));
                    if (isSpeaking || isPaused) {
                      stop(); // Need to restart for speed change
                    }
                  }}
                  className="w-full accent-indigo-600"
                />
                <div className={`flex justify-between text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
                  <span>0.5x (Slow)</span>
                  <span>1.0x (Normal)</span>
                  <span>2.0x (Fast)</span>
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                  Pitch: {pitch.toFixed(1)}
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={pitch}
                  onChange={(e) => {
                    setPitch(parseFloat(e.target.value));
                    if (isSpeaking || isPaused) {
                      stop(); // Need to restart for pitch change
                    }
                  }}
                  className="w-full accent-indigo-600"
                />
                <div className={`flex justify-between text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
                  <span>0.5 (Low)</span>
                  <span>1.0 (Normal)</span>
                  <span>2.0 (High)</span>
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                  Volume: {(volume * 100).toFixed(0)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>
          )}

          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Your Notes
              </label>
              <button
                onClick={() => setText(sampleNotes)}
                className={`text-sm ${darkMode ? 'text-indigo-400 hover:text-indigo-300' : 'text-indigo-600 hover:text-indigo-700'} font-medium`}
              >
                Load Sample Notes
              </button>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste your notes here... unlimited text supported!"
              className={`w-full h-64 p-4 border-2 ${darkMode ? 'border-gray-600 bg-gray-700 text-gray-200 placeholder-gray-400' : 'border-gray-300 bg-white text-gray-900'} rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none transition-colors duration-300`}
            />
            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-2`}>
              Character count: {text.length}
            </p>
          </div>

          <div className="flex gap-3 justify-center">
            <button
              onClick={skipBackward}
              disabled={!isSpeaking && !isPaused}
              className={`p-4 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} disabled:opacity-50 disabled:cursor-not-allowed rounded-full transition-colors`}
              title="Restart"
            >
              <SkipBack className={`w-6 h-6 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} />
            </button>

            {!isSpeaking && !isPaused ? (
              <button
                onClick={speak}
                className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
              >
                <Play className="w-6 h-6" />
                Start Reading
              </button>
            ) : isPaused ? (
              <>
                <button
                  onClick={speak}
                  className="px-8 py-4 bg-green-500 hover:bg-green-600 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                >
                  <Play className="w-6 h-6" />
                  Resume
                </button>
                <button
                  onClick={stop}
                  className="px-8 py-4 bg-red-500 hover:bg-red-600 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  Stop
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={pause}
                  className="px-8 py-4 bg-yellow-500 hover:bg-yellow-600 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                >
                  <Pause className="w-6 h-6" />
                  Pause
                </button>
                <button
                  onClick={stop}
                  className="px-8 py-4 bg-red-500 hover:bg-red-600 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  Stop
                </button>
              </>
            )}

            <button
              onClick={skipForward}
              disabled={!isSpeaking && !isPaused}
              className={`p-4 ${darkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} disabled:opacity-50 disabled:cursor-not-allowed rounded-full transition-colors`}
              title="Skip Forward"
            >
              <SkipForward className={`w-6 h-6 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`} />
            </button>
          </div>

          <div className={`mt-8 p-4 ${darkMode ? 'bg-gray-700' : 'bg-blue-50'} rounded-lg transition-colors duration-300`}>
            <h3 className={`font-semibold ${darkMode ? 'text-gray-200' : 'text-gray-800'} mb-2`}>💡 Tips:</h3>
            <ul className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'} space-y-1`}>
              <li>• Works offline - no internet needed after page loads</li>
              <li>• <strong>Change speed/pitch?</strong> Stop and restart reading for changes to apply</li>
              <li>• <strong>Resume not working?</strong> Some browsers don't support resume - just click Stop then Start</li>
              <li>• Look for "Female" voices in the dropdown (e.g., "Google UK English Female")</li>
              <li>• Format notes with clear questions and answers for better recall</li>
              <li>• Works on mobile browsers too!</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}