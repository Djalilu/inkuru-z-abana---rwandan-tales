import React from 'react';
import { useLanguage } from '../App';
import { stories } from '../data/stories';
import StoryCard from './StoryCard';
import LanguageSwitcher from './LanguageSwitcher';
import { APP_TITLE } from '../constants';

interface HomePageProps {
  onSelectStory: (storyId: string) => void;
  onGoToCreator: () => void;
}

const Logo = () => (
    <div className="w-24 h-24 bg-teal-500 rounded-full flex items-center justify-center shadow-lg mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-white" viewBox="0 0 20 20" fill="currentColor">
          <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 16c1.255 0 2.443-.29 3.5-.804V4.804zM14.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 0114.5 16c1.255 0 2.443-.29 3.5-.804v-10A7.968 7.968 0 0014.5 4z" />
        </svg>
    </div>
);

const HomePage: React.FC<HomePageProps> = ({ onSelectStory, onGoToCreator }) => {
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-start">
        <div className="w-32" /> 
        <div className="text-center">
            <div className="flex justify-center">
                <Logo />
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-teal-600 drop-shadow-sm">{APP_TITLE}</h1>
            <p className="text-xl text-orange-500 font-display">{t('home_subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
        </div>
      </header>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6">
        {stories.map((story) => (
          <StoryCard key={story.id} story={story} onSelect={onSelectStory} />
        ))}
      </div>

      <div className="text-center pt-8">
        <button
          onClick={onGoToCreator}
          className="bg-gradient-to-br from-orange-400 to-red-500 text-white font-bold font-display text-lg py-4 px-8 rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
        >
          {t('btn_create_tale')}
        </button>
      </div>
    </div>
  );
};

export default HomePage;