/**
 * Navbar — Public site navigation
 *
 * Dropdown behaviour (desktop):
 *   • Opens on hover, with no gap between trigger and panel (invisible 8px bridge div).
 *   • Open delay  : 60 ms  (feels instant but avoids flicker on accidental hover)
 *   • Close delay : 200 ms (lets the pointer travel into the panel diagonally)
 *   • Click/touch also toggles; only one dropdown open at a time.
 *   • Keyboard: Enter/Space toggle, ArrowDown/Up navigate items, ArrowRight/Left
 *     for sub-menus, Escape closes + returns focus to trigger.
 *   • Respects prefers-reduced-motion (no fade/slide animation).
 *
 * Mobile: click-based only, expandable rows, 44 px touch targets.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu, X, ChevronDown, ChevronRight,
  LogIn, LogOut, User, LayoutDashboard,
  Sun, Moon, Home, Church, BookOpen,
} from 'lucide-react';
import rcnLogo from '../../assets/images/rcn-logo.png';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { NAV_ITEMS } from '../../constants';
import ThemeToggle from '../ui/ThemeToggle';

// ── Icon map (Events intentionally omitted — text-only label) ──────────────
const NAV_ICONS = {
  Home: Home,
  About: Church,
  Resources: BookOpen,
};

// Desktop: show ICON ONLY (no text label) for these labels
const ICON_ONLY_LABELS = new Set(['Home', 'About']);

// ── Timing constants ───────────────────────────────────────────────────────
const OPEN_DELAY_MS  = 60;   // ms before opening on hover
const CLOSE_DELAY_MS = 200;  // ms before closing after pointer leaves

// ── Small helpers ──────────────────────────────────────────────────────────
/** Returns true when the user prefers reduced motion. */
const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const Navbar = () => {
  const { pathname } = useLocation();
  const navRef      = useRef(null);
  const navigate    = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const { isDark } = useTheme();

  // ── State ────────────────────────────────────────────────────────────────
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled,   setScrolled]   = useState(false);
  // Which top-level dropdown is open (by label string | null)
  const [activeDropdown, setActiveDropdownRaw] = useState(null);
  // Which nested submenu flyout is open (by child.label string | null)
  const [activeSubmenu, setActiveSubmenuRaw]   = useState(null);
  // Mobile expanded items (by label string | null)
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const [mobileSubmenu,  setMobileSubmenu]  = useState(null);

  // Refs for hover-delay timers
  const openTimerRef    = useRef(null);
  const closeTimerRef   = useRef(null);
  const subOpenRef      = useRef(null);
  const subCloseRef     = useRef(null);

  // Refs to trigger buttons (for Escape → return-focus)
  const triggerRefs = useRef({});

  // ── Setters that cancel in-flight timers ─────────────────────────────────
  const setActiveDropdown = useCallback((label) => {
    clearTimeout(openTimerRef.current);
    clearTimeout(closeTimerRef.current);
    setActiveDropdownRaw(label);
    if (label === null) {
      setActiveSubmenuRaw(null);
    }
  }, []);

  const setActiveSubmenu = useCallback((label) => {
    clearTimeout(subOpenRef.current);
    clearTimeout(subCloseRef.current);
    setActiveSubmenuRaw(label);
  }, []);

  // ── Scroll listener ──────────────────────────────────────────────────────
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // ── Close everything on route change ────────────────────────────────────
  useEffect(() => {
    setMobileOpen(false);
    setActiveDropdown(null);
    setMobileExpanded(null);
    setMobileSubmenu(null);
  }, [pathname, setActiveDropdown]);

  // ── Close on outside click / Escape ─────────────────────────────────────
  useEffect(() => {
    const onDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setActiveDropdown(null);
        setMobileOpen(false);
      }
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        // Return focus to whichever trigger was open
        if (activeDropdown) {
          triggerRefs.current[activeDropdown]?.focus();
        } else if (activeSubmenu) {
          triggerRefs.current[activeSubmenu]?.focus();
        }
        setActiveDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown',   onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown',   onKey);
    };
  }, [activeDropdown, activeSubmenu, setActiveDropdown]);

  // ── Hover helpers (top-level dropdown) ───────────────────────────────────
  const onDropdownEnter = useCallback((label) => {
    clearTimeout(closeTimerRef.current);
    openTimerRef.current = setTimeout(() => {
      setActiveDropdownRaw(label);
    }, OPEN_DELAY_MS);
  }, []);

  const onDropdownLeave = useCallback(() => {
    clearTimeout(openTimerRef.current);
    closeTimerRef.current = setTimeout(() => {
      setActiveDropdownRaw(null);
      setActiveSubmenuRaw(null);
    }, CLOSE_DELAY_MS);
  }, []);

  const cancelDropdownClose = useCallback(() => {
    clearTimeout(closeTimerRef.current);
  }, []);

  // ── Hover helpers (nested submenu) ────────────────────────────────────────
  const onSubmenuEnter = useCallback((label) => {
    clearTimeout(subCloseRef.current);
    subOpenRef.current = setTimeout(() => {
      setActiveSubmenuRaw(label);
    }, OPEN_DELAY_MS);
  }, []);

  const onSubmenuLeave = useCallback(() => {
    clearTimeout(subOpenRef.current);
    subCloseRef.current = setTimeout(() => {
      setActiveSubmenuRaw(null);
    }, CLOSE_DELAY_MS);
  }, []);

  const cancelSubmenuClose = useCallback(() => {
    clearTimeout(subCloseRef.current);
  }, []);

  // ── Click toggle (also works for touch) ──────────────────────────────────
  const toggleDropdown = useCallback((label) => {
    clearTimeout(openTimerRef.current);
    clearTimeout(closeTimerRef.current);
    setActiveDropdownRaw((prev) => {
      const next = prev === label ? null : label;
      if (next === null) setActiveSubmenuRaw(null);
      return next;
    });
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  // ── Arrow-key navigation inside a menu ───────────────────────────────────
  const handleMenuArrowNav = (e, selector) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const container = e.currentTarget.closest('[role="menu"]');
    if (!container) return;
    const items = Array.from(container.querySelectorAll(selector));
    if (!items.length) return;
    const idx     = items.indexOf(e.currentTarget);
    const nextIdx = e.key === 'ArrowDown'
      ? (idx + 1) % items.length
      : (idx - 1 + items.length) % items.length;
    items[nextIdx]?.focus();
  };

  // ── Animation class helper ────────────────────────────────────────────────
  // Fade + 4 px slide; suppressed when prefers-reduced-motion is set.
  // We read this at render time (not inside a memo) so it's always current.
  const animClass = prefersReducedMotion()
    ? ''
    : 'transition-[opacity,transform] duration-150 ease-out';

  // ─────────────────────────────────────────────────────────────────────────
  return (
    <nav
      ref={navRef}
      className="fixed top-0 left-0 right-0 z-50 bg-[#FAF8F2] dark:bg-[#14213D] text-[#14213D] dark:text-white border-b border-[#D4A84F] dark:border-white/10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 h-20">

          {/* Logo ──────────────────────────────────────────────────────── */}
          <Link
            to="/"
            className="flex items-center shrink-0 pl-4"
            onClick={() => setMobileOpen(false)}
          >
            <img
              src={rcnLogo}
              alt="RCN Logo"
              className="h-16 md:h-20 w-auto pt-1 object-contain logo-glow"
            />
          </Link>

          {/* Desktop Nav ───────────────────────────────────────────────── */}
          <div className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {NAV_ITEMS.map((item) => {
              const ItemIcon = NAV_ICONS[item.label];
              const iconOnly = ICON_ONLY_LABELS.has(item.label) && !!ItemIcon;
              const isDropOpen = activeDropdown === item.label;

              return item.children ? (
                /* ── Dropdown item ───────────────────────────────────── */
                <div
                  key={`${item.label}-${item.path}`}
                  className="relative"
                  onMouseEnter={() => onDropdownEnter(item.label)}
                  onMouseLeave={onDropdownLeave}
                >
                  {/* Trigger button */}
                  <button
                    ref={(el) => { triggerRefs.current[item.label] = el; }}
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={isDropOpen}
                    onClick={() => toggleDropdown(item.label)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleDropdown(item.label);
                      }
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setActiveDropdownRaw(item.label);
                        // focus first menu item after paint
                        requestAnimationFrame(() => {
                          navRef.current
                            ?.querySelector(`[data-dropdown="${item.label}"] [data-menu-item="top"]`)
                            ?.focus();
                        });
                      }
                    }}
                    className="flex items-center gap-1 xl:gap-1.5 px-2 xl:px-3 py-2 min-h-[44px] whitespace-nowrap rounded-lg text-sm font-medium transition-colors text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5"
                  >
                    {ItemIcon && <ItemIcon className="w-4 h-4 shrink-0" />}
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${
                        isDropOpen ? 'rotate-180 text-[#D4A84F]' : ''
                      }`}
                    />
                  </button>

                  {/* Invisible hover bridge: fills the gap between trigger and panel */}
                  <div
                    className="absolute top-full left-0 w-full h-2"
                    onMouseEnter={cancelDropdownClose}
                  />

                  {/* Dropdown panel */}
                  <div
                    data-dropdown={item.label}
                    role="menu"
                    aria-label={item.label}
                    onMouseEnter={cancelDropdownClose}
                    onMouseLeave={onDropdownLeave}
                    className={`absolute top-[calc(100%+0.5rem)] left-0 w-60 bg-[#FAF8F2] dark:bg-[#14213D] rounded-xl shadow-2xl border border-[#D4A84F]/30 dark:border-white/10 py-1 ${animClass} ${
                      isDropOpen
                        ? 'opacity-100 translate-y-0 pointer-events-auto'
                        : 'opacity-0 -translate-y-1 pointer-events-none'
                    }`}
                  >
                    {item.children.map((child) =>
                      child.children ? (
                        /* ── Child with submenu ──────────────────────── */
                        <div
                          key={child.label}
                          className="relative"
                          onMouseEnter={() => { cancelDropdownClose(); onSubmenuEnter(child.label); }}
                          onMouseLeave={() => { onSubmenuLeave(); cancelDropdownClose(); }}
                        >
                          <div className="flex items-center justify-between text-sm text-[#14213D] dark:text-white/85 hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 transition-colors">
                            {/* Clicking the label navigates AND keeps the submenu going */}
                            <Link
                              to={child.path}
                              role="menuitem"
                              data-menu-item="top"
                              aria-haspopup="menu"
                              aria-expanded={activeSubmenu === child.label}
                              ref={(el) => { triggerRefs.current[child.label] = el; }}
                              onClick={() => {
                                setActiveDropdown(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'ArrowRight') {
                                  e.preventDefault();
                                  setActiveSubmenuRaw(child.label);
                                  requestAnimationFrame(() => {
                                    e.currentTarget
                                      .closest('.relative')
                                      ?.querySelector('[data-menu-item="sub"]')
                                      ?.focus();
                                  });
                                } else {
                                  handleMenuArrowNav(e, '[data-menu-item="top"]');
                                }
                              }}
                              className="flex-1 flex items-center min-h-[44px] px-4 py-2.5 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] transition-colors"
                            >
                              {child.label}
                            </Link>

                            {/* Chevron button to toggle submenu (keyboard / touch) */}
                            <button
                              type="button"
                              aria-label={`${activeSubmenu === child.label ? 'Close' : 'Open'} ${child.label} submenu`}
                              aria-expanded={activeSubmenu === child.label}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveSubmenuRaw((prev) =>
                                  prev === child.label ? null : child.label
                                );
                              }}
                              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#14213D] dark:text-white/75 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] transition-colors"
                            >
                              <ChevronRight
                                className={`w-4 h-4 transition-transform duration-200 ${
                                  activeSubmenu === child.label ? 'text-[#D4A84F] translate-x-0.5' : ''
                                }`}
                              />
                            </button>
                          </div>

                          {/* Invisible bridge for the right-side gap */}
                          <div
                            className="absolute top-0 left-full h-full w-2"
                            onMouseEnter={cancelSubmenuClose}
                          />

                          {/* Submenu flyout */}
                          <div
                            role="menu"
                            aria-label={child.label}
                            onMouseEnter={cancelSubmenuClose}
                            onMouseLeave={onSubmenuLeave}
                            className={`absolute left-[calc(100%+0.5rem)] top-0 w-56 bg-[#FAF8F2] dark:bg-[#14213D] rounded-xl shadow-2xl border border-[#D4A84F]/30 dark:border-white/10 py-1 ${animClass} ${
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
                                onClick={() => { setActiveDropdown(null); }}
                                onKeyDown={(e) => {
                                  if (e.key === 'ArrowLeft') {
                                    e.preventDefault();
                                    setActiveSubmenuRaw(null);
                                    e.currentTarget
                                      .closest('.relative')
                                      ?.querySelector('[data-menu-item="top"]')
                                      ?.focus();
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
                          onClick={() => setActiveDropdown(null)}
                          className="flex items-center min-h-[44px] px-4 py-2.5 text-sm text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 transition-colors"
                        >
                          {child.label}
                        </Link>
                      )
                    )}
                  </div>
                </div>
              ) : (
                /* ── Plain NavLink (Home, About, Sermons, Give …) ──── */
                <NavLink
                  key={`${item.label}-${item.path}`}
                  to={item.path}
                  title={iconOnly ? item.label : undefined}
                  aria-label={iconOnly ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 min-h-[44px] whitespace-nowrap rounded-lg text-sm font-medium transition-colors ${
                      iconOnly ? 'px-2 xl:px-2.5 py-2' : 'px-2.5 xl:px-3 py-2'
                    } ${
                      isActive
                        ? 'text-[#D4A84F] bg-[#D4A84F]/15 font-semibold border-b-2 border-[#D4A84F]'
                        : 'text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] dark:hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5'
                    }`
                  }
                >
                  {ItemIcon && <ItemIcon className="w-4 h-4 shrink-0" />}
                  {!iconOnly && <span>{item.label}</span>}
                </NavLink>
              );
            })}
          </div>

          {/* Desktop right: Theme + Auth ───────────────────────────────── */}
          <div className="hidden lg:flex items-center gap-2 xl:gap-3 shrink-0">
            <ThemeToggle />

            {isAuthenticated ? (
              <div
                className="relative"
                onMouseEnter={() => onDropdownEnter('user')}
                onMouseLeave={onDropdownLeave}
              >
                <button
                  ref={(el) => { triggerRefs.current['user'] = el; }}
                  type="button"
                  onClick={() => toggleDropdown('user')}
                  aria-haspopup="menu"
                  aria-expanded={activeDropdown === 'user'}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-[#14213D] dark:text-white hover:bg-[#D4A84F]/10 dark:hover:bg-white/10 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-[#D4A84F] flex items-center justify-center text-[#14213D] text-xs font-bold shadow-sm">
                    {user?.profile?.firstName?.[0] || user?.email?.[0]?.toUpperCase()}
                  </div>
                  <span className="max-w-20 truncate">{user?.profile?.firstName || user?.email}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${activeDropdown === 'user' ? 'rotate-180 text-[#D4A84F]' : ''}`} />
                </button>

                {/* Invisible bridge */}
                <div className="absolute top-full left-0 w-full h-2" onMouseEnter={cancelDropdownClose} />

                <div
                  role="menu"
                  aria-label="User menu"
                  onMouseEnter={cancelDropdownClose}
                  onMouseLeave={onDropdownLeave}
                  className={`absolute top-[calc(100%+0.5rem)] right-0 w-48 bg-[#FAF8F2] dark:bg-[#14213D] rounded-xl shadow-2xl border border-[#D4A84F]/30 dark:border-white/10 overflow-hidden ${animClass} ${
                    activeDropdown === 'user' ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-1 pointer-events-none'
                  }`}
                >
                  <Link
                    to="/dashboard"
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 transition-colors"
                    onClick={() => setActiveDropdown(null)}
                  >
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </Link>
                  <Link
                    to="/dashboard/profile"
                    role="menuitem"
                    className="flex items-center gap-2 px-4 py-2.5 text-sm text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 transition-colors"
                    onClick={() => setActiveDropdown(null)}
                  >
                    <User className="w-4 h-4" /> Profile
                  </Link>
                  <hr className="my-1 border-gray-200 dark:border-white/10" />
                  <button
                    role="menuitem"
                    onClick={() => { handleLogout(); setActiveDropdown(null); }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Log out
                  </button>
                </div>
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex items-center gap-1.5 px-3.5 xl:px-4 py-2 min-h-[44px] whitespace-nowrap rounded-full text-sm font-medium transition-colors text-[#14213D] dark:text-white hover:text-[#D4A84F] dark:hover:text-[#D4A84F] border border-[#14213D]/25 dark:border-white/25 hover:border-[#D4A84F]"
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

          {/* Mobile: Toggle + Hamburger ─────────────────────────────────── */}
          <div className="flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-[#14213D] dark:text-white hover:bg-[#D4A84F]/10 dark:hover:bg-white/10 transition-colors"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* ── Mobile Menu Drawer ────────────────────────────────────────────── */}
      <div
        className={`lg:hidden transition-all duration-300 ${
          mobileOpen
            ? 'max-h-[calc(100dvh-5rem)] overflow-y-auto opacity-100 pb-[env(safe-area-inset-bottom)]'
            : 'max-h-0 overflow-hidden opacity-0'
        } bg-[#FAF8F2] dark:bg-[#14213D] border-t border-[#D4A84F]/40 dark:border-white/10 shadow-2xl text-[#14213D] dark:text-white`}
      >
        <div className="container-custom py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const ItemIcon = NAV_ICONS[item.label];

            return item.children ? (
              <div key={`mob-${item.label}`}>
                {/* Top-level expandable row */}
                <button
                  type="button"
                  aria-expanded={mobileExpanded === item.label}
                  aria-haspopup="true"
                  onClick={() =>
                    setMobileExpanded((prev) =>
                      prev === item.label ? null : item.label
                    )
                  }
                  className="w-full min-h-[44px] flex items-center justify-between px-4 py-3 text-sm font-medium text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 rounded-xl transition-colors"
                >
                  <span className="flex items-center gap-2.5">
                    {ItemIcon && <ItemIcon className="w-4 h-4 text-[#D4A84F] shrink-0" />}
                    <span>{item.label}</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileExpanded === item.label ? 'rotate-180 text-[#D4A84F]' : ''
                    }`}
                  />
                </button>

                {mobileExpanded === item.label && (
                  <div className="ml-4 mt-1 space-y-1 border-l-2 border-[#D4A84F]/30 pl-3">
                    {item.children.map((child) =>
                      child.children ? (
                        /* Nested expandable child */
                        <div key={`mob-child-${child.label}`}>
                          <div className="flex items-center justify-between rounded-lg">
                            <Link
                              to={child.path}
                              className="flex-1 flex items-center min-h-[44px] px-3 py-2 text-sm text-gray-600 dark:text-white/75 hover:text-[#D4A84F] rounded-lg transition-colors"
                              onClick={() => setMobileOpen(false)}
                            >
                              {child.label}
                            </Link>
                            <button
                              type="button"
                              aria-expanded={mobileSubmenu === child.label}
                              aria-label={`Toggle ${child.label}`}
                              onClick={() =>
                                setMobileSubmenu((prev) =>
                                  prev === child.label ? null : child.label
                                )
                              }
                              className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-600 dark:text-white/75 hover:text-[#D4A84F] rounded-lg transition-colors"
                            >
                              <ChevronDown
                                className={`w-4 h-4 transition-transform ${
                                  mobileSubmenu === child.label ? 'rotate-180 text-[#D4A84F]' : ''
                                }`}
                              />
                            </button>
                          </div>

                          {mobileSubmenu === child.label && (
                            <div className="ml-3 mt-1 space-y-1 border-l-2 border-[#D4A84F]/30 pl-3">
                              {child.children.map((sub) => (
                                <Link
                                  key={sub.path}
                                  to={sub.path}
                                  className="flex items-center min-h-[44px] px-3 py-2 text-sm text-gray-600 dark:text-white/75 hover:text-[#D4A84F] rounded-lg transition-colors"
                                  onClick={() => setMobileOpen(false)}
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
                          onClick={() => setMobileOpen(false)}
                        >
                          {child.label}
                        </a>
                      ) : (
                        <Link
                          key={child.label}
                          to={child.path}
                          className="flex items-center min-h-[44px] px-3 py-2 text-sm text-gray-600 dark:text-white/75 hover:text-[#D4A84F] rounded-lg transition-colors"
                          onClick={() => setMobileOpen(false)}
                        >
                          {child.label}
                        </Link>
                      )
                    )}
                  </div>
                )}
              </div>
            ) : (
              /* Plain mobile link */
              <NavLink
                key={`mob-${item.label}`}
                to={item.path}
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center gap-2.5 px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                    isActive
                      ? 'text-[#D4A84F] bg-[#D4A84F]/15 font-semibold'
                      : 'text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5'
                  }`
                }
                onClick={() => setMobileOpen(false)}
              >
                {ItemIcon && <ItemIcon className="w-4 h-4 text-[#D4A84F] shrink-0" />}
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {/* Theme toggle row */}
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

          {/* Auth row */}
          <div className="pt-3 border-t border-gray-200 dark:border-white/10 space-y-2">
            {isAuthenticated ? (
              <>
                <Link
                  to="/dashboard"
                  className="flex items-center gap-2 px-4 py-3 text-sm font-medium text-[#14213D] dark:text-white/85 hover:text-[#D4A84F] hover:bg-[#D4A84F]/10 dark:hover:bg-white/5 rounded-xl min-h-[44px]"
                  onClick={() => setMobileOpen(false)}
                >
                  <LayoutDashboard className="w-4 h-4" /> Dashboard
                </Link>
                <button
                  onClick={() => { handleLogout(); setMobileOpen(false); }}
                  className="w-full min-h-[44px] flex items-center gap-2 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl"
                >
                  <LogOut className="w-4 h-4" /> Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex min-h-[44px] items-center justify-center w-full px-4 py-3 text-sm font-medium text-[#14213D] dark:text-white border border-[#14213D]/20 dark:border-white/20 rounded-xl hover:border-[#D4A84F] hover:text-[#D4A84F] transition-all"
                  onClick={() => setMobileOpen(false)}
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="btn-secondary w-full justify-center"
                  onClick={() => setMobileOpen(false)}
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
