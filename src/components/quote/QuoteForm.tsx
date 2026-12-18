"use client";

import { useId, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Button, ButtonAnchor } from "@/components/ui/Button";
import { Check } from "@/components/ui/Icons";
import { branches } from "@/content/locations";
import { services, type ServiceSlug } from "@/content/services";
import { decodeConfig, SHARE_PARAM } from "@/features/studio/lib/config";
import { summarize, summaryLines } from "@/features/studio/lib/summary";
import { getVehicle } from "@/features/studio/vehicles";
import { cn } from "@/lib/cn";
import { messengerLink, smsLink, telLink } from "@/lib/messenger";
import { buildQuoteMessage, type QuoteDetails } from "@/lib/quote";

interface QuoteFormProps {
  /**
   * True when the site has a delivery webhook configured. The form then sends
   * the request itself; otherwise it prepares a message for Messenger or SMS.
   */
  direct: boolean;
  /** Service to tick when the page is opened without a ?service= parameter. */
  initialService?: ServiceSlug;
}

type Stage = "form" | "sending" | "review" | "sent";
type Field = "name" | "phone" | "vehicle";

const subscribe = () => () => {};
const readSearch = () => window.location.search;
const readServerSearch = () => "";

const fieldClass =
  "block w-full border-0 border-b border-ink/25 bg-transparent px-0 py-3 text-[1.05rem] text-ink placeholder:text-steel/70 transition-colors duration-300 hover:border-ink/50 focus:border-electric focus:outline-none focus:ring-0 aria-[invalid=true]:border-[#b3261e]";

/**
 * Quotation request. Links from the Design Studio arrive with ?design= (a
 * shared configuration) and ?branch=; service pages add ?service=.
 */
