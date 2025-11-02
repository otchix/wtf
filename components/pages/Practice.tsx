
import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import { MessageSquare, Repeat, Type, Star, ClipboardCheck } from 'lucide-react';

const practiceItems = [
    {
        name: 'Vocabulary',
        path: '/vocabulary',
        description: 'Learn new words with flashcard sets.',
        icon: Star,
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-100',
    },
    {
        name: 'Review',
        path: '/review',
        description: 'Strengthen your vocabulary.',
        icon: Repeat,
        color: 'text-emerald-500',
        bgColor: 'bg-emerald-100',
    },
    {
        name: 'Dialogs',
        path: '/dialogs',
        description: 'Practice real-world conversations.',
        icon: MessageSquare,
        color: 'text-blue-500',
        bgColor: 'bg-blue-100',
    },
    {
        name: 'Typing',
        path: '/typing',
        description: 'Improve your Cyrillic typing skills.',
        icon: Type,
        color: 'text-purple-500',
        bgColor: 'bg-purple-100',
    },
];

const Practice: React.FC = () => {
    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-4xl font-bold text-text-primary">Practice Zone</h1>
                <p className="text-lg text-text-secondary mt-2">Hone your skills with targeted exercises.</p>
            </header>
            
            <div className="grid grid-cols-1 gap-6">
                {practiceItems.map(item => (
                    <Link to={item.path} key={item.path}>
                         <Card className="p-6 flex items-center gap-6 cursor-pointer hover:ring-2 hover:ring-brand-primary transition-all">
                            <div className={`p-4 rounded-lg ${item.bgColor}`}>
                                <item.icon className={`h-8 w-8 ${item.color}`} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-text-primary">{item.name}</h3>
                                <p className="text-text-secondary">{item.description}</p>
                            </div>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Practice;