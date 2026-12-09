import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu, X, ChevronDown, ChevronRight, LogIn, LogOut, User, LayoutDashboard,
  Sun, Moon, Home, Church, BookOpen, CalendarDays, HeartHandshake
} from 'lucide-react';
import rcnLogo from '../../assets/images/rcn-logo.png';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { NAV_ITEMS } from '../../constants';
import ThemeToggle from '../ui/ThemeToggle';

// Icons for selected nav links
const NAV_ICONS = {
  Home: Home,
  About: Church,
  Resources: BookOpen,
  Events: CalendarDays,
  Give: HeartHandshake,
};

// Links that should show ICON ONLY on desktop (no text label)
const ICON_ONLY_LABELS = new Set(['Home', 'About', 'Give']);

const Navbar = () => {
  const { pathname } = useLocation();
  const [menuState, setMenuState] = useState({ open: false, path: pathname });
  const [scrolled, setScrolled] = useState(false);
  const [dropdownState, setDropdownState] = useState({ label: null, path: pathname });
  const [submenuState, setSubmenuState] = useState({ label: null, path: pathname });
  const { isAuthenticated, user, logout } = useAuth();
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const isOpen = menuState.path === pathname ? menuState.open : false;
  const setIsOpen = (next) =>
    setMenuState((prev) => ({
      open: typeof next === 'function' ? next(prev.path === pathname ? prev.open : false) : next,
      path: pathname,
    }));

  const activeDropdown = dropdownState.path === pathname ? dropdownState.label : null;
  const setActiveDropdown = (next) =>
    setDropdownState((prev) => ({
      label: typeof next === 'function' ? next(prev.path === pathname ? prev.label : null) : next,
      path: pathname,
    }));

  const activeSubmenu = submenuState.path === pathname ? submenuState.label : null;
  const setActiveSubmenu = (next) =>
    setSubmenuState((prev) => ({
      label: typeof next === 'function' ? next(prev.path === pathname ? prev.label : null) : next,
      path: pathname,
    }));

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navRef = useRef(null);

  // Close open dropdown, submenu, or mobile menu on outside click or Escape
  useEffect(() => {
    if (activeDropdown === null && activeSubmenu === null && !isOpen) return;
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setDropdownState({ label: null, path: pathname });
        setSubmenuState({ label: null, path: pathname });
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setSubmenuState({ label: null, path: pathname });
        setDropdownState({ label: null, path: pathname });
        setMenuState({ open: false, path: pathname });
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [activeDropdown, activeSubmenu, isOpen, pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const toggleDropdown = (label) => {
    setSubmenuState({ label: null, path: pathname });
    setActiveDropdown((prev) => (prev === label ? null : label));
  };

  const handleMenuArrowNav = (e, selector) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const container = e.currentTarget.closest('[role="menu"]');
    if (!container) return;
    const items = Array.from(container.querySelectorAll(selector));
    if (items.length === 0) return;
    const idx = items.indexOf(e.currentTarget);
    const nextIdx =
      e.key === 'ArrowDown'
        ? (idx + 1) % items.length
        : (idx - 1 + items.length) % items.length;
    items[nextIdx]?.focus();
  };

  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-50 bg-[#FAF8F2] dark:bg-[#14213D] text-[#14213D] dark:text-white border-b border-[#D4A84F] dark:border-white/10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-20">
          {/* Logo with no box — cleanly readable in light mode on Ivory, soft glow in dark mode */}
          <Link to="/" className="flex items-center shrink-0" onClick={() => setIsOpen(false)}>
            <img
              src={rcnLogo}
              alt="RCN Logo"
              className="h-12 sm:h-14 lg:h-16 w-auto pt-0.5 object-contain logo-glow"
            />
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {NAV_ITEMS.map((item) => {
              const ItemIcon = NAV_ICONS[item.label];
              const iconOnly = ICON_ONLY_LABELS.has(item.label) && !!ItemIcon;

              return item.children ? (
                <div key={`${item.label}-${item.path}`} className="relative group">
                  <button
                    type="button"
                    onClick={() => toggleDropdown(item.label)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setActiveDropdown(item.label);
                        const menu = e.currentTarget.nextElementSibling;
                        requestAnimationFrame(() => {
                          menu?.querySelector('[data-menu-item="top"]')?.focus();
                        });
                      }
                    }}
                    aria-haspopup="menu"
                    aria-expanded={activeDropdown === item.label}
                    className="flex items-center gap-1 xl:gap-1.5 px-2 xl:px-3 py-2 min-h-[44px] whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5"
                  >
                    {ItemIcon && <ItemIcon className="w-4 h-4 shrink-0" />}
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        activeDropdown === item.label ? 'rotate-180 text-[#D4A84F]' : ''
                      }`}
                    />
                  </button>

                  {/* Dropdown */}
                  <div
                    role="menu"
                    aria-label={item.label}
                    className={`absolute top-full left-0 mt-1 w-60 bg-[#FAF8F2] dark:bg-[#14213D] rounded-xl shadow-2xl border border-[#D4A84F]/30 dark:border-white/10 py-1 transition-all duration-200 ${
                      activeDropdown === item.label
                        ? 'opacity-100 translate-y-0 pointer-events-auto'
                        : 'opacity-0 -translate-y-2 pointer-events-none'
                    }`}
                  >
                    {item.children.map((child) =>
                      child.children ? (
                        <div
                          key={child.label}
                          className="relative"
                          onMouseEnter={() => setActiveSubmenu(child.label)}
                          onMouseLeave={() => setActiveSubmenu(null)}
                        >
                          <div className="flex items-center justify-between text-sm text-[#14213D] dark:text-white/85 hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 transition-colors">
                            <Link
                              to={child.path}
                              role="menuitem"
                              data-menu-item="top"
                              aria-haspopup="menu"
                              aria-expanded={activeSubmenu === child.label}
                              onClick={() => {
                                setActiveDropdown(null);
                                setActiveSubmenu(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'ArrowRight') {
                                  e.preventDefault();
                                  setActiveSubmenu(child.label);
                                  const wrapper = e.currentTarget.closest('.relative');
                                  requestAnimationFrame(() => {
                                    wrapper?.querySelector('[data-menu-item="sub"]')?.focus();
                                  });
                                } else {
                                  handleMenuArrowNav(e, '[data-menu-item="top"]');
                                }
                              }}
                              className="flex-1 flex items-center min-h-[44px] px-4 py-2.5 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] transition-colors"
                            >
                              {child.label}
                            </Link>
                            <button
                              type="button"
                              aria-label={`Open ${child.label} submenu`}
                              aria-expanded={activeSubmenu === child.label}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveSubmenu((prev) =>
                                  prev === child.label ? null : child.label
                                );
                              }}
                              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#14213D] dark:text-white/75 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] transition-colors cursor-pointer"
                            >
                              <ChevronRight
                                className={`w-4 h-4 transition-transform duration-200 ${
                                  activeSubmenu === child.label ? 'text-[#D4A84F] translate-x-0.5' : ''
                                }`}
                              />
                            </button>
                          </div>

                          {/* Nested Submenu Flyout */}
                          <div
                            role="menu"
                            aria-label={child.label}
                            className={`absolute left-full top-0 ml-1 w-56 bg-[#FAF8F2] dark:bg-[#14213D] rounded-xl shadow-2xl border border-[#D4A84F]/30 dark:border-white/10 py-1 transition-all duration-200 ${
                              activeSubmenu === child.label
                                ? 'opacity-100 translate-x-0 pointer-events-auto'
                                : 'opacity-0 -translate-x-1 pointer-events-none'
                            }`}
                          >
                            {child.children.map((sub) => (
                              <Link
                                key={sub.path}
                                to={sub.path}
                                role="menuitem"
                                data-menu-item="sub"
                                onClick={() => {
                                  setActiveDropdown(null);
                                  setActiveSubmenu(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === 'ArrowLeft') {
                                    e.preventDefault();
                                    const parentLink = e.currentTarget
                                      .closest('.relative')
                                      ?.querySelector('[data-menu-item="top"]');
                                    setActiveSubmenu(null);
                                    parentLink?.focus();
                                  } else {
                                    handleMenuArrowNav(e, '[data-menu-item="sub"]');
                                  }
                                }}
                                className="flex items-center min-h-[44px] px-4 py-2.5 text-sm text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 transition-colors"
                              >
                                {sub.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ) : child.external ? (
                        <a
                          key={child.label}
                          href={child.path}
                          target="_blank"
                          rel="noopener noreferrer"
                          role="menuitem"
                          data-menu-item="top"
                          onKeyDown={(e) => handleMenuArrowNav(e, '[data-menu-item="top"]')}
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-center min-h-[44px] px-4 py-2.5 text-sm text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 transition-colors"
                        >
                          {child.label}
                        </a>
                      ) : (
                        <Link
                          key={child.label}
                          to={child.path}
                          role="menuitem"
                          data-menu-item="top"
                          onKeyDown={(e) => handleMenuArrowNav(e, '[data-menu-item="top"]')}
                          className="flex items-center min-h-[44px] px-4 py-2.5 text-sm text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 transition-colors"
                          onClick={() => setActiveDropdown(null)}
                        >
                          {child.label}
                        </Link>
                      )
                    )}
                  </div>
                </div>
              ) : (
                <NavLink
                  key={`${item.label}-${item.path}`}
                  to={item.path}
                  title={iconOnly ? item.label : undefined}
                  aria-label={iconOnly ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 min-h-[44px] whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 ${
                      iconOnly ? 'px-2 xl:px-2.5 py-2' : 'px-2.5 xl:px-3 py-2'
                    } ${
                      isActive
                        ? 'text-[#D4A84F] bg-[#D4A84F]/15 font-semibold border-b-2 border-[#D4A84F]'
                        : 'text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5'
                    }`
                  }
                >
                  {ItemIcon && <ItemIcon className="w-4 h-4 shrink-0" />}
                  {/* Hide text for icon-only items on desktop */}
                  {!iconOnly && <span>{item.label}</span>}
                </NavLink>
              );
            })}
          </div>

          {/* Desktop Right Side: Theme Toggle + Auth Buttons */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-3 shrink-0">
            {/* Theme Toggle */}
            <ThemeToggle />

            {isAuthenticated ? (
              <div className="relative group">
                <button
                  type="button"
                  onClick={() => toggleDropdown('user')}
                  aria-haspopup="menu"
                  aria-expanded={activeDropdown === 'user'}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-[#14213D] dark:text-white hover:bg-[#D4A84F]/10 dark:hover:bg-white/10 transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-[#D4A84F] flex items-center justify-center text-[#14213D] text-xs font-bold shadow-sm">
                    {user?.profile?.firstName?.[0] || user?.email?.[0]?.toUpperCase()}
                  </div>
                  <span className="max-w-20 truncate">{user?.profile?.firstName || user?.email}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === 'user' ? 'rotate-180 text-[#D4A84F]' : ''}`} />
                </button>
                <div className={`absolute top-full right-0 mt-1 w-48 bg-[#FAF8F2] dark:bg-[#14213D] rounded-xl shadow-2xl border border-[#D4A84F]/30 dark:border-white/10 overflow-hidden transition-all duration-200 ${activeDropdown === 'user' ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2 pointer-events-none'}`}>
                  <Link to="/dashboard" className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 transition-colors" onClick={() => setActiveDropdown(null)}>
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Link>
                  <Link to="/dashboard/profile" className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 transition-colors" onClick={() => setActiveDropdown(null)}>
                    <User className="w-4 h-4" /> Profile
                  </Link>
                  <hr className="my-1 border-gray-200 dark:border-white/10" />
                  <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors">
                    <LogOut className="w-4 h-4" /> Log out
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-3.5 xl:px-4 py-2 min-h-[44px] whitespace-nowrap rounded-full text-sm font-medium transition-all duration-200 text-[#14213D] dark:text-white hover:text-[#D4A84F] dark:hover:text-[#D4A84F] border border-[#14213D]/25 dark:border-white/25 hover:border-[#D4A84F]"
                >
                  <LogIn className="w-4 h-4" />
                  Sign In
                </Link>
                <Link to="/register" className="btn-secondary text-sm px-4 xl:px-5 py-2 whitespace-nowrap">
                  Join Us
                </Link>
              </>
            )}
          </div>

          {/* Mobile Right Controls: Quick Toggle + Hamburger */}
          <div className="flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
            <ThemeToggle className="scale-90" />

            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#14213D] dark:text-white hover:bg-[#D4A84F]/10 dark:hover:bg-white/10 transition-colors"
              aria-label="Toggle menu"
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <div
        className={`lg:hidden transition-all duration-300 ${
          isOpen
            ? 'max-h-[calc(100dvh-5rem)] overflow-y-auto opacity-100 pb-[env(safe-area-inset-bottom)]'
            : 'max-h-0 overflow-hidden opacity-0'
        } bg-[#FAF8F2] dark:bg-[#14213D] border-t border-[#D4A84F]/40 dark:border-white/10 shadow-2xl text-[#14213D] dark:text-white`}
      >
        <div className="container-custom py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const ItemIcon = NAV_ICONS[item.label];

            return item.children ? (
              <div key={`${item.label}-${item.path}`}>
                <button
                  type="button"
                  onClick={() => toggleDropdown(item.label)}
                  aria-expanded={activeDropdown === item.label}
                  className="w-full min-h-[44px] flex items-center justify-between px-4 py-3 text-sm font-medium text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 rounded-xl transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    {ItemIcon && <ItemIcon className="w-4 h-4 text-[#D4A84F] shrink-0" />}
                    <span>{item.label}</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      activeDropdown === item.label ? 'rotate-180 text-[#D4A84F]' : ''
                    }`}
                  />
                </button>
                {activeDropdown === item.label && (
                  <div className="ml-4 mt-1 space-y-1 border-l-2 border-[#D4A84F]/30 pl-3">
                    {item.children.map((child) =>
                      child.children ? (
                        <div key={child.label}>
                          <div className="flex items-center justify-between rounded-lg">
                            <Link
                              to={child.path}
                              className="flex-1 flex items-center min-h-[44px] px-3 py-2 text-sm text-gray-600 dark:text-white/75 hover:text-[#D4A84F] rounded-lg transition-colors"
                              onClick={() => setIsOpen(false)}
                            >
                              {child.label}
                            </Link>
                            <button
                              type="button"
                              onClick={() =>
                                setActiveSubmenu((prev) =>
                                  prev === child.label ? null : child.label
                                )
                              }
                              aria-expanded={activeSubmenu === child.label}
                              aria-label={`Toggle ${child.label} conferences`}
                              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-600 dark:text-white/75 hover:text-[#D4A84F] rounded-lg transition-colors cursor-pointer"
                            >
                              <ChevronDown
                                className={`w-4 h-4 transition-transform ${
                                  activeSubmenu === child.label ? 'rotate-180 text-[#D4A84F]' : ''
                                }`}
                              />
                            </button>
                          </div>

                          {activeSubmenu === child.label && (
                            <div className="ml-3 mt-1 space-y-1 border-l-2 border-[#D4A84F]/30 pl-3">
                              {child.children.map((sub) => (
                                <Link
                                  key={sub.path}
                                  to={sub.path}
                                  className="flex items-center min-h-[44px] px-3 py-2 text-sm text-gray-600 dark:text-white/75 hover:text-[#D4A84F] rounded-lg transition-colors"
                                  onClick={() => setIsOpen(false)}
                                >
                                  {sub.label}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : child.external ? (
                        <a
                          key={child.label}
                          href={child.path}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center min-h-[44px] px-3 py-2 text-sm text-gray-600 dark:text-white/75 hover:text-[#D4A84F] rounded-lg transition-colors"
                          onClick={() => setIsOpen(false)}
                        >
                          {child.label}
                        </a>
                      ) : (
                        <Link
                          key={child.label}
                          to={child.path}
                          className="flex items-center min-h-[44px] px-3 py-2 text-sm text-gray-600 dark:text-white/75 hover:text-[#D4A84F] rounded-lg transition-colors"
                          onClick={() => setIsOpen(false)}
                        >
                          {child.label}
                        </Link>
                      )
                    )}
                  </div>
                )}
              </div>
            ) : (
              <NavLink
                key={`${item.label}-${item.path}`}
                to={item.path}
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center gap-2.5 px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                    isActive
                      ? 'text-[#D4A84F] bg-[#D4A84F]/15 font-semibold'
                      : 'text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5'
                  }`
                }
                onClick={() => setIsOpen(false)}
              >
                {ItemIcon && <ItemIcon className="w-4 h-4 text-[#D4A84F] shrink-0" />}
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {/* Theme row in Mobile Menu */}
          <div className="py-2 px-1">
            <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#14213D]/5 dark:bg-white/5 border border-[#14213D]/10 dark:border-white/10">
              <div className="flex items-center gap-2.5 text-sm font-medium text-[#14213D] dark:text-white/80">
                {isDark ? (
                  <Moon className="w-4 h-4 text-[#D4A84F]" />
                ) : (
                  <Sun className="w-4 h-4 text-[#D4A84F]" />
                )}
                <span>Theme: {isDark ? 'Dark Mode' : 'Light Mode'}</span>
              </div>
              <ThemeToggle />
            </div>
          </div>

          <div className="pt-3 border-t border-gray-200 dark:border-white/10 space-y-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 rounded-xl"
                  onClick={() => setIsOpen(false)}
                >
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
                <button
                  onClick={() => {
                    handleLogout();
                    setIsOpen(false);
                  }}
                  className="w-full flex items-center gap-2 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl"
                >
                  <LogOut className="w-4 h-4" /> Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block w-full text-center px-4 py-3 text-sm font-medium text-[#14213D] dark:text-white border border-[#14213D]/20 dark:border-white/20 rounded-xl hover:border-[#D4A84F] hover:text-[#D4A84F] transition-all"
                  onClick={() => setIsOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn-secondary w-full justify-center"
                  onClick={() => setIsOpen(false)}
                >
                  Join RCN
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
