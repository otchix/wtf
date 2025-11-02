import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { vocabSets } from '../../data/vocabulary';
import Card from '../ui/Card';
import { ArrowLeft, ArrowRight, RefreshCw, Volume2 } from 'lucide-react';
import { getAndPlaySpeech } from '../../services/ttsService';

const allWords = vocabSets.flatMap(set => set.cards);
const wordsToReview = allWords.sort(() => 0.5 - Math.random()).slice(0, 25);

const ReviewSession: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);

    useEffect(() => {
        setIsFlipped(false);
    }, [currentIndex]);
    
    const card = wordsToReview[currentIndex];

    const nextCard = () => {
        setCurrentIndex((prev) => (prev + 1) % wordsToReview.length);
    };

    const prevCard = () => {
        setCurrentIndex((prev) => (prev - 1 + wordsToReview.length) % wordsToReview.length);
    };

    const handleSpeak = async () => {
        if (isSpeaking) return;
        setIsSpeaking(true);
        await getAndPlaySpeech(card.russian);
        setIsSpeaking(false);
    };

    return (
        <div className="space-y-6">
            <Link to="/review" className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors">
                <ArrowLeft size={16} />
                Back to Review
            </Link>

            <header className="text-center">
                <h1 className="text-4xl font-bold text-text-primary">Review Session</h1>
                <p className="text-lg text-text-secondary mt-2">{`Card ${currentIndex + 1} of ${wordsToReview.length}`}</p>
            </header>
            
            <div className="flex justify-center">
                <div className="w-full max-w-md h-64 [perspective:1000px]">
                    <div
                        className={`relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d] ${isFlipped ? '[transform:rotateY(180deg)]' : ''}`}
                        onClick={() => setIsFlipped(!isFlipped)}
                    >
                        {/* Front of card */}
                        <Card className="p-6 absolute w-full h-full flex flex-col items-center justify-center [backface-visibility:hidden] cursor-pointer">
                             <button 
                                onClick={(e) => { e.stopPropagation(); handleSpeak(); }} 
                                className="absolute top-4 right-4 btn btn-ghost btn-circle"
                                disabled={isSpeaking}
                             >
                                {isSpeaking ? <span className="loading loading-spinner"></span> : <Volume2 />}
                            </button>
                            <h2 className="text-4xl font-bold">{card.russian}</h2>
                        </Card>
                        {/* Back of card */}
                        <Card className="p-6 absolute w-full h-full flex items-center justify-center [transform:rotateY(180deg)] [backface-visibility:hidden] cursor-pointer">
                             <h2 className="text-3xl font-semibold text-text-secondary">{card.english}</h2>
                        </Card>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-center gap-4">
                <button onClick={prevCard} className="btn btn-outline btn-lg">
                    <ArrowLeft />
                </button>
                <button onClick={() => setIsFlipped(!isFlipped)} className="btn btn-outline btn-lg">
                    <RefreshCw /> Flip
                </button>
                <button onClick={nextCard} className="btn btn-outline btn-lg">
                    <ArrowRight />
                </button>
            </div>
            
            <div className="w-full bg-base-300 rounded-full h-2.5 mt-4">
                <div className="bg-brand-secondary h-2.5 rounded-full" style={{ width: `${((currentIndex + 1) / wordsToReview.length) * 100}%` }}></div>
            </div>
        </div>
    );
};

export default ReviewSession;