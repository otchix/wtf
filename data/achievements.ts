import { Achievement } from '../types';
import { BookText, Flame, MessageSquare, Star, Type } from 'lucide-react';

export const achievements: Achievement[] = [
  {
    id: 'alphabet-ace',
    name: 'Alphabet Ace',
    icon: BookText,
    earned: true,
  },
  {
    id: 'streak-5',
    name: '5-Day Streak',
    icon: Flame,
    earned: true,
  },
  {
    id: 'first-convo',
    name: 'First Convo',
    icon: MessageSquare,
    earned: false,
  },
  {
    id: 'vocab-whiz',
    name: 'Vocab Whiz',
    icon: Star,
    earned: true,
  },
  {
    id: 'typer',
    name: 'Cyrillic Typer',
    icon: Type,
    earned: false,
  },
    {
    id: 'streak-10',
    name: '10-Day Streak',
    icon: Flame,
    earned: false,
  },
];
