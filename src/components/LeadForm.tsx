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
  const field = (
    key: string,
    label: string,
    auto: string,
    placeholder: string,
  ) => (
    <label key={key}>
      {label}
      <input
        required
        type={key === "email" ? "email" : "text"}
        name={key}
        autoComplete={auto}
        placeholder={placeholder}
        maxLength={150}
        pattern=".*\S.*"
      />
    </label>
  );
  return (
    <dialog
      id="contact"
      ref={dialog}
      onClose={close}
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current?.close();
      }}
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
            <div className="formRow">
              {field("name", "Your name", "name", "Alex Rivera")}
              {field("email", "Work email", "email", "alex@riverahvac.com")}
            </div>
            {field(
              "company",
              "Company",
              "organization",
              "Rivera Heating & Cooling",
            )}
            <div className="formRow">
              {field("trade", "Trade", "off", "HVAC, Electrical, Plumbing…")}
              {field("area", "Service area", "off", "Austin, TX")}
            </div>
            <input hidden tabIndex={-1} autoComplete="off" name="fax" />
            <p className="formNote">
              We’ll use these details to contact you about permitting. This
              won’t file a permit.
            </p>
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
