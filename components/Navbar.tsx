'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useJobStore } from '@/store/jobStore'
import ThemeToggle from './ThemeToggle'

const FlameIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
    <path fillRule="evenodd" d="M12.963 2.286a.75.75 0 00-1.071-.136 9.742 9.742 0 00-3.539 6.177A7.547 7.547 0 016.648 6.61a.75.75 0 00-1.152-.082A9 9 0 1015.68 4.534a7.46 7.46 0 01-2.717-2.248zM15.75 14.25a3.75 3.75 0 11-7.313-1.172c.628.465 1.35.81 2.133 1a5.99 5.99 0 011.925-3.546 3.75 3.75 0 013.255 3.718z" clipRule="evenodd" />
  </svg>
)

const GridIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
    <path fillRule="evenodd" d="M3 6a3 3 0 013-3h2.25a3 3 0 013 3v2.25a3 3 0 01-3 3H6a3 3 0 01-3-3V6zm9.75 0a3 3 0 013-3H18a3 3 0 013 3v2.25a3 3 0 01-3 3h-2.25a3 3 0 01-3-3V6zM3 15.75a3 3 0 013-3h2.25a3 3 0 013 3V18a3 3 0 01-3 3H6a3 3 0 01-3-3v-2.25zm9.75 0a3 3 0 013-3H18a3 3 0 013 3V18a3 3 0 01-3 3h-2.25a3 3 0 01-3-3v-2.25z" clipRule="evenodd" />
  </svg>
)

const HeartIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
    <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
  </svg>
)

const XCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
    <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clipRule="evenodd" />
  </svg>
)

const navLinks = [
  { href: '/swipe', label: 'Swipe', Icon: FlameIcon },
  { href: '/explore', label: 'Explore', Icon: GridIcon },
  { href: '/accepted', label: 'Saved', Icon: HeartIcon },
  { href: '/rejected', label: 'Passed', Icon: XCircleIcon },
]

export default function Navbar() {
  const pathname = usePathname()
  const accepted = useJobStore((s) => s.accepted)

  return (
    <>
      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
        <div className="bg-white/80 dark:bg-dark-900/80 backdrop-blur-xl border-t border-slate-200 dark:border-slate-800 px-2 pb-safe">
          <div className="flex items-center justify-around h-16">
            {navLinks.map(({ href, label, Icon }) => {
              const isActive = pathname === href || (href === '/swipe' && pathname === '/')
              const isAccepted = href === '/accepted'
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex flex-col items-center gap-0.5 px-4 py-2 rounded-xl transition-all duration-200 relative ${
                    isActive
                      ? 'text-sky-500 dark:text-sky-400'
                      : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
                  }`}
                >
                  {isActive && (
                    <span className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-sky-500 dark:bg-sky-400 rounded-full" />
                  )}
                  <div className="relative">
                    <Icon />
                    {isAccepted && accepted.length > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 bg-sky-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-0.5 leading-none">
                        {accepted.length > 99 ? '99+' : accepted.length}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] font-medium leading-none">{label}</span>
                </Link>
              )
            })}
            <div className="flex flex-col items-center gap-0.5 px-2">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </nav>

      {/* Desktop top nav */}
      <nav className="hidden md:flex fixed top-0 left-0 right-0 z-50">
        <div className="w-full bg-white/80 dark:bg-dark-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-slate-800 px-6">
          <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center text-white">
                <FlameIcon />
              </div>
              <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight">OpenClaw</span>
              <span className="text-slate-400 dark:text-slate-500 text-sm ml-1">Jobs</span>
            </div>
            <div className="flex items-center gap-1">
              {navLinks.map(({ href, label, Icon }) => {
                const isActive = pathname === href || (href === '/swipe' && pathname === '/')
                const isAccepted = href === '/accepted'
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 relative ${
                      isActive
                        ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="relative">
                      <span className="w-4 h-4 block">
                        <Icon />
                      </span>
                      {isAccepted && accepted.length > 0 && (
                        <span className="absolute -top-2 -right-2 bg-sky-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-0.5">
                          {accepted.length > 99 ? '99+' : accepted.length}
                        </span>
                      )}
                    </div>
                    {label}
                  </Link>
                )
              })}
              <div className="ml-2 pl-2 border-l border-slate-200 dark:border-slate-700">
                <ThemeToggle />
              </div>
            </div>
          </div>
        </div>
      </nav>
    </>
  )
}
