import React from 'react';
import Card from '../ui/Card';
import { vocabSets } from '../../data/vocabulary';
import { Link } from 'react-router-dom';

// In a real app, this would be a sophisticated SRS algorithm.
// For now, we'll simulate by grabbing some random words.
const allWords = vocabSets.flatMap(set => set.cards);
const wordsToReview = allWords.sort(() => 0.5 - Math.random()).slice(0, 25);
const weakestWords = wordsToReview.slice(0, 4).map(c => c.russian);

const Review: React.FC = () => {
    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-4xl font-bold text-text-primary">Review</h1>
                <p className="text-lg text-text-secondary mt-2">Strengthen your knowledge and commit words to long-term memory.</p>
            </header>
            
            <Card className="text-center p-6">
                <h2 className="text-2xl font-bold text-text-primary">You have {wordsToReview.length} words to review!</h2>
                <p className="text-text-secondary mt-2">Spaced repetition helps you remember better.</p>
                <Link to="/review/session" className="mt-6 btn btn-secondary btn-lg text-lg shadow-lg hover:bg-emerald-400 transition-transform transform hover:scale-105">
                    Start Review Session
                </Link>
            </Card>

            <section>
                <h2 className="text-2xl font-semibold text-text-primary mb-4">Weakest Words</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {weakestWords.map(word => (
                         <Card key={word} className="text-center p-6">
                            <p className="text-lg font-medium">{word}</p>
                         </Card>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Review;