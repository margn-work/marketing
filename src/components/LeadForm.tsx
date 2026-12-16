import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { track } from "@vercel/analytics";
export default function LeadForm({ close }: { close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, set] = useState("ready");
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === "sending") return;
    set("sending");
    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          Object.fromEntries(new FormData(event.currentTarget)),
        ),
      });
      if (!response.ok || !(await response.json()).ok) throw Error();
    } catch {
      set("error");
      return;
    }
    set("done");
    if (window.va) track("Lead submitted");
  }
  return (
    <dialog
      id="contact"
      ref={dialog}
      onClose={close}
      aria-labelledby="form-title"
    >
      <div className="dialogInner">
        <div className="dialogHead">
          <h2 id="form-title">
            {state === "done"
              ? "Thanks for reaching out."
              : "Tell us about your business."}
          </h2>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        {state === "done" ? (
          <p role="status">
            We’ll follow up by email about permitting in your area.
          </p>
        ) : (
          <form onSubmit={submit}>
            {[
              ["name", "Your name", "name"],
              ["email", "Work email", "email"],
              ["company", "Company", "organization"],
              ["trade", "Trade", "off"],
              ["area", "Service area (city and state)", "off"],
            ].map(([key, label, auto]) => (
              <label key={key}>
                {label}
                <input
                  required
                  type={key === "email" ? "email" : "text"}
                  name={key}
                  autoComplete={auto}
                  maxLength={150}
                  pattern=".*\S.*"
                />
              </label>
            ))}
            <input hidden tabIndex={-1} autoComplete="off" name="fax" />
            <small>
              We’ll use these details to contact you about permitting. This
              won’t file a permit.
            </small>
            {state === "error" && (
              <span role="alert">
                We couldn’t send your request. Your entries are still here.
                Please try again later.
              </span>
            )}
            <button className="pill dark" disabled={state === "sending"}>
              {state === "sending" ? "Sending…" : "Request a follow-up"}
            </button>
          </form>
        )}
      </div>
    </dialog>
  );
}
