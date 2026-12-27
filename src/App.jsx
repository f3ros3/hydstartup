import React, { useState, useMemo, useEffect, useRef } from 'react';
import Navbar from './components/Navbar';
import FloatingTabBar from './components/FloatingTabBar';
import HubPills from './components/HubPills';
import FilterBar from './components/FilterBar';
import MapView from './components/MapView';
import JobCard from './components/JobCard';
import CompanyCard from './components/CompanyCard';
import JobDetailsModal from './components/JobDetailsModal';
import CompanyDetailsModal from './components/CompanyDetailsModal';
import PostJobModal from './components/PostJobModal';
import BookmarksDrawer from './components/BookmarksDrawer';
import AnalyticsModal from './components/AnalyticsModal';
import CompanyLogoRibbon from './components/CompanyLogoRibbon';
import NewsletterSection from './components/NewsletterSection';
import JobsDisclaimerToast from './components/JobsDisclaimerToast';
import Footer from './components/Footer';
import PrivacyPolicyModal from './components/PrivacyPolicyModal';
import TermsModal from './components/TermsModal';
import CookiePolicyModal from './components/CookiePolicyModal';
import CookieConsentBanner from './components/CookieConsentBanner';
import SubmitModal from './components/SubmitModal';
import ReportErrorModal from './components/ReportErrorModal';
import AboutModal from './components/AboutModal';
import ContactModal from './components/ContactModal';
import LocationConsentModal from './components/LocationConsentModal';
import ArticlesDirectory from './components/ArticlesDirectory';
import ArticleModal from './components/ArticleModal';
import SectorsDirectory from './components/SectorsDirectory';
import { InstagramIcon } from './components/Icons';

import { HYDERABAD_COMPANIES } from './data/companies';
import { HYDERABAD_JOBS } from './data/jobs';
import { HYDERABAD_HUBS } from './data/hubs';
import { HYDERABAD_ARTICLES } from './data/articles';
import { HYDERABAD_SECTORS } from './data/sectors';

