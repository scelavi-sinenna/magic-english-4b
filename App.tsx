
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { AppState, Word, Unit, StorySegment } from './types';
import { UNITS, VOCABULARY } from './constants';
import { speakWord, generateAdventureStory, generateCartoonImage, getCachedImage, isWordCached } from './services/geminiService';

const App: React.FC = () => {
  const [currentState, setCurrentState] = useState<AppState>(AppState.HOME);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [userInput, setUserInput] = useState("");
  const [feedback, setFeedback] = useState<{correct: boolean, msg: string, revealedAnswer?: string} | null>(null);
  
  // Adventure Mode State
  const [adventureStory, setAdventureStory] = useState<StorySegment[]>([]);
  const [adventureStep, setAdventureStep] = useState(0);
  const [loadingAdventure, setLoadingAdventure] = useState(false);

  // Image states
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const [loadingImage, setLoadingImage] = useState(false);
  const [preloadingProgress, setPreloadingProgress] = useState<{current: number, total: number} | null>(null);

  const activeWords = useMemo(() => {
    return selectedUnit ? VOCABULARY.filter(w => w.unit === selectedUnit.id) : [];
  }, [selectedUnit]);

  // Handle image loading for words
  useEffect(() => {
    const word = activeWords[currentWordIndex];
    if (word && (currentState === AppState.FLASHCARD || currentState === AppState.SPELLING)) {
      loadWordImage(word.english);
    }
  }, [currentWordIndex, currentState, activeWords]);

  // Handle image loading for adventure
  useEffect(() => {
    if (currentState === AppState.ADVENTURE && adventureStory[adventureStep]) {
      const scene = adventureStory[adventureStep].plot.replace('____', adventureStory[adventureStep].challengeWord);
      loadWordImage(scene);
    }
  }, [adventureStep, currentState, adventureStory]);

  const loadWordImage = async (query: string) => {
    // 1. Check persistent "package" (localStorage)
    const cached = getCachedImage(query);
    if (cached) {
      setCurrentImage(cached);
      setLoadingImage(false);
      return;
    }

    // 2. Not in package, trigger "Magic Creation"
    setLoadingImage(true);
    setCurrentImage(null);
    const img = await generateCartoonImage(query);
    if (img) {
      setCurrentImage(img);
    }
    setLoadingImage(false);
  };

  const preloadUnitImages = async () => {
    if (!selectedUnit) return;
    setPreloadingProgress({ current: 0, total: activeWords.length });
    
    for (let i = 0; i < activeWords.length; i++) {
      const word = activeWords[i];
      if (!isWordCached(word.english)) {
        await generateCartoonImage(word.english);
      }
      setPreloadingProgress(prev => prev ? { ...prev, current: i + 1 } : null);
    }
    
    setTimeout(() => setPreloadingProgress(null), 1000);
  };

  const selectUnit = (unit: Unit) => {
    setSelectedUnit(unit);
    setCurrentState(AppState.UNIT_VIEW);
    setCurrentWordIndex(0);
    setIsFlipped(false);
    setFeedback(null);
    setUserInput("");
  };

  const startAdventure = async () => {
    if (!selectedUnit) return;
    setLoadingAdventure(true);
    setCurrentState(AppState.ADVENTURE);
    const shuffled = [...activeWords].sort(() => 0.5 - Math.random());
    const targetWords = shuffled.slice(0, 5).map(w => w.english);
    const story = await generateAdventureStory(selectedUnit.title, targetWords);
    setAdventureStory(story);
    setAdventureStep(0);
    setLoadingAdventure(false);
    setUserInput("");
    setFeedback(null);
  };

  const checkAdventureAnswer = () => {
    if (feedback?.revealedAnswer) return; 
    const current = adventureStory[adventureStep];
    const isCorrect = userInput.toLowerCase().trim() === current.challengeWord.toLowerCase();
    
    if (isCorrect) {
      speakWord(current.challengeWord);
      setFeedback({ correct: true, msg: "Bingo! The path is open! 🌈" });
      setTimeout(() => {
        if (adventureStep < adventureStory.length - 1) {
          setAdventureStep(prev => prev + 1);
          setFeedback(null);
          setUserInput("");
        } else {
          setFeedback({ correct: true, msg: "Adventure Complete! You are a Hero! 🏆" });
        }
      }, 2000);
    } else {
      setFeedback({ 
        correct: false, 
        msg: "The magic failed! 💫", 
        revealedAnswer: current.challengeWord.toUpperCase() 
      });
      speakWord(current.challengeWord);
      setTimeout(() => {
        setFeedback(null);
        setUserInput("");
      }, 3000);
    }
  };

  const goHome = () => {
    setCurrentState(AppState.HOME);
    setSelectedUnit(null);
    setAdventureStory([]);
    setCurrentImage(null);
  };

  const nextWord = () => {
    setCurrentWordIndex((prev) => (prev + 1) % activeWords.length);
    setIsFlipped(false);
    setFeedback(null);
    setUserInput("");
  };

  const ImagePlaceholder = () => (
    <div className="w-full h-48 sm:h-64 bg-sky-50 rounded-2xl flex flex-col items-center justify-center border-4 border-dashed border-sky-100 animate-pulse">
      <i className="fa-solid fa-wand-sparkles text-sky-200 text-4xl mb-2"></i>
      <span className="text-sky-300 font-bold text-sm">Casting magic ink...</span>
    </div>
  );

  const renderHome = () => (
    <div className="p-6 max-w-4xl mx-auto">
      <header className="text-center mb-10">
        <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-2">Magic English 4B</h1>
        <p className="text-gray-500 text-lg">Your vocabulary adventure starts here!</p>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {UNITS.map(unit => (
          <button
            key={unit.id}
            onClick={() => selectUnit(unit)}
            className={`${unit.color} text-white p-8 rounded-[2rem] shadow-xl transform transition hover:scale-105 active:scale-95 flex flex-col items-center justify-center space-y-4 relative overflow-hidden group`}
          >
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-150 transition-transform">
              <i className="fa-solid fa-cloud text-6xl"></i>
            </div>
            <span className="text-6xl filter drop-shadow-md">{unit.icon}</span>
            <span className="text-xl font-bold">{unit.title}</span>
            <span className="bg-white/30 backdrop-blur-sm px-4 py-1 rounded-full text-sm font-semibold">
              {VOCABULARY.filter(w => w.unit === unit.id).length} Words
            </span>
          </button>
        ))}
      </div>
    </div>
  );

  const renderAdventure = () => {
    if (loadingAdventure) {
      return (
        <div className="flex flex-col items-center justify-center h-[60vh]">
          <div className="w-20 h-20 border-8 border-blue-200 border-t-blue-500 rounded-full animate-spin mb-6"></div>
          <h2 className="text-2xl font-bold text-blue-600 animate-pulse">Consulting the Magic Map...</h2>
          <p className="text-gray-400 mt-2">Creating your unique story quest</p>
        </div>
      );
    }

    if (adventureStory.length === 0) return null;

    const currentStep = adventureStory[adventureStep];
    const isFinished = feedback?.msg.includes("Complete");

    return (
      <div className="p-6 max-w-2xl mx-auto animate-fade-in">
        <div className="flex justify-between items-center mb-8">
           <button onClick={() => setCurrentState(AppState.UNIT_VIEW)} className="text-blue-500 font-bold bg-white px-4 py-2 rounded-xl shadow-sm">
            <i className="fa-solid fa-chevron-left mr-2"></i> Quit Quest
          </button>
          <div className="flex items-center space-x-2">
            {[0, 1, 2, 3, 4].map(i => (
              <div key={i} className={`h-3 w-10 rounded-full transition-colors ${i <= adventureStep ? 'bg-amber-400 shadow-sm shadow-amber-200' : 'bg-gray-200'}`} />
            ))}
          </div>
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-2xl p-6 sm:p-10 relative border-b-8 border-amber-200 overflow-hidden">
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 bg-amber-400 rounded-2xl flex items-center justify-center text-4xl shadow-lg border-4 border-white z-10">
            🧙‍♂️
          </div>
          
          <div className="mt-8 text-center space-y-6">
            <div className="relative rounded-3xl overflow-hidden shadow-inner bg-gray-50 border-4 border-amber-50">
              {loadingImage ? <ImagePlaceholder /> : currentImage ? (
                <img src={currentImage} alt="Story scene" className="w-full h-auto object-cover bounce-in" />
              ) : <div className="h-48 flex items-center justify-center text-gray-300">Magic Ink Refilling...</div>}
            </div>

            <div className="bg-amber-50 p-6 rounded-3xl border-2 border-dashed border-amber-200 min-h-[100px] flex items-center justify-center">
              <p className="text-xl sm:text-2xl font-medium text-gray-700 leading-relaxed italic">
                "{currentStep.plot}"
              </p>
            </div>

            <div className="space-y-4">
              <p className="text-amber-600 font-bold text-lg">CLUE: {currentStep.chineseClue}</p>
              
              {!isFinished ? (
                <>
                  <input
                    autoFocus
                    type="text"
                    value={userInput}
                    onChange={(e) => setUserInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && checkAdventureAnswer()}
                    placeholder="Enter the magic word..."
                    className={`w-full text-center text-3xl sm:text-4xl font-bold rounded-2xl py-4 focus:outline-none transition-all uppercase tracking-widest border-4 ${feedback?.revealedAnswer ? 'bg-rose-50 border-rose-300 text-rose-500' : 'bg-blue-50 border-blue-100 text-blue-600 focus:border-blue-400'}`}
                  />
                  {feedback && (
                    <div className="space-y-2 animate-bounce">
                      <div className={`text-xl font-bold ${feedback.correct ? 'text-green-500' : 'text-rose-500'}`}>
                        {feedback.msg}
                      </div>
                      {feedback.revealedAnswer && (
                        <div className="text-3xl font-black text-rose-600">
                          ANSWER: {feedback.revealedAnswer}
                        </div>
                      )}
                    </div>
                  )}
                  <button 
                    onClick={checkAdventureAnswer}
                    disabled={!!feedback?.revealedAnswer}
                    className={`w-full font-black py-5 rounded-2xl shadow-lg transform transition active:scale-95 text-xl ${feedback?.revealedAnswer ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 text-white'}`}
                  >
                    {feedback?.revealedAnswer ? 'RECHARGING MAGIC...' : 'CAST SPELL ✨'}
                  </button>
                </>
              ) : (
                <div className="py-10 text-center">
                  <div className="text-6xl mb-4">👑</div>
                  <h3 className="text-3xl font-black text-amber-500 mb-6">{feedback?.msg}</h3>
                  <button onClick={goHome} className="bg-blue-600 text-white px-10 py-4 rounded-2xl font-bold text-xl hover:bg-blue-700 transition">
                    Return to Castle
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderFlashcards = () => {
    const currentWord = activeWords[currentWordIndex];
    if (!currentWord) return null;

    return (
      <div className="flex flex-col items-center p-6 space-y-8 animate-fade-in">
        <div className="w-full max-w-sm flex justify-between items-center mb-4">
          <button onClick={() => { setCurrentState(AppState.UNIT_VIEW); setCurrentImage(null); }} className="bg-white text-blue-500 font-bold px-4 py-2 rounded-xl shadow-sm hover:bg-blue-50 transition">
            <i className="fa-solid fa-chevron-left mr-2"></i> Exit
          </button>
          <div className="text-blue-400 font-black text-sm uppercase tracking-widest">Card {currentWordIndex + 1} / {activeWords.length}</div>
        </div>

        <div 
          onClick={() => setIsFlipped(!isFlipped)}
          className={`relative w-80 h-[32rem] cursor-pointer perspective-1000 ${isFlipped ? 'card-flipped' : ''}`}
        >
          <div className="card-flip-inner relative w-full h-full shadow-2xl rounded-[3rem]">
            <div className="card-front absolute inset-0 bg-white border-4 border-blue-100 rounded-[3rem] flex flex-col p-6 text-center">
              <div className="w-full flex-1 flex items-center justify-center mb-4">
                {loadingImage ? <ImagePlaceholder /> : currentImage ? (
                  <img src={currentImage} alt={currentWord.english} className="w-full h-48 sm:h-56 object-contain bounce-in" />
                ) : <div className="text-gray-200"><i className="fa-solid fa-image text-4xl"></i></div>}
              </div>
              <h2 className="text-4xl font-black text-blue-600 mb-2">{currentWord.english}</h2>
              <p className="text-lg text-blue-300 font-mono italic mb-6">{currentWord.pronunciation}</p>
              <button 
                onClick={(e) => { e.stopPropagation(); speakWord(currentWord.english); }}
                className="bg-blue-600 text-white p-4 rounded-full hover:scale-110 active:scale-95 transition shadow-lg shadow-blue-200 mb-4 mx-auto"
              >
                <i className="fa-solid fa-volume-high text-xl"></i>
              </button>
              <p className="mt-auto text-xs font-bold text-gray-300 uppercase tracking-tighter">Tap to flip</p>
            </div>
            <div className="card-back absolute inset-0 bg-gradient-to-br from-blue-500 to-blue-700 border-4 border-blue-400 rounded-[3rem] flex flex-col items-center justify-center p-8 text-center text-white">
              <h2 className="text-6xl font-black mb-10 drop-shadow-lg">{currentWord.chinese}</h2>
              <div className="bg-white/20 px-6 py-2 rounded-full text-lg font-bold">Unit {currentWord.unit}</div>
              <p className="mt-auto text-sm font-bold opacity-50 uppercase tracking-tighter">Tap to flip</p>
            </div>
          </div>
        </div>

        <div className="flex space-x-6 w-full max-w-sm">
          <button onClick={nextWord} className="flex-1 bg-white text-blue-600 border-4 border-blue-50 py-4 rounded-3xl font-black text-xl hover:bg-blue-50 transition active:scale-95">SKIP</button>
          <button onClick={nextWord} className="flex-1 bg-blue-600 text-white py-4 rounded-3xl font-black text-xl shadow-xl shadow-blue-200 hover:bg-blue-700 transition active:scale-95">NEXT</button>
        </div>
      </div>
    );
  };

  const renderSpelling = () => {
    const currentWord = activeWords[currentWordIndex];
    if (!currentWord) return null;

    const checkSpelling = () => {
      if (feedback?.revealedAnswer) return;
      const isCorrect = userInput.toLowerCase().trim() === currentWord.english.toLowerCase();
      if (isCorrect) {
        setFeedback({ correct: true, msg: "YOU GOT IT! 🎯" });
        speakWord(currentWord.english);
        setTimeout(nextWord, 1500);
      } else {
        setFeedback({ 
          correct: false, 
          msg: "ALMOST! TRY AGAIN! 👊", 
          revealedAnswer: currentWord.english.toUpperCase() 
        });
        speakWord(currentWord.english);
        setTimeout(() => {
          setFeedback(null);
          setUserInput("");
        }, 3000);
      }
    };

    return (
      <div className="flex flex-col items-center p-6 space-y-8 max-w-lg mx-auto">
        <div className="w-full flex justify-between items-center">
          <button onClick={() => { setCurrentState(AppState.UNIT_VIEW); setCurrentImage(null); }} className="bg-white text-rose-500 font-bold px-4 py-2 rounded-xl shadow-sm">
            <i className="fa-solid fa-chevron-left mr-2"></i> Quit
          </button>
          <div className="bg-rose-100 text-rose-600 px-6 py-1 rounded-full font-black text-sm uppercase tracking-tighter">SPELLING MASTER</div>
        </div>

        <div className="bg-white w-full p-8 sm:p-12 rounded-[3rem] shadow-2xl border-b-8 border-rose-400 text-center relative">
          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-rose-500 text-white p-4 rounded-2xl text-2xl shadow-lg border-4 border-white">
            <i className="fa-solid fa-pen-nib"></i>
          </div>
          
          <div className="mt-8 mb-6">
            {loadingImage ? <ImagePlaceholder /> : currentImage ? (
                <img src={currentImage} alt="hint" className="w-full h-40 object-contain mx-auto bounce-in" />
              ) : <div className="h-40 flex items-center justify-center text-gray-100"><i className="fa-solid fa-cloud text-6xl"></i></div>}
          </div>

          <p className="text-rose-300 font-black tracking-widest text-xs mb-2 uppercase">Translate this:</p>
          <h2 className="text-5xl font-black text-gray-800 mb-8">{currentWord.chinese}</h2>
          
          <div className="flex justify-center mb-8">
            <button 
              onClick={() => speakWord(currentWord.english)}
              className="bg-rose-50 text-rose-500 px-6 py-2 rounded-full font-black flex items-center hover:bg-rose-100 transition active:scale-95"
            >
              <i className="fa-solid fa-headphones mr-3"></i> LISTEN
            </button>
          </div>

          <input
            autoFocus
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && checkSpelling()}
            placeholder="Type here..."
            className={`w-full border-b-8 outline-none text-4xl text-center py-4 font-mono font-black uppercase tracking-[0.3em] transition-colors placeholder:tracking-normal placeholder:text-lg ${feedback?.revealedAnswer ? 'border-rose-300 text-rose-600' : 'border-rose-50 focus:border-rose-300 text-gray-800 placeholder:text-rose-100'}`}
          />

          {feedback && (
            <div className="mt-8 space-y-2 animate-bounce">
              <div className={`text-xl font-black ${feedback.correct ? 'text-green-500' : 'text-rose-500'}`}>
                {feedback.msg}
              </div>
              {feedback.revealedAnswer && (
                <div className="text-3xl font-black text-rose-600">
                  {feedback.revealedAnswer}
                </div>
              )}
            </div>
          )}
        </div>

        <button 
          onClick={checkSpelling}
          disabled={!!feedback?.revealedAnswer}
          className={`w-full py-6 rounded-3xl text-2xl font-black shadow-xl transform transition active:scale-95 ${feedback?.revealedAnswer ? 'bg-gray-300 text-white cursor-not-allowed' : 'bg-rose-500 text-white shadow-rose-200 hover:bg-rose-600'}`}
        >
          {feedback?.revealedAnswer ? 'LOOK CAREFULLY!' : 'CONFIRM MAGIC WORDS'}
        </button>
      </div>
    );
  };

  const renderUnitView = () => (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center space-x-4 mb-8">
        <button onClick={goHome} className="bg-white p-3 rounded-2xl shadow-sm text-gray-400 hover:text-blue-500 transition">
          <i className="fa-solid fa-house text-xl"></i>
        </button>
        <h1 className="text-4xl font-black text-gray-800 flex-1">{selectedUnit?.title}</h1>
        <button 
          onClick={preloadUnitImages}
          disabled={!!preloadingProgress}
          className={`px-4 py-2 rounded-xl font-bold text-sm shadow-sm transition flex items-center space-x-2 ${preloadingProgress ? 'bg-amber-100 text-amber-500' : 'bg-amber-400 text-white hover:bg-amber-500'}`}
        >
          <i className={`fa-solid ${preloadingProgress ? 'fa-spinner fa-spin' : 'fa-magic'}`}></i>
          <span>{preloadingProgress ? `${preloadingProgress.current}/${preloadingProgress.total} Saved` : 'Magic Save All'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <button 
          onClick={startAdventure}
          className="bg-gradient-to-br from-amber-400 to-orange-500 text-white p-6 rounded-[2rem] shadow-lg flex items-center space-x-4 hover:brightness-110 transition col-span-1 md:col-span-1"
        >
          <div className="bg-white/20 p-4 rounded-2xl"><i className="fa-solid fa-map-location-dot text-3xl"></i></div>
          <div className="text-left">
            <p className="font-black text-xl">ADVENTURE</p>
            <p className="text-xs opacity-90">RPG Story Quest</p>
          </div>
        </button>
        <button 
          onClick={() => setCurrentState(AppState.FLASHCARD)}
          className="bg-gradient-to-br from-blue-400 to-blue-600 text-white p-6 rounded-[2rem] shadow-lg flex items-center space-x-4 hover:brightness-110 transition"
        >
          <div className="bg-white/20 p-4 rounded-2xl"><i className="fa-solid fa-copy text-3xl"></i></div>
          <div className="text-left">
            <p className="font-black text-xl">FLASHCARDS</p>
            <p className="text-xs opacity-90">Review Mode</p>
          </div>
        </button>
        <button 
          onClick={() => setCurrentState(AppState.SPELLING)}
          className="bg-gradient-to-br from-rose-400 to-rose-600 text-white p-6 rounded-[2rem] shadow-lg flex items-center space-x-4 hover:brightness-110 transition"
        >
          <div className="bg-white/20 p-4 rounded-2xl"><i className="fa-solid fa-spell-check text-3xl"></i></div>
          <div className="text-left">
            <p className="font-black text-xl">SPELLING</p>
            <p className="text-xs opacity-90">Master Spelling</p>
          </div>
        </button>
      </div>

      <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden mb-8 border border-sky-100">
        <div className="bg-sky-50 px-8 py-5 border-b flex justify-between items-center">
          <h3 className="font-black text-sky-800 tracking-wide uppercase text-sm">Unit Vocabulary ({activeWords.length})</h3>
          <span className="text-xs text-sky-400 font-bold">✨ = Locally Saved</span>
        </div>
        <div className="divide-y divide-sky-50 max-h-[500px] overflow-y-auto">
          {activeWords.map((word) => (
            <div key={word.id} className="px-8 py-5 flex items-center hover:bg-sky-50/50 transition group">
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                   <p className="text-2xl font-black text-gray-800">{word.english}</p>
                   {isWordCached(word.english) && <span title="Locally Saved" className="text-amber-400">✨</span>}
                </div>
                <p className="text-sm font-medium text-blue-400">{word.pronunciation}</p>
              </div>
              <div className="flex-1 text-right">
                <p className="text-xl font-bold text-gray-500">{word.chinese}</p>
              </div>
              <button 
                onClick={() => speakWord(word.english)}
                className="ml-6 p-3 bg-blue-50 text-blue-500 rounded-xl opacity-0 group-hover:opacity-100 transition hover:bg-blue-100"
              >
                <i className="fa-solid fa-volume-high"></i>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-sky-50 pb-20 overflow-x-hidden">
      <nav className="bg-white/90 backdrop-blur-xl sticky top-0 z-20 px-6 py-5 flex justify-between items-center border-b-4 border-sky-100 shadow-sm">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={goHome}>
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-blue-200 transform rotate-3">
            <i className="fa-solid fa-wand-magic-sparkles text-xl"></i>
          </div>
          <div>
            <span className="text-2xl font-black text-gray-800 tracking-tighter block leading-none">MAGIC</span>
            <span className="text-xs font-black text-blue-500 tracking-[0.2em] uppercase block leading-none mt-1">ENGLISH</span>
          </div>
        </div>
        <div className="flex space-x-4">
          <div className="hidden sm:flex items-center bg-blue-50 px-4 py-2 rounded-2xl border-2 border-blue-100">
            <i className="fa-solid fa-fire text-orange-500 mr-2"></i>
            <span className="font-black text-blue-700 text-sm">LEVEL 4B</span>
          </div>
          <button onClick={goHome} className="bg-gray-100 p-3 rounded-2xl text-gray-500 hover:bg-gray-200 transition">
             <i className="fa-solid fa-bars"></i>
          </button>
        </div>
      </nav>

      <main className="mt-8">
        {currentState === AppState.HOME && renderHome()}
        {currentState === AppState.UNIT_VIEW && renderUnitView()}
        {currentState === AppState.FLASHCARD && renderFlashcards()}
        {currentState === AppState.SPELLING && renderSpelling()}
        {currentState === AppState.ADVENTURE && renderAdventure()}
      </main>
    </div>
  );
};

export default App;