export function QuoteForm({ direct, initialService }: QuoteFormProps) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const search = useSyncExternalStore(subscribe, readSearch, readServerSearch);

  const fromUrl = useMemo(() => {
    const params = new URLSearchParams(search);
    const encoded = params.get(SHARE_PARAM);
    const config = encoded ? decodeConfig(encoded) : null;
    const service = params.get("service");
    const branch = params.get("branch");
    return {
      design: config && encoded
        ? {
            lines: summaryLines(summarize(config, getVehicle(config.vehicle))),
            url: `${window.location.origin}/studio?${SHARE_PARAM}=${encoded}`,
            colour: config.paint.color,
          }
        : null,
      service: services.some((item) => item.slug === service) ? (service as ServiceSlug) : null,
      branch: branches.some((item) => item.slug === branch) ? branch : null,
    };
  }, [search]);

  const [stage, setStage] = useState<Stage>("form");
  const [values, setValues] = useState({ name: "", phone: "", vehicle: "", notes: "" });
  const [picked, setPicked] = useState<ServiceSlug[] | null>(null);
  const [branchChoice, setBranchChoice] = useState<string | null>(null);
  const [keepDesign, setKeepDesign] = useState(true);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  const [trap, setTrap] = useState("");

  const chosenServices = picked ?? (fromUrl.service ? [fromUrl.service] : initialService ? [initialService] : []);
  const branchSlug = branchChoice ?? fromUrl.branch ?? branches[0].slug;
  const branch = branches.find((item) => item.slug === branchSlug) ?? branches[0];
  const design = keepDesign ? fromUrl.design : null;

  const details: QuoteDetails = {
    ...values,
    services: chosenServices,
    branch: branch.slug,
    design: design ? { lines: design.lines, url: design.url } : undefined,
  };
  const message = buildQuoteMessage(details);

  const set = (field: keyof typeof values) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    if (field in errors) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const toggleService = (slug: ServiceSlug) =>
    setPicked(chosenServices.includes(slug) ? chosenServices.filter((item) => item !== slug) : [...chosenServices, slug]);

  const validate = () => {
    const next: Partial<Record<Field, string>> = {};
    if (values.name.trim().length < 2) next.name = "Enter your name.";
    if (values.phone.replace(/\D/g, "").length < 7) next.phone = "Enter a mobile number MSpeed can reach you on.";
    if (values.vehicle.trim().length < 2) next.vehicle = "Tell us the make and model of the car.";
    setErrors(next);
    const first = (Object.keys(next) as Field[])[0];
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return !first;
  };

  const finish = (next: Stage, text = "") => {
    setStage(next);
    setNotice(text);
    // Move focus to the result without letting the browser park it under the fixed header.
    requestAnimationFrame(() => {
      result.current?.focus({ preventScroll: true });
      result.current?.scrollIntoView({ block: "start" });
    });
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (stage === "sending" || !validate()) return;
    if (!direct) return finish("review");

    setStage("sending");
    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...details, website: trap }),
      });
      const body = (await response.json().catch(() => null)) as { delivered?: boolean } | null;
      if (response.ok && body?.delivered) return finish("sent");
      finish("review", "We could not send your request directly just now. You can still send it yourself below.");
    } catch {
      finish("review", "We could not send your request directly just now. You can still send it yourself below.");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setNotice("Copying is blocked in this browser. Select the message text and copy it manually.");
    }
  };

  if (stage === "sent") {
    return (
      <div ref={result} tabIndex={-1} role="status" className="scroll-mt-[calc(var(--header-h)+1.5rem)] border-t-2 border-electric bg-white p-7 outline-none sm:p-10">
        <p className="eyebrow flex items-center gap-2.5 text-electric">
          <Check size={14} /> Request sent
        </p>
        <h3 className="display mt-5 text-heading">Thank you, {values.name.trim().split(" ")[0]}.</h3>
        <p className="mt-5 max-w-[48ch] text-slate">
          Your request has gone to {branch.name}, with the number you gave ({values.phone.trim()}). If it is urgent, call {branch.phone.display}.
        </p>
      </div>
    );
  }

  if (stage === "review") {
    return (
      <div ref={result} tabIndex={-1} className="scroll-mt-[calc(var(--header-h)+1.5rem)] border-t-2 border-electric bg-white p-7 outline-none sm:p-10">
        <p className="eyebrow text-electric">One more step</p>
        <h3 className="display mt-5 text-heading">Your request is ready to send.</h3>
        <p className="mt-5 max-w-[52ch] text-slate">
          {branch.name} takes inquiries on Messenger and by phone. Send the message below as it is; nothing has been sent yet.
        </p>
        {notice ? (
          <p role="alert" className="mt-4 border-l-2 border-lane pl-4 text-sm text-slate">
            {notice}
          </p>
        ) : null}

        <pre className="mt-7 max-h-72 overflow-y-auto whitespace-pre-wrap break-words border border-ink/10 bg-pearl p-5 font-mono text-[0.8rem] leading-relaxed text-slate" data-lenis-prevent>
          {message}
        </pre>

        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonAnchor href={messengerLink(message, branch.messenger)} size="lg">
            Send on Messenger
          </ButtonAnchor>
          <Button variant="outline" size="lg" onClick={copy}>
            {copied ? "Copied" : "Copy message"}
          </Button>
        </div>
        <p className="mt-4 max-w-[56ch] text-sm text-steel">
          If Messenger opens without the text filled in, paste the copied message. You can also{" "}
          <a href={smsLink(branch.phone.e164, message)} className="link-line font-medium text-royal">
            send it as a text
          </a>{" "}
          or{" "}
          <a href={telLink(branch.phone.e164)} className="link-line font-medium text-royal">
            call {branch.phone.display}
          </a>
          .
        </p>
        <button type="button" onClick={() => finish("form")} className="link-line mt-8 text-sm font-semibold text-ink">
          Edit the request
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? "Message copied" : ""}
        </span>
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={onSubmit} noValidate aria-label="Request a quotation" className="flex scroll-mt-[calc(var(--header-h)+1.5rem)] flex-col gap-10">
      {design ? (
        <div className="flex items-start gap-5 border border-ink/10 bg-white p-5">
          <span aria-hidden="true" className="mt-1 size-9 shrink-0 rounded-full border border-ink/15" style={{ backgroundColor: design.colour }} />
          <div className="min-w-0 flex-1">
            <p className="eyebrow text-electric">Design Studio preview attached</p>
            <ul className="mt-3 space-y-1 text-sm text-slate">
              {design.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <button type="button" onClick={() => setKeepDesign(false)} className="link-line shrink-0 text-sm font-medium text-steel hover:text-ink">
            Remove
          </button>
        </div>
      ) : null}

      <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="eyebrow text-steel">
            Name
          </label>
          <input
            id={`${id}-name`}
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={80}
            value={values.name}
            onChange={set("name")}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? `${id}-name-error` : undefined}
            className={fieldClass}
          />
          {errors.name ? (
            <p id={`${id}-name-error`} className="mt-2 text-sm text-[#b3261e]">
              {errors.name}
            </p>
          ) : null}
        </div>
        <div>
          <label htmlFor={`${id}-phone`} className="eyebrow text-steel">
            Mobile number
          </label>
          <input
            id={`${id}-phone`}
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            maxLength={40}
            placeholder="09XX XXX XXXX"
            value={values.phone}
            onChange={set("phone")}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? `${id}-phone-error` : undefined}
            className={fieldClass}
          />
          {errors.phone ? (
            <p id={`${id}-phone-error`} className="mt-2 text-sm text-[#b3261e]">
              {errors.phone}
            </p>
          ) : null}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`${id}-vehicle`} className="eyebrow text-steel">
            Your car (make, model, year)
          </label>
          <input
            id={`${id}-vehicle`}
            name="vehicle"
            type="text"
            required
            maxLength={120}
            placeholder="e.g. Toyota Fortuner 2024"
            value={values.vehicle}
            onChange={set("vehicle")}
            aria-invalid={Boolean(errors.vehicle)}
            aria-describedby={errors.vehicle ? `${id}-vehicle-error` : undefined}
            className={fieldClass}
          />
          {errors.vehicle ? (
            <p id={`${id}-vehicle-error`} className="mt-2 text-sm text-[#b3261e]">
              {errors.vehicle}
            </p>
          ) : null}
        </div>
      </div>

      <fieldset>
        <legend className="eyebrow text-steel">Services you are interested in</legend>
        <div className="mt-4 flex flex-wrap gap-2">
          {services.map((service) => {
            const checked = chosenServices.includes(service.slug);
            return (
              <label
                key={service.slug}
                className={cn(
                  "flex h-11 cursor-pointer items-center gap-2.5 px-4 text-[0.9rem] font-medium transition-colors duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-electric",
                  checked ? "bg-royal text-white" : "bg-white text-ink shadow-[inset_0_0_0_1px_rgb(7_15_32/0.16)] hover:shadow-[inset_0_0_0_1px_rgb(7_15_32/0.5)]",
                )}
              >
                <input type="checkbox" name="services" value={service.slug} checked={checked} onChange={() => toggleService(service.slug)} className="sr-only" />
                {checked ? <Check size={13} /> : null}
                {service.shortName}
              </label>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-steel">Not sure yet? Leave this blank and describe the car below.</p>
      </fieldset>

      <fieldset>
        <legend className="eyebrow text-steel">Preferred branch</legend>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {branches.map((item) => {
            const checked = item.slug === branch.slug;
            return (
              <label
                key={item.slug}
                className={cn(
                  "flex cursor-pointer items-start gap-3.5 p-4 transition-shadow duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-electric",
                  checked ? "bg-white shadow-[inset_0_0_0_2px_var(--color-electric)]" : "bg-white shadow-[inset_0_0_0_1px_rgb(7_15_32/0.16)] hover:shadow-[inset_0_0_0_1px_rgb(7_15_32/0.5)]",
                )}
              >
                <input type="radio" name="branch" value={item.slug} checked={checked} onChange={() => setBranchChoice(item.slug)} className="sr-only" />
                <span
                  aria-hidden="true"
                  className={cn("mt-0.5 grid size-5 shrink-0 place-items-center border", checked ? "border-electric bg-electric text-white" : "border-ink/30")}
                >
                  {checked ? <Check size={12} /> : null}
                </span>
                <span>
                  <span className="wide block text-[0.9rem] font-bold uppercase leading-tight">{item.city}</span>
                  <span className="mt-1 block text-sm text-steel">{item.address[0]}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${id}-notes`} className="eyebrow text-steel">
          Anything else (optional)
        </label>
        <textarea
          id={`${id}-notes`}
          name="notes"
          rows={3}
          maxLength={800}
          placeholder="Colour of the car, when you can bring it in, what you want protected."
          value={values.notes}
          onChange={set("notes")}
          className={cn(fieldClass, "resize-y")}
        />
      </div>

      {/* Off-screen field that people never see; automated submissions tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[200vw] size-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(event) => setTrap(event.target.value)} />
        </label>
      </div>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <Button type="submit" size="lg" arrow disabled={stage === "sending"} className="sm:min-w-64">
          {stage === "sending" ? "Sending" : "Request a quote"}
        </Button>
        <p className="max-w-[44ch] text-sm text-steel">
          {direct
            ? "Your details are sent to MSpeed and used only to answer this request."
            : "Next, you will review a ready-made message and send it to MSpeed on Messenger. Nothing is stored by this site."}
        </p>
      </div>
    </form>
  );
}
