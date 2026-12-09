import React, { useState } from 'react';
import { Mic, Volume2, VolumeX, X, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const VoiceAssistant: React.FC = () => {
  const { language, t, speechText, isSpeaking, stopSpeech, openAiWithPrompt, profile } = useApp();
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechError, setSpeechError] = useState('');

  const adviceSample =
    language === 'mr'
      ? `नमस्कार ${profile.fullName}. आज चाकण बाजारपेठेत वाहतूक खर्च वजा करून चांगला निव्वळ नफा मिळण्याची शक्यता आहे.`
      : language === 'hi'
      ? `नमस्ते ${profile.fullName}. आज चाकण मंडी में परिवहन खर्च घटाकर बेहतर शुद्ध लाभ मिलने की संभावना है।`
      : `Hello ${profile.fullName}. Today Chakan APMC shows a higher estimated net realization after transport costs than distant markets.`;

  const startBrowserVoiceInput = () => {
    setSpeechError('');
    const w = window as unknown as {
      SpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
        onerror: () => void;
        onend: () => void;
        start: () => void;
      };
    };

    const Rec = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Rec) {
      setSpeechError('Browser speech recognition is unavailable here; use a simulated voice command below.');
      return;
    }
    const recognition = new Rec();
    recognition.lang = language === 'mr' ? 'mr-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    setListening(true);
    recognition.onresult = (event) => {
      const spoken = event.results[0]?.[0]?.transcript || '';
      setTranscript(spoken);
      setListening(false);
    };
    recognition.onerror = () => {
      setListening(false);
      setSpeechError('Microphone permission denied or speech capture failed. Try simulated voice queries below.');
    };
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  return (
    <div className="fixed bottom-18 lg:bottom-6 right-5 z-40 no-print">
      {open && (
        <div
          className="mb-3 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-lg space-y-3"
          role="dialog"
          aria-label="Voice Assistant"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              Voice Assistant ({language.toUpperCase()})
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.common.close}
              className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => (isSpeaking ? stopSpeech() : speechText(adviceSample))}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#166534] dark:text-emerald-300 text-xs font-bold cursor-pointer"
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isSpeaking ? 'Stop Playback' : 'Listen to AI Advice'}</span>
            </button>

            <button
              type="button"
              onClick={startBrowserVoiceInput}
              className="py-2 px-3 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              {listening ? 'Listening...' : 'Mic Input'}
            </button>
          </div>

          {transcript && (
            <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
              <div className="font-semibold text-slate-800 dark:text-slate-200">Captured: "{transcript}"</div>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openAiWithPrompt(transcript);
                }}
                className="text-[#15803D] dark:text-emerald-400 font-bold hover:underline cursor-pointer"
              >
                Send to AI PILOT
              </button>
            </div>
          )}

          {speechError && <p className="text-[11px] text-[#92400E] dark:text-amber-300">{speechError}</p>}

          <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-800 pt-2.5">
            <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Simulated Voice Commands (Demo):
            </div>
            {[
              'Which mandi gives better net profit for Onion?',
              'Which government schemes fit my 4.5 acre farm?',
            ].map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => {
                  setOpen(false);
                  openAiWithPrompt(cmd);
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#15803D] dark:text-emerald-400 shrink-0" />
                <span className="truncate">{cmd}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Voice Assistant"
        className="w-11 h-11 rounded-full bg-[#15803D] text-white shadow-md hover:bg-[#166534] flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
      >
        <Mic className="w-5 h-5" />
      </button>
    </div>
  );
};
