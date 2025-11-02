import React from 'react';
import { useLocation } from 'react-router-dom';
import { Flame, Heart } from 'lucide-react';
import { user } from '../../data/user';
import { NAV_ITEMS, MOBILE_NAV_ITEMS } from '../../constants';

const MobileHeader: React.FC = () => {
    const location = useLocation();

    const getPageTitle = () => {
        const { pathname } = location;

        // Handle specific/dynamic routes first
        if (pathname.includes('/practice/')) return 'Practice Session';
        if (pathname.startsWith('/lessons/')) return 'Lesson';
        if (pathname.startsWith('/vocabulary/')) return 'Vocabulary Set';
        if (pathname.startsWith('/dialogs/')) return 'Dialog';
        if (pathname.startsWith('/review/session')) return 'Review Session';
        
        // Then check main navigation items
        // Combine all nav items to find the title, give priority to mobile specific ones
        const allNavItems = [...MOBILE_NAV_ITEMS, ...NAV_ITEMS];
        const currentNavItem = allNavItems.find(item => pathname === item.path);

        if (currentNavItem) {
            return currentNavItem.name;
        }

        // Fallback title
        return 'Cyrillic Coach';
    };

    return (
        <header className="h-16 bg-base-200 border-b border-base-300 flex items-center justify-between px-4 z-50 flex-shrink-0">
            <h1 className="text-lg font-bold text-text-primary">{getPageTitle()}</h1>
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 font-semibold text-orange-500">
                    <Flame size={20} />
                    <span>{user.dailyStreak}</span>
                </div>
                <div className="flex items-center gap-1 font-semibold text-red-500">
                    <Heart size={20} />
                    <span>{user.hearts}</span>
                </div>
            </div>
        </header>
    );
};

export default MobileHeader;