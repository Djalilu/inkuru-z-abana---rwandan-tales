import React, { useState, useCallback, useMemo, createContext, useContext } from 'react';
import { LanguageCode, Language } from './types';
import { translations } from './lib/localization';
import HomePage from './components/HomePage';
import StoryViewerPage from './components/StoryViewerPage';
import StoryCreatorPage from './components/StoryCreatorPage';
import { SUPPORTED_LANGUAGES } from './constants';
import { stories } from './data/stories';

// --- Language Context ---
interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// --- Main App Component ---
type View = 'home' | 'story' | 'creator';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('home');
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [language, setLanguageState] = useState<Language>(SUPPORTED_LANGUAGES[0]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const t = useCallback((key: string): string => {
    return translations[language.code][key] || key;
  }, [language.code]);

  const languageContextValue = useMemo(() => ({
    language,
    setLanguage,
    t,
  }), [language, setLanguage, t]);

  const handleSelectStory = (storyId: string) => {
    setSelectedStoryId(storyId);
    setCurrentView('story');
  };

  const handleBackToHome = () => {
    setCurrentView('home');
    setSelectedStoryId(null);
  };
  
  const handleGoToCreator = () => {
      setCurrentView('creator');
  };

  const selectedStory = useMemo(() => {
    return stories.find(s => s.id === selectedStoryId);
  }, [selectedStoryId]);

  const renderView = () => {
    switch (currentView) {
      case 'story':
        return selectedStory ? (
          <StoryViewerPage story={selectedStory} onBack={handleBackToHome} />
        ) : (
          <HomePage onSelectStory={handleSelectStory} onGoToCreator={handleGoToCreator}/>
        );
      case 'creator':
        return <StoryCreatorPage onBack={handleBackToHome} />;
      case 'home':
      default:
        return <HomePage onSelectStory={handleSelectStory} onGoToCreator={handleGoToCreator}/>;
    }
  };

  return (
    <LanguageContext.Provider value={languageContextValue}>
      <div className="min-h-screen">
        <main className="container mx-auto p-4 sm:p-6 lg:p-8">
            {renderView()}
        </main>
      </div>
    </LanguageContext.Provider>
  );
};

export default App;