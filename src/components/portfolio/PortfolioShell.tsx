"use client";

import Image from "next/image";
import {
  ArrowUpRight,
  Link2,
  Mail,
  MapPin,
  Menu,
  X,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type {
  ContactLink,
  CVData,
} from "@/data";

import { Experience2D } from "./ExperienceSection";
import { PortraitFlipCard } from "./PortraitFlipCard";

const DEFAULT_REPOSITORY_URL =
  "https://github.com/your-handle/developer-portfolio-template";
const SIDEBAR_ID = "portfolio-sidebar";
const MOBILE_PROFILE_HEADING_ID = "mobile-profile-heading";
const FOCUSABLE_SELECTOR = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  "video[controls]",
  "audio[controls]",
  "summary",
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

interface PortfolioShellProps {
  cvData: CVData;
}

interface SidebarProps {
  cvData: CVData;
  onClose?: () => void;
}

interface SplitListItem {
  id: string;
  label: string;
  content: ReactNode;
}

export function PortfolioShell({ cvData }: PortfolioShellProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const drawerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasDrawerOpen = useRef(false);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const updateViewport = () => setIsDesktop(mediaQuery.matches);

    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);

    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  useEffect(() => {
    if (isDesktop) {
      setIsDrawerOpen(false);
    }
  }, [isDesktop]);

  useEffect(() => {
    if (isDesktop || !isDrawerOpen) {
      return;
    }

    const drawer = drawerRef.current;
    const focusableElements = drawer
      ? Array.from(
          drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        )
      : [];
    const firstFocusableElement = focusableElements[0];
    const lastFocusableElement =
      focusableElements[focusableElements.length - 1];
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    firstFocusableElement?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }

      if (event.key !== "Tab" || focusableElements.length === 0) {
        return;
      }

      if (event.shiftKey && document.activeElement === firstFocusableElement) {
        event.preventDefault();
        lastFocusableElement?.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === lastFocusableElement
      ) {
        event.preventDefault();
        firstFocusableElement?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [closeDrawer, isDesktop, isDrawerOpen]);

  useEffect(() => {
    if (wasDrawerOpen.current && !isDrawerOpen && !isDesktop) {
      triggerRef.current?.focus();
    }

    wasDrawerOpen.current = isDrawerOpen;
  }, [isDesktop, isDrawerOpen]);

  const sidebarIsInert = !isDesktop && !isDrawerOpen;

  return (
    <div className="min-h-screen bg-background lg:h-screen lg:overflow-hidden lg:grid lg:grid-cols-[clamp(18rem,28vw,25rem)_minmax(0,1fr)]">
      <a
        className="portfolio-skip-link border border-sidebar bg-white px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-foreground shadow-[4px_4px_0_var(--border)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar"
        href="#main-content"
      >
        Skip to main content
      </a>
      <button
        ref={triggerRef}
        aria-controls={SIDEBAR_ID}
        aria-expanded={isDrawerOpen}
        aria-haspopup="dialog"
        aria-label={
          isDrawerOpen
            ? "Close profile and navigation"
            : "Open profile and navigation"
        }
        className="surface-light fixed right-5 top-5 z-30 inline-flex size-12 items-center justify-center border border-border bg-white text-foreground shadow-[4px_4px_0_var(--border)] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar lg:hidden"
        onClick={() => setIsDrawerOpen(true)}
        type="button"
      >
        <Menu aria-hidden="true" className="size-5" />
      </button>

      <div
        aria-hidden={!isDrawerOpen}
        className={`fixed inset-0 z-40 bg-black/60 transition-opacity duration-300 lg:hidden ${
          isDrawerOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        onClick={closeDrawer}
      />

      <aside
        ref={drawerRef}
        aria-hidden={sidebarIsInert}
        aria-label="Profile and navigation"
        aria-labelledby={!isDesktop ? MOBILE_PROFILE_HEADING_ID : undefined}
        aria-modal={!isDesktop && isDrawerOpen ? true : undefined}
        className={`surface-dark fixed inset-y-0 left-0 z-50 w-[min(88vw,24rem)] overflow-y-auto [scrollbar-width:none] bg-sidebar text-sidebar-foreground shadow-2xl transition-transform duration-300 ease-out ${
          isDrawerOpen ? "translate-x-0" : "-translate-x-full"
        } lg:inset-y-auto lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-auto lg:translate-x-0 lg:overflow-y-auto lg:overscroll-y-contain lg:shadow-none`}
        id={SIDEBAR_ID}
        inert={sidebarIsInert ? true : undefined}
        role={isDesktop ? "complementary" : "dialog"}
      >
        <Sidebar cvData={cvData} onClose={closeDrawer} />
      </aside>

      <main
        aria-labelledby="portfolio-intro-heading"
        className="surface-light min-h-screen min-w-0 overflow-x-hidden bg-white text-foreground"
        id="main-content"
        tabIndex={-1}
      >
        <div className="mx-auto flex min-h-screen w-full max-w-[100rem] flex-col px-6 pb-8 pt-6 sm:px-10 sm:pb-10 lg:px-16 lg:pb-14 lg:pt-16 xl:px-20">
          <header className="flex items-start justify-between gap-6 border-b border-border pb-4 pr-16 lg:pr-0">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-muted">
              Developer portfolio template
            </p>
          </header>

          <section
            aria-labelledby="portfolio-intro-heading"
            className="snap-section flex flex-1 flex-col justify-center py-16 sm:py-24 lg:py-28"
          >
            <h1
              className="max-w-6xl break-words font-display text-[clamp(3.5rem,10vw,9rem)] uppercase leading-[0.82] tracking-[-0.045em] text-foreground"
              id="portfolio-intro-heading"
            >
              {cvData.developer.name}
            </h1>
            <p className="mt-4 text-base font-semibold text-muted sm:text-lg">
              {cvData.developer.title}
            </p>
            <div className="mt-8 grid max-w-4xl gap-8 border-l-2 border-[#ff7a1a] pl-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-12 sm:pl-7">
              <p className="max-w-2xl text-lg leading-8 text-muted sm:text-xl sm:leading-9">
                {cvData.intro}
              </p>
              <div className="self-start text-sm sm:min-w-44">
                <p className="flex items-start gap-2 text-muted">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span>{cvData.developer.location}</span>
                </p>
              </div>
           </div>
          </section>

          <Experience2D cvData={cvData} />

          <section className="snap-section">
            <TechnologyBanner repositoryUrl={cvData.repositoryUrl} />
          </section>
        </div>
      </main>
    </div>
  );
}

function Sidebar({ cvData, onClose }: SidebarProps) {
  const splitItems: SplitListItem[] = [];

  if (cvData.skills.length > 0) {
    splitItems.push({
      id: "skills",
      label: "Skills",
      content: (
        <div className="split-list__panel">
          <div className="skill-tags" role="list" aria-label="Skill tags">
            {cvData.skills.map((tag, tagIndex) => (
              <span className="skill-tag" key={`${tag}-${tagIndex}`} role="listitem">
                {tag}
              </span>
            ))}
          </div>
        </div>
      ),
    });
  }

  if (cvData.education.length > 0) {
    splitItems.push({
      id: "education",
      label: "Education",
      content: (
        <div className="split-list__panel">
          <ul className="grid gap-4">
            {cvData.education.map((entry) => (
              <li key={`${entry.institution}-${entry.dates}`}>
                <p className="text-sm font-semibold text-sidebar-foreground">{entry.qualification}</p>
                <p className="mt-1 text-sm text-sidebar-foreground/75">{entry.institution}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-sidebar-foreground/45">{entry.dates}</p>
              </li>
            ))}
          </ul>
        </div>
      ),
    });
  }

  if (cvData.languages.length > 0) {
    splitItems.push({
      id: "languages",
      label: "Languages",
      content: (
        <div className="split-list__panel">
          <ul className="grid gap-3">
            {cvData.languages.map((entry) => (
              <li className="flex items-baseline justify-between gap-4" key={entry.name}>
                <span className="text-sm text-sidebar-foreground/85">{entry.name}</span>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-sidebar-foreground/50">{entry.proficiency}</span>
              </li>
            ))}
          </ul>
        </div>
      ),
    });
  }

  if (cvData.hobbies.length > 0) {
    splitItems.push({
      id: "miscellaneous",
      label: "Miscellaneous",
      content: (
        <div className="split-list__panel">
          <ul className="grid gap-2">
            {cvData.hobbies.map((hobby) => (
              <li className="text-sm leading-6 text-sidebar-foreground/70" key={hobby}>
                {hobby}
              </li>
            ))}
          </ul>
        </div>
      ),
    });
  }

  return (
    <div className="flex min-h-screen flex-col px-6 py-6 sm:px-8 lg:px-10 lg:py-10">
      <div className="mb-10 flex items-center justify-between lg:hidden">
        <span
          className="text-xs font-semibold uppercase tracking-[0.28em] text-sidebar-foreground/60"
          id={MOBILE_PROFILE_HEADING_ID}
        >
          Profile
        </span>
        <button
          aria-label="Close profile and navigation"
          className="inline-flex size-11 items-center justify-center border border-sidebar-foreground/30 text-sidebar-foreground transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          onClick={onClose}
          type="button"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>

      <ProfileHeader
        developer={cvData.developer}
        placeholder={cvData.placeholders}
      />

      {splitItems.length > 0 ? (
        <nav aria-label="Profile sections" className="mt-12">
          <SplitListSection items={splitItems} />
        </nav>
      ) : null}

    </div>
  );
}

function ProfileHeader({
  developer,
  placeholder,
}: {
  developer: CVData["developer"];
  placeholder: CVData["placeholders"];
}) {
  const hasFlipCard = !!developer.portrait && !!developer.portraitBack;

  return (
    <header>
      {hasFlipCard ? (
        <PortraitFlipCard
          frontSrc={developer.portrait!}
          backSrc={developer.portraitBack!}
          alt={`${developer.title} portrait`}
        />
      ) : developer.portrait ? (
        <div className="relative aspect-[3/4] max-w-[17rem] overflow-hidden border border-sidebar-foreground/20 bg-[#171717] grayscale">
          <Image
            alt={`${developer.title} portrait`}
            className="object-cover"
            fill
            priority
            sizes="(min-width: 1024px) 24vw, 80vw"
            src={developer.portrait}
            unoptimized
          />
        </div>
      ) : (
        <div className="relative aspect-[3/4] max-w-[17rem] overflow-hidden border border-sidebar-foreground/20 bg-[#171717]">
          <div
            aria-label={placeholder.portrait}
            className="flex size-full items-end bg-[linear-gradient(145deg,#3b3b3b,#151515_55%,#070707)] p-5"
            role="img"
          >
            <span className="max-w-32 text-xs font-semibold uppercase leading-5 tracking-[0.18em] text-sidebar-foreground/60">
              {placeholder.portrait}
            </span>
          </div>
        </div>
      )}

      <div className="mt-6">
        <p className="font-display text-3xl uppercase leading-none tracking-tight text-sidebar-foreground">
          {developer.title}
        </p>
        <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-sidebar-foreground/65">
          <MapPin aria-hidden="true" className="mt-1 size-4 shrink-0" />
          <span>{developer.location}</span>
        </p>
      </div>

      <nav aria-label="Contact links" className="mt-7">
        <ul className="grid gap-0.5">
          {developer.links.map((link) => (
            <ContactLinkItem
              key={`${link.label}-${link.href ?? "placeholder"}`}
              link={link}
              placeholder={placeholder.link}
            />
          ))}
        </ul>
      </nav>
    </header>
  );
}

function ContactLinkItem({
  link,
  placeholder,
}: {
  link: ContactLink;
  placeholder: string;
}) {
  const Icon = getContactIcon(link.label);
  const isExternal = link.href?.startsWith("http") ?? false;
  const label = link.label.toUpperCase();

  const baseClassName =
    "contact-link group inline-flex min-w-0 items-center gap-3 font-display text-base font-bold uppercase tracking-wide text-sidebar-foreground/75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

  if (!link.href) {
    return (
      <li>
        <span
          aria-label={`${link.label}: ${placeholder}`}
          className={`${baseClassName} cursor-not-allowed opacity-60`}
        >
          <Icon aria-hidden="true" className="size-4 shrink-0" />
          <span>{label}</span>
        </span>
      </li>
    );
  }

  const chars = label.split("");

  return (
    <li>
      <a
        className={baseClassName}
        href={link.href}
        rel={isExternal ? "noopener noreferrer" : undefined}
        target={isExternal ? "_blank" : undefined}
        aria-label={link.label}
      >
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        <span
          className="contact-link__wave"
          aria-hidden="true"
          style={{ "--char-count": chars.length } as React.CSSProperties}
        >
          {chars.map((char, i) => (
            <span
              className="contact-link__char"
              key={i}
              style={{ "--char-index": i } as React.CSSProperties}
            >
              <span className="contact-link__char-inner">
                <span>{char === " " ? "\u00A0" : char}</span>
                <span>{char === " " ? "\u00A0" : char}</span>
              </span>
            </span>
          ))}
        </span>
      </a>
    </li>
  );
}

function getContactIcon(label: string) {
  const normalizedLabel = label.toLowerCase();

  if (normalizedLabel.includes("mail") || normalizedLabel.includes("email")) {
    return Mail;
  }

  return Link2;
}

function SplitListSection({ items }: { items: SplitListItem[] }) {
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || items.length === 0) return;

    const measure = () => {
      const topHalf = list.querySelector<HTMLElement>(".metade.cima");
      const svg = list.querySelector<SVGSVGElement>(".metade.cima svg");
      const ctx = document.createElement("canvas").getContext("2d");
      if (!topHalf || !svg || !ctx) return;

      ctx.font = `800 100px ${getComputedStyle(svg).fontFamily}`;

      const longest =
        Math.max(...items.map((item) => ctx.measureText(item.label.toUpperCase()).width)) /
        100;

      const topStyles = getComputedStyle(topHalf);
      const width = list.clientWidth - 2 * parseFloat(topStyles.paddingLeft);
      const body = Math.min(120, Math.floor((width / Math.max(longest, 1)) * 0.98));
      const cap =
        ((ctx.measureText("H").actualBoundingBoxAscent || 70) / 100) * body;
      const half = Math.round(cap / 2 + Math.max(body * 0.16, 9));

      list.style.setProperty("--corpo", `${body}px`);
      list.style.setProperty("--cap", `${cap}px`);
      list.style.setProperty("--meia", `${half}px`);

      list.style.setProperty("--folga", "0px");

      const openedContent = list.querySelector<HTMLElement>("li.aberto .janela > *");
      list.style.setProperty("--subida", `${openedContent ? openedContent.offsetHeight / 2 : 0}px`);
    };

    measure();
    window.addEventListener("resize", measure);

    return () => {
      window.removeEventListener("resize", measure);
    };
  }, [items, openItemId]);

  return (
    <ul className={`skills ${openItemId ? "tem-aberto" : ""}`} ref={listRef}>
      {items.map((item) => {
        const panelId = `split-list-panel-${item.id}`;
        const isOpen = openItemId === item.id;
        const upper = item.label.toUpperCase();
        const toggle = () => {
          setOpenItemId((current) => (current === item.id ? null : item.id));
        };
        const handleRowClick = () => {
          toggle();
        };

        return (
          <li
            className={isOpen ? "aberto" : undefined}
            key={item.id}
            onClick={handleRowClick}
          >
            <button
              aria-controls={panelId}
              aria-expanded={isOpen}
              aria-label={`${isOpen ? "Collapse" : "Expand"} ${item.label}`}
              className="metade cima"
              type="button"
            >
              <svg aria-hidden="true">
                <text>{upper}</text>
              </svg>
            </button>

            <div
              className="descricao"
              id={panelId}
              role="region"
            >
              <div className="janela">{item.content}</div>
            </div>

            <div
              aria-hidden="true"
              className="metade baixo"
            >
              <svg>
                <text>{upper}</text>
              </svg>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function TechnologyBanner({ repositoryUrl }: { repositoryUrl?: string | null }) {
  return (
    <a
      className="group surface-light flex w-full items-center justify-between gap-6 border-y border-border py-5 text-sm font-semibold transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sidebar"
      href={repositoryUrl || DEFAULT_REPOSITORY_URL}
      rel="noopener noreferrer"
      target="_blank"
    >
      <span>Built with Kiro SDD + Next.js</span>
      <ArrowUpRight
        aria-hidden="true"
        className="size-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </a>
  );
}
