import React from 'react';
import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import { dialogScenarios } from '../../data/dialogs';

const Dialogs: React.FC = () => {
    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-4xl font-bold text-text-primary">Dialogs</h1>
                <p className="text-lg text-text-secondary mt-2">Practice real-world conversations with scripted scenarios.</p>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {dialogScenarios.map(scenario => (
                    <Link to={`/dialogs/${scenario.id}`} key={scenario.id}>
                         <Card className="p-6 h-full flex flex-col items-center justify-center text-center cursor-pointer hover:ring-2 hover:ring-brand-primary transition-all">
                            <div className="text-5xl mb-3">{scenario.emoji}</div>
                            <h3 className="text-xl font-bold">{scenario.title}</h3>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default Dialogs;