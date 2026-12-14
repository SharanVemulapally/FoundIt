import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from '../common/Logo';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-5">
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Lost Something? Let&apos;s Bring It Home. FoundIt connects students and campus
              security desks through verified ownership checks and smart attribute matching.
            </p>
            <p className="mt-4 text-xs text-slate-500 dark:text-slate-500">
              Campus Operations Desk · Student Union Room 102 · Open Daily 08:00–21:00
            </p>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-display text-xs font-semibold tracking-wider text-slate-900 dark:text-white">
              Platform
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/how-it-works" className="hover:text-blue-600 dark:hover:text-blue-400">
                  How It Works
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Explore Found Items
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Interactive Campus Map
                </Link>
              </li>
              <li>
                <Link to="/student/report-lost" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Report Lost Item
                </Link>
              </li>
              <li>
                <Link to="/student/matches" className="hover:text-blue-600 dark:hover:text-blue-400">
                  AI Smart Matching
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="font-display text-xs font-semibold tracking-wider text-slate-900 dark:text-white">
              Portals
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/login" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Student Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Create Student Account
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-blue-600 dark:hover:text-blue-400">
                  Desk Administrator Login
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-display text-xs font-semibold tracking-wider text-slate-900 dark:text-white">
              Campus Desks
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>Engineering Hall · East Lobby 104</li>
              <li>Central Library · Ground Info Desk</li>
              <li>Student Union · Welcome Concierge</li>
              <li>Athletics Complex · Front Desk</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800 pt-6 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} FoundIt Campus Operations. All rights reserved.</p>
          <p>Sample campus data active when Django API backend is offline.</p>
        </div>
      </div>
    </footer>
  );
}
