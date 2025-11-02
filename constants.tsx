import React from 'react';
import { BookOpen, Bot, Home, MessageSquare, Repeat, Star, Type, User, Library as LibraryIcon, Zap, ClipboardCheck } from 'lucide-react';

interface NavItem {
    name: string;
    path: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

export const NAV_ITEMS: NavItem[] = [
  { name: 'Dashboard', path: '/dashboard', icon: Home },
  { name: 'Lessons', path: '/lessons', icon: BookOpen },
  { name: 'Dialogs', path: '/dialogs', icon: MessageSquare },
  { name: 'AI Chat', path: '/ai-chat', icon: Bot },
  { name: 'Vocabulary', path: '/vocabulary', icon: Star },
  { name: 'Review', path: '/review', icon: Repeat },
  { name: 'Typing', path: '/typing', icon: Type },
  { name: 'Tests', path: '/practice/test-types', icon: ClipboardCheck },
];

export const MOBILE_NAV_ITEMS: NavItem[] = [
    { name: 'Learn', path: '/lessons', icon: BookOpen },
    { name: 'Practice', path: '/practice', icon: Zap },
    { name: 'Tests', path: '/practice/test-types', icon: ClipboardCheck },
    { name: 'AI Chat', path: '/ai-chat', icon: Bot },
    { name: 'Profile', path: '/profile', icon: User },
];