import { 
  Building2, 
  Briefcase, 
  MapPin, 
  SlidersHorizontal, 
  Sparkles, 
  Layers, 
  ArrowUpDown, 
  Search, 
  Heart,
  PlusCircle,
  GripVertical,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

export default function App() {
  // Navigation & View Mode: 'split' | 'map' | 'jobs' | 'companies'
  const [viewMode, setViewMode] = useState('split');
  const [mobileSplitTab, setMobileSplitTab] = useState('map'); // 'map' is default on mobile!
  const [isMobileExpandedJobs, setIsMobileExpandedJobs] = useState(false);
  const [showJobsDisclaimer, setShowJobsDisclaimer] = useState(false);

  // Pagination for Jobs Board & Company Directory (Performance Optimization)
  const [visibleJobsCount, setVisibleJobsCount] = useState(24);
  const [visibleCompaniesCount, setVisibleCompaniesCount] = useState(12);

  // Legal, Trust & Community Modals
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [isCookieModalOpen, setIsCookieModalOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportItemName, setReportItemName] = useState('');
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isLocationConsentOpen, setIsLocationConsentOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [isArticleModalOpen, setIsArticleModalOpen] = useState(false);

  const [isCookieBannerOpen, setIsCookieBannerOpen] = useState(() => {
    try {
      return !localStorage.getItem('hyd_cookie_consent');
    } catch {
      return true;
    }
  });

  const handleResetMapToDefault = (hubId = selectedHub) => {
    const hub = HYDERABAD_HUBS.find((h) => h.id === hubId) || HYDERABAD_HUBS[0];
    setSelectedCompany(null);
    setSelectedJob(null);
    setActiveHubCenter([...hub.center]);
    setActiveHubZoom(hub.zoom);
  };

  const handleCloseCompanyModal = () => {
    setIsCompanyModalOpen(false);
    handleResetMapToDefault();
  };

  const handleCloseJobModal = () => {
    setIsJobModalOpen(false);
    setSelectedJob(null);
    if (!isCompanyModalOpen) {
      handleResetMapToDefault();
    }
  };

  const handleSetViewMode = (mode) => {
    setViewMode(mode);
    if (mode === 'split' || mode === 'map') {
      handleResetMapToDefault();
    }
    if (mode === 'jobs') {
      setShowJobsDisclaimer(true);
    }
  };

  const handleOpenReport = (name = '') => {
    setReportItemName(name);
    setIsReportModalOpen(true);
  };

  const handleSelectArticle = (article) => {
    setSelectedArticle(article);
    setIsArticleModalOpen(true);
  };

  const handleSelectSectorFilter = (sectorName) => {
    setSelectedIndustry(sectorName);
    setViewMode('split');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Hash & URL Routing Listener
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash === '#articles') setViewMode('articles');
      else if (hash === '#sectors') setViewMode('sectors');
      else if (hash === '#jobs') setViewMode('jobs');
      else if (hash === '#companies') setViewMode('companies');
      else if (hash === '#map') setViewMode('map');
      else if (hash === '#about') setIsAboutModalOpen(true);
      else if (hash === '#contact') setIsContactModalOpen(true);
      else if (hash === '#privacy') setIsPrivacyModalOpen(true);
      else if (hash === '#terms') setIsTermsModalOpen(true);
      else if (hash === '#cookie-policy') setIsCookieModalOpen(true);
      else if (hash === '#submit') setIsSubmitModalOpen(true);
    };
    handleHash();
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  // Adjustable Split Pane Ratio (Map Width %)
  const [splitRatio, setSplitRatio] = useState(52); // Default 52% Map, 48% Companies
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const splitContainerRef = useRef(null);

  // Handle Dragging Splitter
  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!isDraggingSplit || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      const clientX = e.clientX || (e.touches && e.touches[0]?.clientX);
      if (!clientX) return;

      const offsetX = clientX - rect.left;
      const percentage = (offsetX / rect.width) * 100;
      // Clamp between 25% and 75%
      const clamped = Math.max(25, Math.min(75, percentage));
      setSplitRatio(clamped);
      window.dispatchEvent(new Event('resize'));
    };

    const handlePointerUp = () => {
      if (isDraggingSplit) {
        setIsDraggingSplit(false);
        window.dispatchEvent(new Event('resize'));
      }
    };

    if (isDraggingSplit) {
      window.addEventListener('mousemove', handlePointerMove);
      window.addEventListener('mouseup', handlePointerUp);
      window.addEventListener('touchmove', handlePointerMove);
      window.addEventListener('touchend', handlePointerUp);
    }

    return () => {
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('mouseup', handlePointerUp);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchend', handlePointerUp);
    };
  }, [isDraggingSplit]);

  // Theme State: 'dark' | 'light'
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('hyd_portal_theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const isDark = theme === 'dark';

  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleToggleTheme = () => {
    const root = document.documentElement;
    root.classList.add('theme-transitioning');
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
    window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
    }, 280);
  };

  // Cookie Consent Handlers
  const handleAcceptAllCookies = () => {
    try {
      localStorage.setItem('hyd_cookie_consent', 'accepted_all');
    } catch (e) {}
    setIsCookieBannerOpen(false);
  };

  const handleRejectNonEssentialCookies = () => {
    try {
      localStorage.setItem('hyd_cookie_consent', 'essential_only');
    } catch (e) {}
    setIsCookieBannerOpen(false);
  };

  // Global Keyboard Escape Listener to dismiss any active modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsJobModalOpen(false);
        setIsCompanyModalOpen(false);
        setSelectedCompany(null);
        setSelectedJob(null);
        setActiveHubCenter((prev) => [...prev]);
        setIsPostJobModalOpen(false);
        setIsBookmarksDrawerOpen(false);
        setIsAnalyticsModalOpen(false);
        setIsPrivacyModalOpen(false);
        setIsTermsModalOpen(false);
        setIsCookieModalOpen(false);
        setIsSubmitModalOpen(false);
        setIsReportModalOpen(false);
        setIsAboutModalOpen(false);
        setIsContactModalOpen(false);
        setIsLocationConsentOpen(false);
        setIsArticleModalOpen(false);
        setShowJobsDisclaimer(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('hyd_portal_theme', theme);
    } catch (e) {
      console.warn('Storage unavailable:', e);
    }
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [theme]);

  // Active filters
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [selectedRole, setSelectedRole] = useState('All Roles');

  // Debounce search query (180ms) to avoid re-filtering & map marker thrashing on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Lazy-load Google AdSense after initial map/list render via requestIdleCallback or first interaction
  useEffect(() => {
    let loaded = false;
    const loadAdSense = () => {
      if (loaded) return;
      loaded = true;
      window.removeEventListener('pointerdown', loadAdSense);
      window.removeEventListener('keydown', loadAdSense);
      window.removeEventListener('scroll', loadAdSense);
      if (document.querySelector('script[data-adsense="hyd"]')) return;
      const script = document.createElement('script');
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4703620599888014';
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.dataset.adsense = 'hyd';
      document.head.appendChild(script);
    };

    window.addEventListener('pointerdown', loadAdSense, { once: true, passive: true });
    window.addEventListener('keydown', loadAdSense, { once: true, passive: true });
    window.addEventListener('scroll', loadAdSense, { once: true, passive: true });

    let idleId;
    let fallbackTimer;
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(loadAdSense, { timeout: 3000 });
    } else {
      fallbackTimer = setTimeout(loadAdSense, 2500);
    }

    return () => {
      window.removeEventListener('pointerdown', loadAdSense);
      window.removeEventListener('keydown', loadAdSense);
      window.removeEventListener('scroll', loadAdSense);
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, []);
  const [selectedIndustry, setSelectedIndustry] = useState('All Industries');
  const [selectedExp, setSelectedExp] = useState('All Levels');
  const [selectedWorkMode, setSelectedWorkMode] = useState('All Modes');
  const [companyTypeFilter, setCompanyTypeFilter] = useState('all'); // 'all' | 'startup'
  const [sortBy, setSortBy] = useState('recent'); // 'recent' | 'salary' | 'company'

  // Active Hub
  const [selectedHub, setSelectedHub] = useState('all');
  const [activeHubCenter, setActiveHubCenter] = useState([17.438, 78.375]);
  const [activeHubZoom, setActiveHubZoom] = useState(13);

  // Selected entities for interaction
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);

  // Modals state
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [isPostJobModalOpen, setIsPostJobModalOpen] = useState(false);
  const [isBookmarksDrawerOpen, setIsBookmarksDrawerOpen] = useState(false);
  const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);

  // LocalStorage for bookmarks and user-submitted jobs
  const [bookmarkedIds, setBookmarkedIds] = useState(() => {
    try {
      const saved = localStorage.getItem('hyd_bookmarked_jobs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [customJobs, setCustomJobs] = useState(() => {
    try {
      const saved = localStorage.getItem('hyd_custom_jobs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('hyd_bookmarked_jobs', JSON.stringify(bookmarkedIds));
    } catch (e) {
      console.warn('Storage unavailable:', e);
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('hyd_custom_jobs', JSON.stringify(customJobs));
    } catch (e) {
      console.warn('Storage unavailable:', e);
    }
  }, [customJobs]);

  // Live jobs fetched from jobs.json (generated by the scraper)
  const [liveJobs, setLiveJobs] = useState(null);

  useEffect(() => {
    fetch('./jobs.json')
      .then(r => {
        if (!r.ok) throw new Error('jobs.json not found');
        return r.json();
      })
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          console.log(`[HydStartupArena] Loaded ${data.length} live jobs from scraper feed`);
          setLiveJobs(data);
        }
      })
      .catch(() => {
        console.log('[HydStartupArena] Using static job catalog (jobs.json not available)');
      });
  }, []);

  // Combined jobs list with automatic daily catalog rotation & refresh
  const allJobs = useMemo(() => {
    const jobSource = liveJobs || HYDERABAD_JOBS;
    const now = new Date();
    const dayOfYear = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
    const offset = (dayOfYear * 11) % jobSource.length;

    const rotatedCatalog = [
      ...jobSource.slice(offset),
      ...jobSource.slice(0, offset)
    ];

    return [...customJobs, ...rotatedCatalog];
  }, [customJobs, liveJobs]);

  // Company Lookup Map
  const companyMap = useMemo(() => {
    const map = {};
    HYDERABAD_COMPANIES.forEach((c) => {
      map[c.id] = c;
    });
    return map;
  }, []);

  // Hub company count lookup
  const companyCountsByHub = useMemo(() => {
    const counts = {};
    HYDERABAD_COMPANIES.forEach((c) => {
      counts[c.hubId] = (counts[c.hubId] || 0) + 1;
    });
    return counts;
  }, []);

  // Filter Jobs
  const filteredJobs = useMemo(() => {
    return allJobs.filter((job) => {
      const company = companyMap[job.companyId] || { name: job.companyName };

      // Search Query (debounced)
      if (debouncedSearchQuery.trim()) {
        const q = debouncedSearchQuery.toLowerCase();
        const matchesTitle = job.title.toLowerCase().includes(q);
        const matchesCompany = job.companyName.toLowerCase().includes(q);
        const matchesSkills = job.skills?.some(s => s.toLowerCase().includes(q));
        const matchesIndustry = job.industry.toLowerCase().includes(q);
        const matchesArea = (job.area || '').toLowerCase().includes(q);
        if (!matchesTitle && !matchesCompany && !matchesSkills && !matchesIndustry && !matchesArea) {
          return false;
        }
      }

      // Role Filter
      if (selectedRole !== 'All Roles' && job.roleCategory !== selectedRole) {
        return false;
      }

      // Industry Filter
      if (selectedIndustry !== 'All Industries' && job.industry !== selectedIndustry) {
        return false;
      }

      // Experience Level Filter
      if (selectedExp !== 'All Levels') {
        if (!job.experienceLevel?.includes(selectedExp.split(' ')[0]) && !job.experience?.includes(selectedExp.split(' ')[0])) {
          return false;
        }
      }

      // Work Mode Filter
      if (selectedWorkMode !== 'All Modes' && job.workMode !== selectedWorkMode) {
        return false;
      }

      // Hub Filter
      if (selectedHub !== 'all' && job.hubId !== selectedHub && company.hubId !== selectedHub) {
        return false;
      }

      // Company Type Filter
      if (companyTypeFilter === 'startup' && !company.isStartup) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      const getSalaryMax = (str) => {
        const matches = (str || '').match(/(\d+)/g);
        if (!matches) return 0;
        return parseInt(matches[matches.length - 1], 10);
      };

      const getSalaryMin = (str) => {
        const matches = (str || '').match(/(\d+)/g);
        if (!matches) return 0;
        return parseInt(matches[0], 10);
      };

      const getExpNum = (str) => {
        const match = (str || '').match(/(\d+)/);
        return match ? parseInt(match[0], 10) : 0;
      };

      switch (sortBy) {
        case 'salary_desc':
        case 'salary':
          return getSalaryMax(b.salaryRange) - getSalaryMax(a.salaryRange);
        case 'salary_asc':
          return getSalaryMin(a.salaryRange) - getSalaryMin(b.salaryRange);
        case 'company_asc':
        case 'company':
          return (a.companyName || '').localeCompare(b.companyName || '');
        case 'company_desc':
          return (b.companyName || '').localeCompare(a.companyName || '');
        case 'experience_asc':
          return getExpNum(a.experience) - getExpNum(b.experience);
        case 'experience_desc':
          return getExpNum(b.experience) - getExpNum(a.experience);
        case 'recent_asc':
          return (b.postedDaysAgo || 0) - (a.postedDaysAgo || 0);
        case 'recent_desc':
        case 'recent':
        default:
          return (a.postedDaysAgo || 0) - (b.postedDaysAgo || 0);
      }
    });
  }, [allJobs, companyMap, debouncedSearchQuery, selectedRole, selectedIndustry, selectedExp, selectedWorkMode, selectedHub, companyTypeFilter, sortBy]);

  // Filter Companies
  const filteredCompanies = useMemo(() => {
    return HYDERABAD_COMPANIES.filter((company) => {
      // Hub Filter
      if (selectedHub !== 'all' && company.hubId !== selectedHub) {
        return false;
      }

      // Company Type Filter
      if (companyTypeFilter === 'startup' && !company.isStartup) {
        return false;
      }

      // Industry Filter
      if (selectedIndustry !== 'All Industries' && company.industry !== selectedIndustry) {
        return false;
      }

      // Search Query (debounced)
      if (debouncedSearchQuery.trim()) {
        const q = debouncedSearchQuery.toLowerCase();
        const matchesName = company.name.toLowerCase().includes(q);
        const matchesCategory = company.category.toLowerCase().includes(q);
        const matchesTech = company.techStack?.some(t => t.toLowerCase().includes(q));
        const matchesAddress = (company.address || '').toLowerCase().includes(q);
        if (!matchesName && !matchesCategory && !matchesTech && !matchesAddress) {
          return false;
        }
      }

      return true;
    });
  }, [selectedHub, companyTypeFilter, selectedIndustry, debouncedSearchQuery]);

  // Active filter count check
  const hasActiveFilters = searchQuery !== '' || selectedRole !== 'All Roles' || selectedIndustry !== 'All Industries' || selectedExp !== 'All Levels' || selectedWorkMode !== 'All Modes' || companyTypeFilter !== 'all' || selectedHub !== 'all';

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedRole('All Roles');
    setSelectedIndustry('All Industries');
    setSelectedExp('All Levels');
    setSelectedWorkMode('All Modes');
    setCompanyTypeFilter('all');
    setSelectedHub('all');
    setActiveHubCenter([17.438, 78.375]);
    setActiveHubZoom(13);
    setSelectedCompany(null);
    setSelectedJob(null);
  };

  // Toggle Bookmark
  const handleToggleBookmark = (job) => {
    setBookmarkedIds((prev) => {
      if (prev.includes(job.id)) {
        return prev.filter(id => id !== job.id);
      } else {
        return [...prev, job.id];
      }
    });
  };

  // Select Hub
  const handleSelectHub = (hub) => {
    setSelectedHub(hub.id);
    setActiveHubCenter(hub.center);
    setActiveHubZoom(hub.zoom);
  };

  // Fly to company on map
  const handleViewOnMap = (comp) => {
    setIsCompanyModalOpen(false);
    setIsJobModalOpen(false);
    setSelectedCompany(comp);
    if (comp.coordinates) {
      setActiveHubCenter([...comp.coordinates]);
      setActiveHubZoom(16);
    }
    if (viewMode === 'jobs' || viewMode === 'companies') {
      setViewMode('split');
    }
    setMobileSplitTab('map');
  };

  // View Company's Jobs
  const handleViewCompanyJobs = (comp) => {
    setSelectedCompany(comp);
    setSearchQuery(comp.name);
    if (viewMode === 'companies') {
      setViewMode('split');
    }
    setMobileSplitTab('jobs');
  };

  // Add custom job
  const handleAddCustomJob = (newJob) => {
    setCustomJobs(prev => [newJob, ...prev]);
  };

  // Bookmarked jobs list
  const bookmarkedJobs = useMemo(() => {
    return allJobs.filter(j => bookmarkedIds.includes(j.id));
  }, [allJobs, bookmarkedIds]);

  return (
    <div className="relative min-h-screen flex flex-col font-sans overflow-x-clip">

      {/* GPU-composited animated gradient background shared across entire site & footer */}
      <div className="animated-bg-layer" aria-hidden="true" />

      {/* Top Navbar with Theme Toggle */}
      <Navbar
        viewMode={viewMode}
        setViewMode={handleSetViewMode}
        totalCompanies={HYDERABAD_COMPANIES.length}
        totalJobs={allJobs.length}
        bookmarksCount={bookmarkedIds.length}
        onOpenBookmarks={() => setIsBookmarksDrawerOpen(true)}
        onOpenAnalytics={() => setIsAnalyticsModalOpen(true)}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
      />

      {/* Top-Center Floating Liquid-Glass Navbar (compacts to 4 icons on scroll) */}
      <FloatingTabBar
        viewMode={viewMode}
        setViewMode={handleSetViewMode}
        isDark={isDark}
      />

      {/* Filter & Search Bar with Integrated Tech Hub Dropdown */}
      <FilterBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedRole={selectedRole}
        setSelectedRole={setSelectedRole}
        selectedIndustry={selectedIndustry}
        setSelectedIndustry={setSelectedIndustry}
        selectedExp={selectedExp}
        setSelectedExp={setSelectedExp}
        selectedWorkMode={selectedWorkMode}
        setSelectedWorkMode={setSelectedWorkMode}
        selectedHub={selectedHub}
        onSelectHub={handleSelectHub}
        companyTypeFilter={companyTypeFilter}
        setCompanyTypeFilter={setCompanyTypeFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        onResetFilters={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
        filteredJobsCount={filteredJobs.length}
        filteredCompaniesCount={filteredCompanies.length}
      />

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 w-full px-3 sm:px-6 lg:px-10 py-4 sm:py-6">

        {/* VIEW 5: RESEARCH & EDITORIAL ARTICLES */}
        {viewMode === 'articles' && (
          <ArticlesDirectory onSelectArticle={handleSelectArticle} />
        )}

        {/* VIEW 6: INDUSTRY SECTORS */}
        {viewMode === 'sectors' && (
          <SectorsDirectory onSelectSectorFilter={handleSelectSectorFilter} />
        )}
        {viewMode === 'split' && (
          <div 
            ref={splitContainerRef}
            className="relative w-full flex flex-col lg:flex-row gap-4 lg:gap-3 h-auto lg:h-[calc(100vh-200px)] lg:min-h-[600px] xl:min-h-[660px] select-none"
          >
            
            {/* Left Pane: Interactive Hyderabad Map (Adjustable Width on Desktop / Full Width Top on Mobile) */}
            <div 
              className={`h-[380px] sm:h-[440px] lg:h-full w-full flex flex-col overflow-hidden rounded-3xl shrink-0 ${
                isDraggingSplit ? 'duration-0 pointer-events-none' : 'transition-[width] duration-150'
              }`}
              style={{ width: isDesktop ? `${splitRatio}%` : '100%' }}
            >
              <MapView
                companies={filteredCompanies}
                selectedCompany={selectedCompany}
                onSelectCompany={(c) => setSelectedCompany(c)}
                onSelectJobForCompany={handleViewCompanyJobs}
                onOpenCompanyDetails={(c) => {
                  setSelectedCompany(c);
                  setIsCompanyModalOpen(true);
                }}
                onResetSearch={() => {
                  setSearchQuery('');
                  handleResetMapToDefault();
                }}
                activeHubCenter={activeHubCenter}
                activeHubZoom={activeHubZoom}
              />
            </div>

            {/* Draggable Divider Handle (Desktop Only) */}
            <div
              onMouseDown={() => setIsDraggingSplit(true)}
              onTouchStart={() => setIsDraggingSplit(true)}
              className={`hidden lg:flex flex-col items-center justify-center w-3.5 hover:w-5 group cursor-col-resize rounded-2xl transition-all duration-200 z-20 shrink-0 ${
                isDraggingSplit 
                  ? 'bg-emerald-500 shadow-xl shadow-emerald-500/50 w-5 ring-2 ring-emerald-400' 
                  : 'hover:bg-emerald-500/20 dark:bg-slate-800/85 bg-white/90 border dark:border-slate-700/60 border-slate-300/80 shadow-sm'
              }`}
              title="Drag horizontally to resize Map & Companies (Double-click to reset 52:48)"
              onDoubleClick={() => {
                setSplitRatio(52);
                window.dispatchEvent(new Event('resize'));
              }}
            >
              <div className="flex flex-col gap-1 items-center justify-center py-3 text-slate-400 dark:text-slate-300 group-hover:text-emerald-400">
                <div className="w-1 h-1 rounded-full bg-current"></div>
                <div className="w-1 h-3.5 rounded-full bg-current"></div>
                <div className="w-1 h-1 rounded-full bg-current"></div>
              </div>
            </div>

            {/* Right Pane: Startup Companies Stream (Adjustable Width on Desktop / Follows Map on Mobile) */}
            <div 
              className={`h-auto lg:h-full w-full min-h-[420px] flex flex-col dark:bg-[#0e041f]/90 bg-white/95 rounded-3xl border dark:border-purple-900/60 border-slate-200 p-4 sm:p-5 overflow-hidden shadow-xl ${
                isDraggingSplit ? 'duration-0' : 'transition-[width] duration-150'
              }`}
              style={{ width: isDesktop ? `${100 - splitRatio}%` : '100%' }}
            >
              
              <div className="flex items-center justify-between pb-3 mb-3 border-b dark:border-purple-900/50 border-slate-200">
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 dark:text-purple-400 text-orange-600" />
                  <h2 className="font-extrabold text-sm sm:text-base dark:text-white text-slate-900">Startup Companies</h2>
                </div>

                <div className="flex items-center gap-2">
                  {/* Quick Preset Buttons on Desktop */}
                  <div className="hidden xl:flex items-center gap-1 text-[10px] font-bold text-slate-400">
                    <button
                      onClick={() => { setSplitRatio(50); window.dispatchEvent(new Event('resize')); }}
                      className="px-1.5 py-0.5 rounded dark:hover:bg-purple-900/60 hover:bg-slate-100 dark:hover:text-purple-300 hover:text-orange-600 transition-colors cursor-pointer"
                      title="50% Map / 50% Companies"
                    >
                      50:50
                    </button>
                    <span>|</span>
                    <button
                      onClick={() => { setSplitRatio(70); window.dispatchEvent(new Event('resize')); }}
                      className="px-1.5 py-0.5 rounded dark:hover:bg-purple-900/60 hover:bg-slate-100 dark:hover:text-purple-300 hover:text-orange-600 transition-colors cursor-pointer"
                      title="70% Map / 30% Companies"
                    >
                      70:30
                    </button>
                  </div>

                  <span className="text-xs font-mono font-extrabold dark:text-purple-300 dark:bg-purple-500/15 text-orange-700 bg-orange-500/10 px-2.5 py-0.5 rounded-lg border dark:border-purple-500/30 border-orange-500/20">
                    {filteredCompanies.length} Startups
                  </span>
                </div>
              </div>

              {/* Scrollable Startup Companies List */}
              <div className="overflow-y-auto space-y-3.5 flex-1 pr-1">
                {filteredCompanies.length === 0 ? (
                  <div className="text-center py-16 space-y-3">
                    <div className="w-12 h-12 rounded-full dark:bg-slate-800 bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                      <Search className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold dark:text-slate-300 text-slate-700">No startup companies match your filter</p>
                    <p className="text-xs text-slate-500">Try adjusting hub, industry, or search keywords.</p>
                    <button
                      onClick={handleResetFilters}
                      className="px-4 py-2 dark:bg-slate-800 dark:hover:bg-slate-700 bg-slate-100 hover:bg-slate-200 text-xs dark:text-emerald-400 text-orange-600 rounded-xl font-bold transition-colors cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  </div>
                ) : (
                  <>
                    {(!isDesktop && !isMobileExpandedJobs
                      ? filteredCompanies.slice(0, 6)
                      : filteredCompanies.slice(0, visibleCompaniesCount)
                    ).map((company) => (
                      <CompanyCard
                        key={company.id}
                        company={company}
                        isSelected={selectedCompany?.id === company.id}
                        onSelectCompany={(c) => setSelectedCompany(c)}
                        onViewOnMap={handleViewOnMap}
                        onViewCompanyJobs={handleViewCompanyJobs}
                        onOpenDetails={(c) => {
                          setSelectedCompany(c);
                          setIsCompanyModalOpen(true);
                        }}
                      />
                    ))}

                    {/* Mobile / Desktop Load More Companies in Split View */}
                    {(!isDesktop && filteredCompanies.length > 6) && (
                      <div className="pt-2 pb-1 text-center lg:hidden">
                        {!isMobileExpandedJobs ? (
                          <button
                            onClick={() => setIsMobileExpandedJobs(true)}
                            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 hover:from-emerald-500/25 hover:to-teal-500/25 border border-emerald-500/40 text-emerald-500 dark:text-emerald-400 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer transition-transform active:scale-[0.98]"
                          >
                            <span>See More Startups ({filteredCompanies.length - 6} More)</span>
                            <ChevronDown className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => setIsMobileExpandedJobs(false)}
                            className="w-full py-2.5 px-4 rounded-2xl dark:bg-slate-800/80 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 text-slate-700 font-bold text-xs flex items-center justify-center gap-1.5 border dark:border-slate-700 border-slate-300 cursor-pointer transition-colors"
                          >
                            <span>Show Less</span>
                            <ChevronUp className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}

                    {(isDesktop && visibleCompaniesCount < filteredCompanies.length) && (
                      <div className="pt-2 pb-1 text-center hidden lg:block">
                        <button
                          onClick={() => setVisibleCompaniesCount(prev => prev + 24)}
                          className="w-full py-2.5 px-4 rounded-2xl dark:bg-slate-800/80 bg-slate-100 hover:bg-slate-200 dark:hover:bg-slate-700 dark:text-emerald-400 text-orange-600 font-extrabold text-xs flex items-center justify-center gap-2 border dark:border-slate-700 border-slate-200 cursor-pointer transition-colors"
                        >
                          <span>Load More Startups ({filteredCompanies.length - visibleCompaniesCount} Remaining)</span>
                          <ChevronDown className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

            </div>

          </div>
        )}

        {/* VIEW 2: FULL MAP VIEW */}
        {viewMode === 'map' && (
          <div className="h-[480px] lg:h-[calc(100vh-260px)] min-h-[440px] flex flex-col">
            <MapView
              companies={filteredCompanies}
              selectedCompany={selectedCompany}
              onSelectCompany={(c) => setSelectedCompany(c)}
              onSelectJobForCompany={handleViewCompanyJobs}
              onOpenCompanyDetails={(c) => {
                setSelectedCompany(c);
                setIsCompanyModalOpen(true);
              }}
              onResetSearch={() => {
                setSearchQuery('');
                handleResetMapToDefault();
              }}
              activeHubCenter={activeHubCenter}
              activeHubZoom={activeHubZoom}
              isFullView={true}
            />
          </div>
        )}

        {/* VIEW 3: JOB BOARD GRID VIEW */}
        {viewMode === 'jobs' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
              {filteredJobs.slice(0, visibleJobsCount).map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  company={companyMap[job.companyId]}
                  isSelected={selectedJob?.id === job.id}
                  onSelectJob={(j) => {
                    setSelectedJob(j);
                    setIsJobModalOpen(true);
                  }}
                  onViewOnMap={handleViewOnMap}
                  isBookmarked={bookmarkedIds.includes(job.id)}
                  onToggleBookmark={handleToggleBookmark}
                  onOpenApplyModal={(j) => {
                    setSelectedJob(j);
                    setIsJobModalOpen(true);
                  }}
                />
              ))}
            </div>

            {/* Load More Jobs Button */}
            {filteredJobs.length > 24 && (
              <div className="pt-4 pb-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                {visibleJobsCount < filteredJobs.length ? (
                  <button
                    onClick={() => setVisibleJobsCount(prev => prev + 24)}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-slate-950 font-black text-xs sm:text-sm shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    <span>Load More Opportunities ({filteredJobs.length - visibleJobsCount} Remaining)</span>
                    <ChevronDown className="w-4 h-4 stroke-[3]" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setVisibleJobsCount(24);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-2xl dark:bg-slate-800/80 bg-slate-200/80 hover:bg-slate-300 dark:text-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 border dark:border-slate-700 border-slate-300 cursor-pointer transition-all"
                  >
                    <span>Show Less</span>
                    <ChevronUp className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* VIEW 4: COMPANY DIRECTORY GRID */}
        {viewMode === 'companies' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
              {filteredCompanies.slice(0, visibleCompaniesCount).map((company) => (
                <CompanyCard
                  key={company.id}
                  company={company}
                  isSelected={selectedCompany?.id === company.id}
                  onSelectCompany={(c) => setSelectedCompany(c)}
                  onViewOnMap={handleViewOnMap}
                  onViewCompanyJobs={handleViewCompanyJobs}
                  onOpenDetails={(c) => {
                    setSelectedCompany(c);
                    setIsCompanyModalOpen(true);
                  }}
                />
              ))}
            </div>

            {/* Load More Companies Button */}
            {filteredCompanies.length > 24 && (
              <div className="pt-4 pb-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                {visibleCompaniesCount < filteredCompanies.length ? (
                  <button
                    onClick={() => setVisibleCompaniesCount(prev => prev + 24)}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-black text-xs sm:text-sm shadow-xl shadow-cyan-500/20 flex items-center justify-center gap-2 cursor-pointer hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    <span>Load More Startups ({filteredCompanies.length - visibleCompaniesCount} Remaining)</span>
                    <ChevronDown className="w-4 h-4 stroke-[3]" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setVisibleCompaniesCount(24);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto px-6 py-2.5 rounded-2xl dark:bg-slate-800/80 bg-slate-200/80 hover:bg-slate-300 dark:text-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 border dark:border-slate-700 border-slate-300 cursor-pointer transition-all"
                  >
                    <span>Show Less</span>
                    <ChevronUp className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
        )}

      </main>

      {/* Slow Rolling Company Logos Ribbon (pauses on hover) */}
      <CompanyLogoRibbon
        onSelectCompany={(company) => {
          setSelectedCompany(company);
          setIsCompanyModalOpen(true);
        }}
      />

      {/* Newsletter Subscription Section */}
      <NewsletterSection />

      {/* Instagram Credit Button after Newsletter Box */}
      <div className="relative z-10 flex justify-center px-4 pb-2 -mt-2">
        <a
          href="https://www.instagram.com/techwithshaik/"
          target="_blank"
          rel="noopener noreferrer"
          className="tws-instagram-btn"
          title="Visit Tech With Shaik on Instagram"
          aria-label="Tech With Shaik | TWS on Instagram"
        >
          <InstagramIcon className="w-[18px] h-[18px] shrink-0" />
          <span>Tech With Shaik | TWS</span>
        </a>
      </div>

      {/* Structured Business Footer with Legal & Nav Links */}
      <Footer
        onOpenPrivacy={() => setIsPrivacyModalOpen(true)}
        onOpenTerms={() => setIsTermsModalOpen(true)}
        onOpenCookiePolicy={() => setIsCookieModalOpen(true)}
        onOpenCookieSettings={() => setIsCookieBannerOpen(true)}
        onOpenAnalytics={() => setIsAnalyticsModalOpen(true)}
        onOpenAbout={() => setIsAboutModalOpen(true)}
        onOpenContact={() => setIsContactModalOpen(true)}
        onOpenSubmit={() => setIsSubmitModalOpen(true)}
        onOpenReport={handleOpenReport}
        setViewMode={handleSetViewMode}
      />

      {/* Modals */}
      <JobDetailsModal
        job={selectedJob}
        company={selectedJob ? companyMap[selectedJob.companyId] : null}
        isOpen={isJobModalOpen}
        onClose={handleCloseJobModal}
        isBookmarked={selectedJob ? bookmarkedIds.includes(selectedJob.id) : false}
        onToggleBookmark={handleToggleBookmark}
        onViewOnMap={handleViewOnMap}
      />

      <CompanyDetailsModal
        company={selectedCompany}
        jobs={selectedCompany ? allJobs.filter(j => j.companyId === selectedCompany.id) : []}
        isOpen={isCompanyModalOpen}
        onClose={handleCloseCompanyModal}
        onSelectJob={(j) => {
          setSelectedJob(j);
          setIsJobModalOpen(true);
        }}
        onViewOnMap={handleViewOnMap}
      />

      <PostJobModal
        isOpen={isPostJobModalOpen}
        onClose={() => setIsPostJobModalOpen(false)}
        onAddJob={handleAddCustomJob}
      />

      <BookmarksDrawer
        isOpen={isBookmarksDrawerOpen}
        onClose={() => setIsBookmarksDrawerOpen(false)}
        bookmarkedJobs={bookmarkedJobs}
        onSelectJob={(j) => {
          setSelectedJob(j);
          setIsJobModalOpen(true);
        }}
        onRemoveBookmark={(id) => setBookmarkedIds(prev => prev.filter(x => x !== id))}
        onClearAll={() => setBookmarkedIds([])}
      />

      <AnalyticsModal
        isOpen={isAnalyticsModalOpen}
        onClose={() => setIsAnalyticsModalOpen(false)}
      />

      {/* Submit Startup / Job Modal */}
      <SubmitModal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
      />

      {/* Report Error Modal */}
      <ReportErrorModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        defaultItemName={reportItemName}
      />

      {/* About Us & Methodology Modal */}
      <AboutModal
        isOpen={isAboutModalOpen}
        onClose={() => setIsAboutModalOpen(false)}
      />

      {/* Contact Modal */}
      <ContactModal
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />

      {/* Article Reader Modal */}
      <ArticleModal
        article={selectedArticle}
        isOpen={isArticleModalOpen}
        onClose={() => setIsArticleModalOpen(false)}
      />

      {/* Geolocation Consent Modal */}
      <LocationConsentModal
        isOpen={isLocationConsentOpen}
        onAllow={() => {
          setIsLocationConsentOpen(false);
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                setActiveHubCenter([pos.coords.latitude, pos.coords.longitude]);
                setActiveHubZoom(14);
              },
              () => {}
            );
          }
        }}
        onDeny={() => setIsLocationConsentOpen(false)}
      />

      {/* 6-Second Centered Jobs Board Disclaimer Modal with Dark Backdrop */}
      <JobsDisclaimerToast
        isOpen={showJobsDisclaimer}
        onClose={() => setShowJobsDisclaimer(false)}
        duration={6000}
      />

      {/* Privacy Policy Modal */}
      <PrivacyPolicyModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
      />

      {/* Terms and Conditions Modal */}
      <TermsModal
        isOpen={isTermsModalOpen}
        onClose={() => setIsTermsModalOpen(false)}
      />

      {/* Cookie Policy Modal */}
      <CookiePolicyModal
        isOpen={isCookieModalOpen}
        onClose={() => setIsCookieModalOpen(false)}
        onOpenSettings={() => {
          setIsCookieModalOpen(false);
          setIsCookieBannerOpen(true);
        }}
      />

      {/* Interactive Cookie Consent Banner */}
      <CookieConsentBanner
        isOpen={isCookieBannerOpen}
        onAcceptAll={handleAcceptAllCookies}
        onRejectNonEssential={handleRejectNonEssentialCookies}
        onOpenPolicy={() => setIsCookieModalOpen(true)}
      />

    </div>
  );
}
