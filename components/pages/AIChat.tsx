import React, { useState, useRef, useEffect } from 'react';
import { Bot, User, Send, Zap } from 'lucide-react';
import { getAIResponse } from '../../services/geminiService';
import type { Message } from '../../types';
import { motion } from 'framer-motion';

type Scenario = 'general' | 'cafe';

const AIChat: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [scenario, setScenario] = useState<Scenario>('general');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    useEffect(() => {
        // Start with a greeting based on scenario
        const initialGreeting: Message = {
            role: 'model',
            parts: [{ text: scenario === 'cafe' 
                ? 'Здравствуйте! Добро пожаловать в наше кафе. Что будете заказывать? (Hello! Welcome to our cafe. What will you be ordering?)'
                : 'Привет! Я ваш репетитор по русскому языку. Чем могу помочь? (Hi! I am your Russian language tutor. How can I help?)'
            }]
        };
        setMessages([initialGreeting]);
        setSuggestions([]);
    }, [scenario]);

    const handleSend = async (messageText: string) => {
        if (!messageText.trim() || isLoading) return;

        const newUserMessage: Message = { role: 'user', parts: [{ text: messageText }] };
        const newMessages = [...messages, newUserMessage];
        setMessages(newMessages);
        setInput('');
        setIsLoading(true);
        setSuggestions([]);

        const aiResult = await getAIResponse(newMessages, messageText, scenario);

        const newModelMessage: Message = { role: 'model', parts: [{ text: aiResult.response }] };
        setMessages(prev => [...prev, newModelMessage]);
        setSuggestions(aiResult.suggestions);
        setIsLoading(false);
    };
    
    const handleSuggestionClick = (suggestion: string) => {
        // The suggestions often contain both languages, let's extract the Russian part to send.
        const russianPart = suggestion.split('(')[0].trim();
        handleSend(russianPart);
    }

    return (
        <div className="flex flex-col h-full bg-base-200 rounded-xl shadow-lg">
            <header className="p-4 border-b border-base-300 flex justify-between items-center">
                <div>
                     <h1 className="text-xl font-bold text-text-primary">AI Chat</h1>
                     <p className="text-sm text-text-secondary">{scenario === 'cafe' ? 'Cafe Role-play' : 'General Tutor'}</p>
                </div>
                 <div className="tabs tabs-boxed">
                    <a className={`tab ${scenario === 'general' ? 'tab-active' : ''}`} onClick={() => setScenario('general')}>General</a> 
                    <a className={`tab ${scenario === 'cafe' ? 'tab-active' : ''}`} onClick={() => setScenario('cafe')}>Cafe</a>
                </div>
            </header>

            <main className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3 }}
                        className={`chat ${msg.role === 'user' ? 'chat-end' : 'chat-start'}`}
                    >
                         <div className="chat-image avatar">
                            <div className={`w-10 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'bg-brand-primary' : 'bg-brand-secondary'}`}>
                                {msg.role === 'user' ? <User className="text-white" /> : <Bot className="text-white" />}
                            </div>
                        </div>
                        <div className={`chat-bubble whitespace-pre-line ${msg.role === 'user' ? 'bg-brand-primary text-white' : 'bg-base-300 text-text-primary'}`}>
                           {msg.parts[0].text}
                        </div>
                    </motion.div>
                ))}
                {isLoading && (
                     <div className="chat chat-start">
                        <div className="chat-image avatar">
                            <div className="w-10 rounded-full bg-brand-secondary flex items-center justify-center">
                                <Bot className="text-white" />
                            </div>
                        </div>
                        <div className="chat-bubble bg-base-300">
                           <span className="loading loading-dots loading-md"></span>
                        </div>
                    </div>
                )}
                 <div ref={messagesEndRef} />
            </main>

            <footer className="p-4 border-t border-base-300">
                 {suggestions.length > 0 && !isLoading && (
                    <div className="flex flex-wrap gap-2 mb-3">
                        {suggestions.map((s, i) => (
                            <button key={i} onClick={() => handleSuggestionClick(s)} className="btn btn-sm btn-outline">
                                <Zap size={14} className="mr-1" /> {s}
                            </button>
                        ))}
                    </div>
                )}
                <form onSubmit={(e) => { e.preventDefault(); handleSend(input); }} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Ask me anything in Russian or English..."
                        className="input input-bordered w-full"
                        disabled={isLoading}
                    />
                    <button type="submit" className="btn btn-primary btn-square" disabled={isLoading || !input.trim()}>
                        <Send />
                    </button>
                </form>
            </footer>
        </div>
    );
};

export default AIChat;