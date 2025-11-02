
import React from 'react';
// FIX: Using NavLink from react-router-dom, which is now v6.
import { NavLink } from 'react-router-dom';
import { MOBILE_NAV_ITEMS } from '../../constants';

const BottomNav: React.FC = () => {
  return (
    <nav className="h-16 bg-base-200 border-t border-base-300 flex justify-around items-center z-50 flex-shrink-0">
      {MOBILE_NAV_ITEMS.map((item) => (
        // FIX: Updated NavLink to use a function in `className` for v6 compatibility instead of `activeClassName`.
        <NavLink
          key={item.path}
          to={item.path}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center w-full h-full transition-colors duration-200 ease-in-out text-text-secondary hover:text-text-primary ${
              isActive ? 'text-brand-primary' : ''
            }`
          }
        >
          <item.icon className="h-6 w-6 mb-1" />
          <span className="text-xs font-medium">{item.name}</span>
        </NavLink>
      ))}
    </nav>
  );
};

export default BottomNav;