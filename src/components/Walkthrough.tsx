import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check, CircleAlert, Clock } from "lucide-react";
import { Logo, number } from "./brand";

type Tone = "working" | "attention" | "complete";

const statusIcon: Record<Tone, typeof Clock> = {
  working: Clock,
  attention: CircleAlert,
  complete: Check,
};

const steps: [string, string, string, string, string, Tone][] = [
  [
    "Tell us about the job.",
    "Send the address, a short description and any plans you already have.",
    "Request received",
    "Replace the downstairs heat pump. The new unit goes on the existing pad.",
    "We’ll check which office handles this address.",
    "working",
  ],
  [
    "We check the requirements.",
    "Margn identifies the jurisdiction and checks its application process. If something is missing, we’ll ask for it.",
    "Equipment details needed",
    "Which heat pump are you installing? The office needs the model number.",
    "Once we have that number, we can finish the application.",
    "attention",
  ],
  [
    "We prepare the paperwork.",
    "We put the packet together and coordinate submission. You stay in control of approvals, signatures and payments.",
    "Ready for your review",
    "The model number is in. Review the packet and sign the contractor section.",
    "We’ll coordinate filing once you authorize it.",
    "attention",
  ],
  [
    "We follow up.",
    "Margn tracks the review and brings you any questions. The issuing office decides whether and when to grant the permit.",
    "With the city",
    "The signed application is with the permit office. Nothing needed from you.",
    "We’ll check the status and let you know when it changes.",
    "working",
  ],
  [
    "Keep the result.",
    "When the office issues a permit, you can find it alongside the job.",
    "Permit issued",
    "Your mechanical permit is on file with the plans and application.",
    "Check the permit for conditions and inspection instructions.",
    "complete",
  ],
];
export default function Walkthrough() {
  const [i, set] = useState(0);
  const [, , status, body, next, tone] = steps[i];
  const StatusIcon = statusIcon[tone];
  const ref = useRef<HTMLElement>(null);
  const [visible, see] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => see(e.isIntersecting), {
      threshold: 0.35,
    });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);
  return (
    <section id="how" ref={ref} className={visible ? "playing" : ""}>
      <h2>
        From address
        <br />
        to answer.
      </h2>
      <div>
        {steps.map(([name, details], j) => (
          <div className="howRow" key={j}>
            <button onClick={() => set(j)} aria-expanded={j === i}>
              <small>{number(j)}</small>
              {name}
              {i === j && <ArrowRight />}
            </button>
            {i === j && <p>{details}</p>}
            {i === j && (
              <span
                className="progress"
                key={i}
                onAnimationEnd={() => set((i + 1) % 5)}
              />
            )}
          </div>
        ))}
      </div>
      <div className="example">
        <div>
          <small>Example job · 0{i + 1} / 05</small>
          <Logo variant="symbol" />
        </div>
        <h3>18 Willow Lane</h3>
        <span className="jobScope">Heat pump replacement</span>
        <section aria-live="polite" key={i}>
          <h4 className={"status " + tone}>
            <StatusIcon size={17} aria-hidden="true" />
            {status}
          </h4>
          <p>{body}</p>
          <p>{next}</p>
        </section>
      </div>
    </section>
  );
}
