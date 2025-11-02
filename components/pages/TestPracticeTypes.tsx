
import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import { ArrowLeft, CheckSquare, PencilLine, Languages, Image, ListCollapse, Brackets, Ear, Shuffle, MessagesSquare, GalleryVertical } from 'lucide-react';

const practiceTypes = [
    { id: 1, name: 'Translate (Word Bank)', type: 'translate-word-bank', icon: Brackets },
    { id: 2, name: 'Listen & Transcribe', type: 'listen-transcribe-word-bank', icon: Ear },
    { id: 3, name: 'Matching', type: 'matching', icon: ListCollapse },
    { id: 4, name: 'Match Image', type: 'match-image-translation', icon: Image },
    { id: 5, name: 'Multiple Choice', type: 'multiple-choice', icon: CheckSquare },
    { id: 6, name: 'Fill In The Blank', type: 'fill-in-the-blank', icon: PencilLine },
    { id: 7, name: 'Translation', type: 'translation', icon: Languages },
    { id: 8, name: 'Sentence Scramble', type: 'sentence-scramble', icon: Shuffle },
    { id: 9, name: 'Dialogue Completion', type: 'dialogue-completion', icon: MessagesSquare },
    { id: 10, name: 'Longer Dialogue', type: 'multi-turn-dialogue', icon: MessagesSquare },
];

const TestPracticeTypes: React.FC = () => {
    return (
        <div className="space-y-6">
            <Link to="/practice" className="flex items-center gap-2 text-text-secondary hover:text-text-primary transition-colors">
                <ArrowLeft size={16} />
                Back to Practice Zone
            </Link>
            <header>
                <h1 className="text-4xl font-bold text-text-primary">Test Practice Types</h1>
                <p className="text-lg text-text-secondary mt-2">Select a question format to test it with random examples.</p>
            </header>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {practiceTypes.map(pt => (
                    <Link to={`/practice/test-types/${pt.id}-${pt.type}`} key={pt.type}>
                        <Card className="p-6 flex items-center gap-6 cursor-pointer hover:ring-2 hover:ring-brand-primary transition-all">
                             <div className="p-4 rounded-lg bg-indigo-100 dark:bg-indigo-900/50">
                                <pt.icon className="h-8 w-8 text-indigo-500" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-text-primary">{`${pt.id}. ${pt.name}`}</h3>
                            </div>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default TestPracticeTypes;