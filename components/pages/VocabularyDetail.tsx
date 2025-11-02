import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { vocabSets } from '../../data/vocabulary';
import Card from '../ui/Card';
import { ArrowLeft, Volume2 } from 'lucide-react';
import { getAndPlaySpeech } from '../../services/ttsService';

const VocabularyDetail: React.FC = () => {
    const { setId } = useParams<{ setId: string }>();
    const set = vocabSets.find(s => s.id === setId);
    const [speakingWord, setSpeakingWord] = useState<string | null>(null);
    
    if (!set) {
        return (
            <div className="text-center">
                <h1 className="text-2xl font-bold">Set not found</h1>
                <Link to="/vocabulary" className="mt-4 btn btn-primary">Back to Vocabulary</Link>
            </div>
        );
    }

    const handleSpeak = async (word: string) => {
        if (speakingWord) return;
        setSpeakingWord(word);
        await getAndPlaySpeech(word);
        setSpeakingWord(null);
    };

    return (
        <div className="space-y-6">
            <Link to="/vocabulary" className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors">
                <ArrowLeft size={16} />
                Back to Vocabulary Sets
            </Link>

            <header className="text-center">
                <h1 className="text-4xl font-bold text-text-primary">{set.name}</h1>
                <p className="text-lg text-text-secondary mt-2">{`Learn these ${set.cards.length} words`}</p>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {set.cards.map((card) => (
                    <Card key={card.russian} className="relative flex flex-col items-center justify-center p-6 text-center">
                        <h2 className="text-2xl font-bold text-text-primary mb-1">{card.russian}</h2>
                        <p className="text-md text-text-secondary">{card.english}</p>
                        <button 
                            onClick={() => handleSpeak(card.russian)} 
                            className="absolute top-2 right-2 btn btn-ghost btn-circle btn-sm"
                            disabled={speakingWord === card.russian}
                        >
                            {speakingWord === card.russian ? <span className="loading loading-spinner"></span> : <Volume2 size={18} />}
                        </button>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default VocabularyDetail;