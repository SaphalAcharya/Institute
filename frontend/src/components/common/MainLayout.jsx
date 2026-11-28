import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Footer } from "./Footer";

const navigationGroups = [
  {
    id: "programs",
    label: "Programs",
    links: [
      ["All courses", "/courses"],
      ["Bakery training", "/bakery-training"],
      ["Café training", "/cafe-training"],
    ],
  },
  {
    id: "institute",
    label: "The institute",
    links: [
      ["About us", "/about"],
      ["Our trainers", "/trainers"],
      ["Gallery", "/gallery"],
      ["Facilities", "/facilities"],
    ],
  },
];

const routeTransition = {
  enter: { opacity: 1, y: 0 },
  initial: { opacity: 0, y: 8 },
  exit: { opacity: 0, y: -4 },
};

function NavigationLink({ label, path, onClick }) {
  return (
    <NavLink
      to={path}
      end
      className={({ isActive }) => `nav-link${isActive ? " is-active" : ""}`}
      onClick={onClick}
    >
      {label}
    </NavLink>
  );
}

export function PublicLayout({ user }) {
  const [open, setOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef(null);
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const authPath = user
    ? user.role === "student"
      ? "/portal"
      : "/dashboard"
    : "/login";

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 10);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  useEffect(() => {
    setOpen(false);
    setActiveDropdown(null);
  }, [location.pathname]);

  useEffect(() => {
    if (!open && !activeDropdown) return undefined;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        setActiveDropdown(null);
      }
    };
    const closeOnOutsideClick = (event) => {
      if (!headerRef.current?.contains(event.target)) {
        setOpen(false);
        setActiveDropdown(null);
      }
    };
    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [open, activeDropdown]);

  const toggleDropdown = (id) => {
    setActiveDropdown((current) => current === id ? null : id);
  };
  const motionTransition = (duration) => ({
    duration: reduceMotion ? 0 : duration,
    ease: [0.22, 1, 0.36, 1],
  });
  const closeNavigation = () => {
    setOpen(false);
    setActiveDropdown(null);
  };

  return (
    <div className="min-h-screen bg-cream text-ink">
      <motion.header
        ref={headerRef}
        className={`site-header${scrolled ? " is-scrolled" : ""}`}
        initial={reduceMotion ? false : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={motionTransition(0.45)}
      >
        <Link to="/" className="brand" onClick={closeNavigation}>
          <span className="brand-mark">M</span>
          <span>
            MIRROR <small>INSTITUTE</small>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          {navigationGroups.map((group) => {
            const groupActive = group.links.some(([, path]) => (
              location.pathname === path ||
              (path === "/courses" && location.pathname.startsWith("/courses/"))
            ));
            return (
              <div
                className="nav-group"
                key={group.id}
                onMouseEnter={() => setActiveDropdown(group.id)}
                onMouseLeave={() => setActiveDropdown((current) => current === group.id ? null : current)}
              >
                <button
                  type="button"
                  className={`nav-group-trigger${groupActive ? " is-active" : ""}`}
                  aria-expanded={activeDropdown === group.id}
                  aria-haspopup="true"
                  onClick={() => toggleDropdown(group.id)}
                >
                  {group.label}
                  <ChevronDown size={13} className={activeDropdown === group.id ? "is-rotated" : ""} />
                </button>
                <AnimatePresence>
                  {activeDropdown === group.id && (
                    <motion.div
                      className="nav-dropdown"
                      initial={reduceMotion ? false : { opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 5, scale: 0.99 }}
                      transition={motionTransition(0.22)}
                    >
                      {group.links.map(([label, path]) => (
                        <NavigationLink key={path} label={label} path={path} onClick={closeNavigation} />
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
          <NavigationLink label="Contact" path="/contact" onClick={closeNavigation} />
        </nav>

        <div className="header-actions">
          <Link className="header-login" to={authPath}>
            {user ? "My portal" : "Login"}
            <ArrowRight size={15} className="nav-arrow" />
          </Link>
          <Link className="button button-dark header-apply" to="/admission">
            Apply now
            <ArrowRight size={15} className="nav-arrow" />
          </Link>
        </div>

        <button
          className={`mobile-toggle${open ? " is-open" : ""}`}
          type="button"
          onClick={() => {
            setOpen((current) => !current);
            setActiveDropdown(null);
          }}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          <span />
          <span />
        </button>

        <AnimatePresence>
          {open && (
            <motion.nav
              id="mobile-navigation"
              className="mobile-nav"
              aria-label="Mobile navigation"
              initial={reduceMotion ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
              transition={motionTransition(0.28)}
            >
              {navigationGroups.map((group) => (
                <div className="mobile-nav-group" key={group.id}>
                  <button
                    type="button"
                    className="mobile-nav-trigger"
                    aria-expanded={activeDropdown === group.id}
                    onClick={() => toggleDropdown(group.id)}
                  >
                    {group.label}
                    <ChevronDown size={15} className={activeDropdown === group.id ? "is-rotated" : ""} />
                  </button>
                  <AnimatePresence initial={false}>
                    {activeDropdown === group.id && (
                      <motion.div
                        className="mobile-subnav"
                        initial={reduceMotion ? false : { opacity: 0, height: 0, y: -4 }}
                        animate={{ opacity: 1, height: "auto", y: 0 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0, y: -4 }}
                        transition={motionTransition(0.22)}
                      >
                        {group.links.map(([label, path]) => (
                          <NavigationLink key={path} label={label} path={path} onClick={closeNavigation} />
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
              <NavigationLink label="Contact" path="/contact" onClick={closeNavigation} />
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>
      <main className="page-transition-shell">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            className="page-transition"
            initial={reduceMotion ? false : routeTransition.initial}
            animate={routeTransition.enter}
            exit={reduceMotion ? { opacity: 0 } : routeTransition.exit}
            transition={motionTransition(0.24)}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}

export { PublicLayout as MainLayout };
