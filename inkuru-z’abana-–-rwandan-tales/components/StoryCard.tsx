
import React, { useState, useEffect } from 'react';
import { useLanguage } from '../App';
import { Story } from '../types';
import { generateImage } from '../services/geminiService';
import { PhotoIcon } from './icons';
import { saveImageToCache, getImageFromCache } from '../lib/cache';

interface StoryCardProps {
  story: Story;
  onSelect: (storyId: string) => void;
}

const ImageLoader: React.FC = () => (
    <div className="w-full h-full flex items-center justify-center bg-stone-200">
        <svg className="animate-spin h-10 w-10 text-teal-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
    </div>
);

const ImageError: React.FC = () => (
    <div className="w-full h-full flex flex-col items-center justify-center bg-stone-200 text-stone-500 p-4 text-center">
        <PhotoIcon className="w-12 h-12 mb-2" />
        <p className="text-xs font-semibold">Image could not load</p>
    </div>
);


const StoryCard: React.FC<StoryCardProps> = ({ story, onSelect }) => {
  const { t } = useLanguage();
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const cacheKey = `image_cache_${story.id}_cover`;
    let isMounted = true;

    const fetchImage = async () => {
      setIsLoading(true);
      setIsError(false);
      const cachedImage = await getImageFromCache(cacheKey);
      if (cachedImage) {
        if (isMounted) {
          setImageUrl(cachedImage);
          setIsLoading(false);
        }
        return;
      }
      
      try {
        const generatedUrl = await generateImage(story.coverImagePrompt, '3:4');
        if (isMounted) {
            setImageUrl(generatedUrl);
            await saveImageToCache(cacheKey, generatedUrl);
        }
      } catch (error) {
        console.error("Failed to generate story card image:", error);
        if (isMounted) {
            setIsError(true);
        }
      } finally {
        if (isMounted) {
            setIsLoading(false);
        }
      }
    };

    fetchImage();

    return () => {
        isMounted = false;
    };
  }, [story.id, story.coverImagePrompt]);

  return (
    <button
      onClick={() => onSelect(story.id)}
      className="group flex flex-col items-center text-center space-y-2 cursor-pointer transition-transform transform hover:scale-105"
      disabled={isError}
    >
      <div className="w-full aspect-[4/5] bg-stone-200 rounded-2xl shadow-lg overflow-hidden transition-shadow duration-300 group-hover:shadow-xl">
        {isLoading ? (
            <ImageLoader />
        ) : isError ? (
            <ImageError />
        ) : (
            <img src={imageUrl!} alt={t(story.titleKey)} className="w-full h-full object-cover" />
        )}
      </div>
      <h3 className="text-md md:text-lg font-display font-semibold text-stone-700 group-hover:text-teal-600 transition-colors">
        {t(story.titleKey)}
      </h3>
    </button>
  );
};

export default StoryCard;
