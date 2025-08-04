import React, { useState } from 'react';
import { useLanguage } from '../App';
import { generateStory, generateImage } from '../services/geminiService';
import { GeneratedStory } from '../types';
import { BackToHomeIcon, SparklesIcon, LoadingSpinner } from './icons';

const StoryCreatorPage: React.FC<{ onBack: () => void }> = ({ onBack }) => {
    const { t } = useLanguage();
    const [prompt, setPrompt] = useState('');
    const [story, setStory] = useState<GeneratedStory | null>(null);
    const [isLoadingStory, setIsLoadingStory] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [imageStates, setImageStates] = useState<{[key: number]: {loading: boolean, url: string | null, error: string | null}}>({});

    const handleGenerateStory = async () => {
        if (!prompt.trim()) return;
        setIsLoadingStory(true);
        setError(null);
        setStory(null);
        setImageStates({});
        try {
            const result = await generateStory(prompt);
            setStory(result);
        } catch (e) {
            setError(t('creator_error_story'));
            console.error(e);
        } finally {
            setIsLoadingStory(false);
        }
    };

    const handleGenerateImage = async (sceneIndex: number, imagePrompt: string) => {
        setImageStates(prev => ({ ...prev, [sceneIndex]: { loading: true, url: null, error: null } }));
        try {
            const imageUrl = await generateImage(imagePrompt);
            setImageStates(prev => ({ ...prev, [sceneIndex]: { loading: false, url: imageUrl, error: null } }));
        } catch (e) {
            console.error(e);
            setImageStates(prev => ({ ...prev, [sceneIndex]: { loading: false, url: null, error: t('creator_error_image') } }));
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <header className="grid grid-cols-3 items-center">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="flex items-center gap-2 text-stone-600 hover:text-teal-600 transition-colors font-semibold">
                        <BackToHomeIcon className="w-6 h-6" />
                        <span>{t('btn_back_to_library')}</span>
                    </button>
                </div>
                <h1 className="text-4xl font-display font-bold text-teal-600 text-center">{t('creator_title')}</h1>
                <div></div> {/* Spacer */}
            </header>

            <div className="bg-white p-8 rounded-2xl shadow-lg space-y-4">
                <label htmlFor="story-prompt" className="block text-lg font-semibold text-stone-700">{t('creator_prompt_label')}</label>
                <textarea
                    id="story-prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={t('creator_prompt_placeholder')}
                    className="w-full h-24 p-4 border border-stone-300 rounded-lg bg-white text-stone-800 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition"
                    rows={3}
                />
                <button
                    onClick={handleGenerateStory}
                    disabled={isLoadingStory}
                    className="w-full flex items-center justify-center gap-3 bg-gradient-to-br from-orange-400 to-red-500 text-white font-bold font-display text-lg py-3 px-6 rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoadingStory ? <LoadingSpinner /> : <SparklesIcon className="w-6 h-6" />}
                    <span>{isLoadingStory ? t('creator_btn_generating_story') : t('creator_btn_generate_story')}</span>
                </button>
                {error && <p className="text-red-500 text-center">{error}</p>}
            </div>

            {story && (
                <div className="bg-white p-8 rounded-2xl shadow-lg space-y-6 animate-fade-in">
                    <h2 className="text-3xl font-display text-center font-bold text-teal-600">{story.title}</h2>
                    
                    <div className="space-y-8">
                        {story.scenes.map((scene, index) => (
                            <div key={index} className="p-4 border-t border-stone-200">
                                <p className="text-stone-700 leading-relaxed mb-4">{scene.text}</p>
                                <div className="aspect-video bg-stone-100 rounded-lg flex items-center justify-center overflow-hidden">
                                    {imageStates[index]?.url ? (
                                        <img src={imageStates[index].url!} alt={`Scene ${index + 1}`} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="text-center p-4">
                                            <button 
                                                onClick={() => handleGenerateImage(index, scene.imagePrompt)}
                                                disabled={imageStates[index]?.loading}
                                                className="bg-teal-500 text-white font-semibold py-2 px-4 rounded-full hover:bg-teal-600 transition disabled:bg-teal-300 flex items-center gap-2"
                                            >
                                                {imageStates[index]?.loading ? <LoadingSpinner /> : <SparklesIcon className="w-5 h-5"/>}
                                                {imageStates[index]?.loading ? t('creator_btn_generating_image') : t('creator_btn_generate_image')}
                                            </button>
                                            {imageStates[index]?.error && <p className="text-red-500 text-sm mt-2">{imageStates[index].error}</p>}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <div className="mt-8 p-6 bg-amber-100/50 border-l-4 border-amber-400 rounded-r-lg">
                        <h3 className="font-display text-2xl font-bold text-amber-600">{t('lesson_of_the_day')}</h3>
                        <p className="text-lg text-stone-600 mt-2">{story.moral}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default StoryCreatorPage;