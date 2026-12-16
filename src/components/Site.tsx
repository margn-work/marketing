import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  BatteryFull,
  Menu,
  Signal,
  Wifi,
  X,
} from "lucide-react";
import { Logo, photo } from "./brand";
import LeadForm from "./LeadForm";

import Walkthrough from "./Walkthrough";

export default function Site() {
  const [open, toggle] = useState(false);
  const [contact, show] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) toggle(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);
  const openContact = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    toggle(false);
    show(true);
  };
  return (
    <>
      <header className="siteNav" ref={headerRef}>
        <a href="#top" aria-label="Margn home">
          <Logo />
        </a>
        <nav className={open ? "expanded" : ""} onClick={() => toggle(false)}>
          <a href="#permits">Permitting</a>
          <a href="#how">How it works</a>
          <a href="#company">Company</a>
        </nav>
        <a className="pill dark" href="#contact" onClick={openContact}>
          Get started
        </a>
        <button
          aria-label="Navigation"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <main id="top">
        <section className="lead">
          <div>
            <h1>
              Permits off
              <br />
              your plate.
            </h1>
            <p>
              Send us the job. Margn checks local requirements, prepares the
              application and follows up with the permit office.
            </p>
            <a className="pill sun" href="#contact" onClick={openContact}>
              Get started <ArrowRight size={19} />
            </a>
          </div>
          <figure className="stage">
            <img className="backdrop" src="/product/backdrop.webp" alt="" />
            <a
              className="desk"
              href="#how"
              aria-label="Explore the product"
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty(
                  "--x",
                  e.clientX - r.left + "px",
                );
                e.currentTarget.style.setProperty(
                  "--y",
                  e.clientY - r.top + "px",
                );
              }}
            >
              <img
                fetchPriority="high"
                src="/product/desktop.webp"
                width={2576}
                height={1319}
                alt="Margn on desktop: describing the scope of work for a new permit"
              />
              <span className="lens" />
              <span className="explore">
                See how it works <ArrowRight size={18} />
              </span>
            </a>
            <div className="phone">
              <div className="statusBar" aria-hidden>
                <b>9:41</b>
                <Signal size={14} />
                <Wifi size={14} />
                <BatteryFull size={18} />
              </div>
              <img
                src="/product/mobile.webp"
                width={598}
                height={1302}
                alt="Margn on a phone: describing the scope of work for a new permit"
              />
            </div>
          </figure>
        </section>
        <section id="permits">
          <img
            src={photo("study2")}
            alt="Service van parked in the last of the daylight"
          />
          <div>
            <h2>There’s a second shift after the last call.</h2>
            <p>
              Is it the county or the city? Did they get the plans? Who’s
              checking tomorrow?
            </p>
            <p>
              Those calls and forms eat into the next job, or the evening. Hand
              the follow-up to Margn. We’ll come back to you when we need
              something only you can give us.
            </p>
            <a href="#how">
              Follow a job <ArrowDown size={18} />
            </a>
          </div>
        </section>
        <Walkthrough />
        <section id="company">
          <div>
            <Logo variant="symbol" style="gold" />
            <h2>One place to hand off the office work.</h2>
            <p>
              We’re building an autonomous back office for service businesses.
              The idea is simple. Tell Margn what needs doing, then get on with
              your day.
            </p>
          </div>
          <img
            loading="lazy"
            src={photo("study0")}
            alt="Conduits turning together across a workshop wall"
          />
        </section>
        <section className="closing">
          <h2>
            Room for the rest
            <br />
            of your day.
          </h2>
          <a className="pill dark" href="#contact" onClick={openContact}>
            Get started <ArrowRight size={19} />
          </a>
        </section>
      </main>
      <footer className="siteFooter">
        <div className="footerGrid">
          <div className="footerBrand">
            <a href="#top" aria-label="Margn home">
              <Logo style="night" />
            </a>
            <p>Permit paperwork and follow-up for service businesses.</p>
          </div>
          <div className="footerCol">
            <small>Site</small>
            <ul>
              <li>
                <a href="#permits">Permitting</a>
              </li>
              <li>
                <a href="#how">How it works</a>
              </li>
              <li>
                <a href="#company">Company</a>
              </li>
            </ul>
          </div>
          <div className="footerCol">
            <small>Start</small>
            <p className="footerNote">
              Start with one address. We’ll check what’s required and take it
              from there.
            </p>
            <a className="footerCta" href="#contact" onClick={openContact}>
              Request a follow-up <ArrowRight size={16} />
            </a>
          </div>
        </div>
        <div className="footerMeta">
          <small>© {new Date().getFullYear()} Margn</small>
          <small>margn.work</small>
        </div>
      </footer>
      {contact && <LeadForm close={() => show(false)} />}
    </>
  );
}
