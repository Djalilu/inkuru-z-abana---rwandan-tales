
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../App';
import { Story } from '../types';
import { NextArrowIcon, BackArrowIcon, ShareIcon, BackToHomeIcon, PhotoIcon } from './icons';
import LanguageSwitcher from './LanguageSwitcher';
import { generateImage } from '../services/geminiService';
import { saveImageToCache, getImageFromCache } from '../lib/cache';

interface StoryViewerPageProps {
  story: Story;
  onBack: () => void;
}

const ImageLoader: React.FC = () => (
    <div className="w-full h-full flex items-center justify-center bg-stone-200">
        <svg className="animate-spin h-12 w-12 text-teal-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    </div>
);

const ImageError: React.FC = () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-stone-200 text-stone-500 p-4 text-center">
        <PhotoIcon className="w-16 h-16 mb-4" />
        <p className="text-lg font-semibold">Image could not be loaded</p>
    </div>
);


const StoryViewerPage: React.FC<StoryViewerPageProps> = ({ story, onBack }) => {
  const { t } = useLanguage();
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isImageLoading, setIsImageLoading] = useState(true);
  const [isImageError, setIsImageError] = useState(false);

  const currentScene = story.scenes[currentSceneIndex];
  const isLastScene = currentSceneIndex === story.scenes.length - 1;

  // Reset scene on story change
  useEffect(() => {
    setCurrentSceneIndex(0);
  }, [story]);

  useEffect(() => {
    if (!currentScene) return;

    let isMounted = true;
    const cacheKey = `image_cache_${story.id}_${currentSceneIndex}`;

    const fetchImage = async () => {
        setIsImageLoading(true);
        setIsImageError(false);
        const cachedImage = await getImageFromCache(cacheKey);
        if (cachedImage) {
            if (isMounted) {
                setImageUrl(cachedImage);
                setIsImageLoading(false);
            }
            return;
        }

        try {
            const generatedUrl = await generateImage(currentScene.imagePrompt, '16:9');
            if (isMounted) {
                setImageUrl(generatedUrl);
                await saveImageToCache(cacheKey, generatedUrl);
            }
        } catch (error) {
            console.error(`Failed to generate image for scene ${currentSceneIndex}:`, error);
            if (isMounted) {
                setIsImageError(true);
            }
        } finally {
            if (isMounted) {
                setIsImageLoading(false);
            }
        }
    };

    fetchImage();
    
    return () => {
        isMounted = false;
    }
  }, [currentScene, story.id, currentSceneIndex]);


  const handleNext = () => {
    if (!isLastScene) {
      setCurrentSceneIndex(prev => prev + 1);
    }
  };
  
  const handleBack = () => {
    if (currentSceneIndex > 0) {
      setCurrentSceneIndex(prev => prev - 1);
    }
  };

  const handleReadAgain = () => {
    setCurrentSceneIndex(0);
  };
  
  return (
    <div className="w-full max-w-7xl mx-auto flex flex-col min-h-[90vh]">
      <header className="flex justify-between items-center mb-4">
          <button onClick={onBack} className="flex items-center gap-2 text-stone-600 hover:text-teal-600 transition-colors font-semibold">
              <BackToHomeIcon className="w-6 h-6" />
              <span>{t('btn_back_to_library')}</span>
          </button>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
          </div>
      </header>

      <div className="flex-grow bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col">
        <div className="relative w-full aspect-video bg-stone-200">
           {isImageLoading ? (
                <ImageLoader />
           ) : isImageError ? (
                <ImageError />
           ) : (
                <img src={imageUrl!} alt={t(story.titleKey)} className="w-full h-full object-cover"/>
           )}
           <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-6 flex flex-col justify-end">
               <h1 className="text-3xl md:text-5xl font-display font-bold text-white drop-shadow-lg">{t(story.titleKey)}</h1>
           </div>
        </div>
        
        <div className="p-6 md:p-8 flex-grow flex flex-col justify-between">
          <p className="text-lg md:text-xl text-stone-700 leading-relaxed">
              {currentScene && (t(currentScene.textKey) || 'Story text will appear here...')}
          </p>

          {isLastScene && (
              <div className="mt-8 p-6 bg-amber-100/50 border-l-4 border-amber-400 rounded-r-lg">
                  <h3 className="font-display text-2xl font-bold text-amber-600">{t('lesson_of_the_day')}</h3>
                  <p className="text-lg text-stone-600 mt-2">{t(story.moralKey)}</p>
              </div>
          )}
        </div>

        <footer className="bg-stone-50 p-4 rounded-b-3xl border-t border-stone-200 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-4">
              <button onClick={handleBack} disabled={currentSceneIndex === 0} className="p-3 rounded-full bg-stone-200 text-stone-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-300 transition">
                  <BackArrowIcon className="w-6 h-6"/>
              </button>
              <button onClick={handleNext} disabled={isLastScene} className="p-3 rounded-full bg-stone-200 text-stone-600 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-300 transition">
                  <NextArrowIcon className="w-6 h-6"/>
              </button>
          </div>

          <div className="flex items-center gap-2">
            {isLastScene && (
              <button onClick={handleReadAgain} className="font-semibold py-2 px-4 rounded-full bg-orange-400 text-white hover:bg-orange-500 transition shadow">
                  {t('btn_read_again')}
              </button>
            )}
             <button onClick={() => alert('Share feature coming soon!')} className="flex items-center gap-2 font-semibold py-2 px-4 rounded-full bg-stone-200 text-stone-700 hover:bg-stone-300 transition">
                <ShareIcon className="w-5 h-5"/>
                <span>{t('btn_share')}</span>
              </button>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default StoryViewerPage;
