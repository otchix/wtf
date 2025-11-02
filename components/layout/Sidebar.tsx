
import React from 'react';
// FIX: Using NavLink from react-router-dom, which is now v6.
import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../../constants';

const Sidebar: React.FC = () => {
  return (
    <aside className="w-64 flex-shrink-0 bg-base-200 border-r border-base-300 p-6 flex flex-col">
      <div className="text-2xl font-bold text-brand-primary mb-10">
        Cyrillic Coach
      </div>
      <nav className="flex flex-col space-y-2">
        {NAV_ITEMS.map((item) => (
          // FIX: Updated NavLink to use a function in `className` for v6 compatibility instead of `activeClassName`.
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors duration-200 ease-in-out text-text-secondary hover:bg-base-300 hover:text-text-primary ${
                isActive ? 'bg-brand-primary text-white shadow-md' : ''
              }`
            }
          >
            <item.icon className="h-5 w-5" />
            <span className="font-medium">{item.name}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;