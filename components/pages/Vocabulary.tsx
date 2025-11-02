import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import { vocabSets } from '../../data/vocabulary';


const Vocabulary: React.FC = () => {
    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-4xl font-bold text-text-primary">Vocabulary</h1>
                <p className="text-lg text-text-secondary mt-2">Learn new words with themed flashcard sets.</p>
            </header>

            <h2 className="text-2xl font-semibold text-text-primary">Your Sets</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {vocabSets.map(set => (
                    <Link to={`/vocabulary/${set.id}`} key={set.id}>
                        <Card className="p-6 h-full flex flex-col items-center justify-center text-center cursor-pointer hover:ring-2 hover:ring-brand-primary transition-all">
                            <div className="text-5xl mb-3">{set.emoji}</div>
                            <h3 className="text-xl font-bold">{set.name}</h3>
                            <p className="text-text-secondary">{set.cards.length} words</p>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Vocabulary;