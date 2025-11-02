import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MessageSquare, Star, BookCopy } from 'lucide-react';
import { motion } from 'framer-motion';

import Card from '../ui/Card';
import { dialogScenarios } from '../../data/dialogs';
import { vocabSets } from '../../data/vocabulary';
import { chapters } from '../../data/lessons';
import type { DialogScenario, VocabSet, Lesson } from '../../types';

const grammarChapter = chapters.find(c => c.title.includes('Grammar'));
const grammarLessons = grammarChapter ? grammarChapter.lessons : [];

const sections = [
  { id: 'dialogs', title: 'Dialogs', data: dialogScenarios, icon: MessageSquare },
  { id: 'vocabulary', title: 'Vocabulary', data: vocabSets, icon: Star },
  { id: 'grammar', title: 'Grammar', data: grammarLessons, icon: BookCopy }
];

const getEnglishTitle = (title: string): string => {
    const match = title.match(/\((.*?)\)/);
    return match ? match[1] : title;
};

const Library: React.FC = () => {
  const scrollRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [scrollState, setScrollState] = useState<Record<string, { atStart: boolean, atEnd: boolean }>>({});
  const [currentItemIndices, setCurrentItemIndices] = useState<Record<string, number>>({});
  const scrollTimeoutRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    const initialIndices: Record<string, number> = {};
    const initialScrollState: Record<string, { atStart: boolean; atEnd: boolean }> = {};
    sections.forEach(section => {
      initialIndices[section.id] = 0;
      initialScrollState[section.id] = { atStart: true, atEnd: (section.data?.length ?? 0) <= 1 };
    });
    setCurrentItemIndices(initialIndices);
    setScrollState(initialScrollState);
  }, []);

  const handleScroll = (sectionId: string) => {
    const el = scrollRefs.current[sectionId];
    if (!el) return;

    if (scrollTimeoutRef.current[sectionId]) {
      clearTimeout(scrollTimeoutRef.current[sectionId]);
    }

    scrollTimeoutRef.current[sectionId] = setTimeout(() => {
      const cardWidth = 288; // w-72 = 18rem = 288px
      const gap = 16; // space-x-4 = 1rem = 16px
      const itemWidth = cardWidth + gap;

      if (itemWidth > 0) {
        const newIndex = Math.round(el.scrollLeft / itemWidth);
        setCurrentItemIndices(prev => ({ ...prev, [sectionId]: newIndex }));
      }

      const atStart = el.scrollLeft < 10;
      const atEnd = el.scrollWidth - el.scrollLeft - el.clientWidth < 10;
      
      setScrollState(prev => {
          if (prev[sectionId]?.atStart === atStart && prev[sectionId]?.atEnd === atEnd) {
              return prev;
          }
          return { ...prev, [sectionId]: { atStart, atEnd } };
      });
    }, 150);
  };

  const scrollCarousel = (sectionId: string, direction: 'left' | 'right') => {
    const el = scrollRefs.current[sectionId];
    if (el) {
      const cardWidth = 288;
      const gap = 16;
      const scrollAmount = cardWidth + gap;
      el.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };
  
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <motion.div 
      className="space-y-8 pb-16"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <header>
        <h1 className="text-4xl font-bold text-text-primary">Library</h1>
        <p className="text-lg text-text-secondary mt-2">Browse resources to support your learning.</p>
      </header>
      
      {sections.map(section => {
          if (section.data.length === 0) return null;
          return (
             <motion.section key={section.id} variants={itemVariants}>
                <div className="flex justify-between items-center mb-3">
                    <h2 className="text-2xl font-bold text-text-primary truncate pr-2">{section.title}</h2>
                    <div className="flex items-center gap-1 flex-shrink-0">
                        <button 
                            onClick={() => scrollCarousel(section.id, 'left')} 
                            disabled={scrollState[section.id]?.atStart}
                            className="btn btn-ghost btn-square btn-sm disabled:opacity-20 disabled:cursor-not-allowed"
                            aria-label={`Scroll ${section.title} left`}
                        >
                            <ChevronLeft size={20} />
                        </button>
                        <span className="text-sm font-semibold text-text-secondary w-12 text-center">{`${(currentItemIndices[section.id] ?? 0) + 1}/${section.data.length}`}</span>
                        <button 
                            onClick={() => scrollCarousel(section.id, 'right')} 
                            disabled={scrollState[section.id]?.atEnd}
                            className="btn btn-ghost btn-square btn-sm disabled:opacity-20 disabled:cursor-not-allowed"
                            aria-label={`Scroll ${section.title} right`}
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                </div>
                <div
                    // FIX: Changed ref callback to not return a value.
                    ref={el => { scrollRefs.current[section.id] = el; }}
                    onScroll={() => handleScroll(section.id)}
                    className="no-scrollbar flex overflow-x-auto space-x-4 py-2 snap-x snap-mandatory scroll-smooth -mx-4 px-4"
                >
                    {section.data.map((item: any) => (
                        <div key={item.id} className="w-72 flex-shrink-0 snap-start">
                           {section.id === 'dialogs' && (
                               <Link to={`/dialogs/${item.id}`}>
                                    <Card className="p-6 h-48 flex flex-col items-center justify-center text-center cursor-pointer hover:ring-2 hover:ring-brand-primary transition-all">
                                        <div className="text-5xl mb-3">{item.emoji}</div>
                                        <h3 className="text-xl font-bold">{item.title}</h3>
                                    </Card>
                               </Link>
                           )}
                           {section.id === 'vocabulary' && (
                                <Link to={`/vocabulary/${item.id}`}>
                                    <Card className="p-6 h-48 flex flex-col items-center justify-center text-center cursor-pointer hover:ring-2 hover:ring-brand-primary transition-all">
                                        <div className="text-5xl mb-3">{item.emoji}</div>
                                        <h3 className="text-xl font-bold">{item.name}</h3>
                                        <p className="text-text-secondary">{item.cards.length} words</p>
                                    </Card>
                                </Link>
                           )}
                           {section.id === 'grammar' && (
                               <Link to={`/lessons/${item.id}`}>
                                     <Card className="p-0 overflow-hidden">
                                        <img src={`https://picsum.photos/seed/${item.id}/400/200`} alt={getEnglishTitle(item.title)} className="w-full h-28 object-cover" />
                                        <div className="p-3">
                                            <h3 className="font-bold text-text-primary text-base leading-tight line-clamp-2">{getEnglishTitle(item.title)}</h3>
                                        </div>
                                    </Card>
                               </Link>
                           )}
                        </div>
                    ))}
                     <div className="w-1 flex-shrink-0"></div>
                </div>
            </section>
          )
      })}

    </motion.div>
  );
};

export default Library;
