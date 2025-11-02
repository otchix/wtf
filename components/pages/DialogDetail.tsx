import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { dialogScenarios } from '../../data/dialogs';
import { ArrowLeft, User, Coffee, Volume2, HelpCircle, UserPlus, Send } from 'lucide-react';
import { getAndPlaySpeech } from '../../services/ttsService';
import type { UserOption } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';

const speakerIcons: { [key: string]: React.ReactElement } = {
  user: <User className="text-white" />,
  barista: <Coffee className="text-white" />,
  stranger: <HelpCircle className="text-white" />,
  friend: <UserPlus className="text-white" />,
};

interface ChatMessage {
    speaker: 'user' | 'ai';
    speakerKey: string;
    ru: string;
    en: string;
}

const DialogDetail: React.FC = () => {
    const { dialogId } = useParams<{ dialogId: string }>();
    const scenario = dialogScenarios.find(s => s.id === dialogId);

    const [turnIndex, setTurnIndex] = useState(0);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isAiTyping, setIsAiTyping] = useState(false);
    const [selectedOption, setSelectedOption] = useState<UserOption | null>(null);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scenario) {
            // Start the conversation with the first AI message
            const firstAiTurn = scenario.turns[0].ai;
            const initialMessage: ChatMessage = {
                speaker: 'ai',
                speakerKey: firstAiTurn.speaker,
                ru: firstAiTurn.ru,
                en: firstAiTurn.en
            };
            setMessages([initialMessage]);
            // Auto-play TTS for the initial message
            getAndPlaySpeech(initialMessage.ru);
            setSelectedOption(null);
        }
    }, [scenario]);
    
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isAiTyping]);

    if (!scenario) {
        return (
            <div className="text-center">
                <h1 className="text-2xl font-bold">Dialog not found</h1>
                <Link to="/dialogs" className="mt-4 btn btn-primary">Back to Dialogs</Link>
            </div>
        );
    }
    
    const handleOptionSelect = (option: UserOption) => {
        setSelectedOption(option);
        getAndPlaySpeech(option.ru);
    };

    const handleSubmit = () => {
        if (!selectedOption) return;

        // 1. Add user's message to chat
        const userMessage: ChatMessage = {
            speaker: 'user',
            speakerKey: 'user',
            ru: selectedOption.ru,
            en: selectedOption.en,
        };
        setMessages(prev => [...prev, userMessage]);
        setSelectedOption(null);
        setIsAiTyping(true);
        
        // 2. Move to next turn and show AI response after a delay
        const nextTurnIndex = turnIndex + 1;
        if (nextTurnIndex < scenario.turns.length) {
            setTimeout(() => {
                const nextAiTurn = scenario.turns[nextTurnIndex].ai;
                const aiMessage: ChatMessage = {
                    speaker: 'ai',
                    speakerKey: nextAiTurn.speaker,
                    ru: nextAiTurn.ru,
                    en: nextAiTurn.en
                };
                setMessages(prev => [...prev, aiMessage]);
                getAndPlaySpeech(aiMessage.ru); // Auto-play AI response
                setTurnIndex(nextTurnIndex);
                setIsAiTyping(false);
            }, 1500 + Math.random() * 500); // Natural delay
        } else {
            // End of conversation with a proper conclusion
            setTimeout(() => {
                 const endMessage: ChatMessage = {
                    speaker: 'ai',
                    speakerKey: scenario.turns[turnIndex]?.ai.speaker || 'barista',
                    ru: scenario.conclusion.ru,
                    en: scenario.conclusion.en,
                };
                 setMessages(prev => [...prev, endMessage]);
                 getAndPlaySpeech(endMessage.ru); // Auto-play final message
                 setIsAiTyping(false);
            }, 1000)
        }
    };
    
    const handleSpeak = async (text: string) => {
        if (isSpeaking) return;
        setIsSpeaking(true);
        await getAndPlaySpeech(text);
        setIsSpeaking(false);
    };

    const currentOptions = scenario.turns[turnIndex]?.userOptions ?? [];
    const isConversationOver = turnIndex >= scenario.turns.length || isAiTyping;

    return (
        <div className="flex flex-col h-full bg-base-100 rounded-2xl shadow-2xl overflow-hidden border-4 border-base-300">
            <header className="flex items-center p-3 border-b border-base-300 bg-base-200 z-10">
                <Link to="/dialogs" className="btn btn-ghost btn-circle">
                    <ArrowLeft />
                </Link>
                <div className="flex flex-col ml-2">
                    <h1 className="text-lg font-bold text-text-primary">{scenario.partnerName}</h1>
                    <p className="text-xs text-brand-secondary font-semibold">Online</p>
                </div>
            </header>
            
            <main className="flex-1 overflow-y-auto p-4 space-y-4">
                <AnimatePresence>
                    {messages.map((msg, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className={`chat ${msg.speaker === 'user' ? 'chat-end' : 'chat-start'}`}
                        >
                            <div className="chat-image avatar">
                                <div className={`w-10 rounded-full flex items-center justify-center ${msg.speaker === 'user' ? 'bg-brand-primary' : 'bg-brand-secondary'}`}>
                                    {speakerIcons[msg.speakerKey]}
                                </div>
                            </div>
                            <div className={`chat-bubble relative pr-10 ${msg.speaker === 'user' ? 'bg-brand-primary text-white' : 'bg-base-200 text-text-primary'}`}>
                                <p className="font-semibold">{msg.ru}</p>
                                <p className="text-sm opacity-80 mt-1">{msg.en}</p>
                                <button
                                    onClick={() => handleSpeak(msg.ru)}
                                    className="absolute top-1 right-1 btn btn-ghost btn-circle btn-xs"
                                >
                                    <Volume2 size={14} />
                                </button>
                            </div>
                        </motion.div>
                    ))}
                    {isAiTyping && (
                         <motion.div
                            initial={{ opacity: 0, y: 20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="chat chat-start"
                        >
                             <div className="chat-image avatar">
                                <div className="w-10 rounded-full flex items-center justify-center bg-brand-secondary">
                                    {speakerIcons[scenario.turns[turnIndex]?.ai.speaker || 'barista']}
                                </div>
                            </div>
                            <div className="chat-bubble bg-base-200">
                                <span className="loading loading-dots loading-md text-text-primary"></span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <div ref={messagesEndRef} />
            </main>
            
            <footer className="p-4 border-t border-base-300 bg-base-200">
                <AnimatePresence>
                {!isConversationOver && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-2"
                    >
                        {currentOptions.map((opt) => (
                            <div key={opt.ru} className="flex items-center gap-2">
                                <button 
                                    onClick={() => handleOptionSelect(opt)}
                                    className={`btn flex-1 justify-start text-left h-auto py-2
                                        ${selectedOption?.ru === opt.ru ? 'btn-primary' : 'btn-outline border-base-300 bg-base-100'}`}
                                >
                                    <div>
                                      <p>{opt.ru}</p>
                                      <p className="text-xs font-normal opacity-70 normal-case">{opt.en}</p>
                                    </div>
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    className="btn btn-primary btn-square"
                                    disabled={selectedOption?.ru !== opt.ru}
                                >
                                    <Send />
                                </button>
                            </div>
                        ))}
                    </motion.div>
                )}
                </AnimatePresence>
            </footer>
        </div>
    );
};

export default DialogDetail;