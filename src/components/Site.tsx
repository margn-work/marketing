import { useState } from "react";
import { ArrowDown, ArrowUpRight, ArrowRight, Menu, X } from "lucide-react";
import { Logo, photo } from "./brand";
import LeadForm from "./LeadForm";

import Walkthrough from "./Walkthrough";
export default function Site() {
  const [open, toggle] = useState(false);
  const [contact, show] = useState(false);
  return (
    <>
      <header className="siteNav">
        <a href="#top" aria-label="Margn home">
          <Logo />
        </a>
        <nav className={open ? "expanded" : ""} onClick={() => toggle(false)}>
          <a href="#permits">Permitting</a>
          <a href="#how">How it works</a>
          <a href="#company">Company</a>
          <a href="#how">
            View demo <ArrowUpRight size={17} />
          </a>
        </nav>
        <a
          className="pill dark"
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            toggle(false);
            show(true);
          }}
        >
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
            <a
              className="pill sun"
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                toggle(false);
                show(true);
              }}
            >
              Get started <ArrowRight size={19} />
            </a>
          </div>
          <figure>
            <img
              fetchPriority="high"
              src={photo("study1")}
              alt="Contractor writing a job note at the truck"
            />
            <i />
            <i />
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
            <p>Permits are just the beginning.</p>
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
          <a
            className="pill dark"
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              toggle(false);
              show(true);
            }}
          >
            Get started <ArrowRight size={19} />
          </a>
        </section>
      </main>
      <footer>
        <Logo />
        <a href="#top">
          Back to top <ArrowUpRight size={17} />
        </a>
      </footer>
      {contact && <LeadForm close={() => show(false)} />}
    </>
  );
}
