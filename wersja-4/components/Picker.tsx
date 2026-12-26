"use client";

/**
 * Zapytanie: klient wybiera usługi z listy i zostawia kontakt. Każdy wybór
 * zapala kropkę w szklanym znaku (zdarzenie `stage:picks`, stage/scene.ts).
 *
 * ⚠ Walidacja tutaj to wygoda. Prawdziwa jest w `app/api/contact/route.ts`.
 */

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { FIELD_LIMITS, HONEYPOT_FIELD, type ServiceValue } from "@/content/pages/contact";
import { INQUIRY } from "@/content/pages/inquiry";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

import "./picker.css";

export type ServiceGroup = { service: ServiceValue; title: string; short: string; items: { id: string; label: string }[] };
type Field = "name" | "phone" | "email" | "consent";
type Errors = Partial<Record<Field, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MESSAGE_MAX = 1500;
const digitCount = (value: string) => (value.match(/\d/g) ?? []).length;

export function Picker({ locale, groups }: { locale: Locale; groups: ServiceGroup[] }) {
  const t = INQUIRY[locale];
  const uid = useId();

  const [picked, setPicked] = useState<string[]>([]);
  /* Otwarty jest najwyżej jeden obszar. */
  const [area, setArea] = useState(0);
  const [values, setValues] = useState({ name: "", phone: "", email: "", message: "" });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const honeypot = useRef<HTMLInputElement>(null);
  const sentHeading = useRef<HTMLHeadingElement>(null);

  const add = (id: string) => setPicked((now) => (now.includes(id) ? now : [...now, id]));
  const remove = (id: string) => setPicked((now) => now.filter((item) => item !== id));

  useEffect(() => {
    dispatchEvent(new CustomEvent("stage:picks", { detail: picked.length }));
  }, [picked]);

  useEffect(() => {
    if (status === "sent") sentHeading.current?.focus();
  }, [status]);

  function edit(field: keyof typeof values, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFailure("");
    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
      /* „Podaj telefon albo e-mail" znika, gdy wypełnia się którekolwiek. */
      ...(field === "phone" || field === "email" ? { phone: undefined, email: undefined } : {}),
    }));
  }

  function validate(): Errors {
    const found: Errors = {};
    const phone = values.phone.trim();
    const email = values.email.trim();
    if (values.name.trim().length < FIELD_LIMITS.name.min) found.name = t.fields.name.error;
    if (!phone && !email) found.phone = t.eitherError;
    if (phone && digitCount(phone) < FIELD_LIMITS.phone.min) found.phone = t.fields.phone.error;
    if (email && !EMAIL_PATTERN.test(email)) found.email = t.fields.email.error;
    if (!consent) found.consent = t.consent.error;
    return found;
  }

  const all = groups.flatMap((group) => group.items.map((item) => ({ ...item, service: group.service })));
  const chosen = picked.flatMap((id) => all.find((item) => item.id === id) ?? []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const found = validate();
    setErrors(found);
    const first = (["name", "phone", "email", "consent"] as const).find((f) => found[f]);
    if (first) {
      setFailure(t.errors.validation);
      document.getElementById(`${uid}-${first}`)?.focus();
      return;
    }

    setStatus("sending");
    setFailure("");
    const list = chosen.length ? `${t.heading}: ${chosen.map((block) => block.label).join(", ")}` : "";
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          service: chosen[0]?.service ?? "inne",
          message: [list, values.message.trim()].filter(Boolean).join("\n\n"),
          consent,
          locale,
          [HONEYPOT_FIELD]: honeypot.current?.value ?? "",
        }),
      });
      if (!response.ok) {
        setStatus("idle");
        setFailure(response.status === 422 ? t.errors.validation : t.errors.server);
        return;
      }
      setStatus("sent");
    } catch {
      setStatus("idle");
      setFailure(t.errors.network);
    }
  }

  const describe = (field: Field) => ({
    id: `${uid}-${field}`,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${uid}-${field}-error` : undefined,
  });
  const error = (field: Field) =>
    errors[field] && (
      <span id={`${uid}-${field}-error`} className="field__error">
        {errors[field]}
      </span>
    );

  return (
    <div className="picker">
      <div role="group" aria-label={t.pitLabel}>
        {groups.map((group, index) => {
          const mine = group.items.filter((item) => picked.includes(item.id));
          const isOpen = area === index;
          return (
            <div key={group.service} className="area" data-open={isOpen || undefined}>
              <h3>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`${uid}-obszar-${index}`}
                  className="area__head"
                  onClick={() => setArea(isOpen ? -1 : index)}
                >
                  {tidy(group.title)}
                  <span className="area__sign" aria-hidden="true" />
                </button>
              </h3>
              <div className="fold" data-open={(!isOpen && mine.length > 0) || undefined}>
                <p className="area__picked">{mine.map((item) => item.label).join(", ")}</p>
              </div>
              <div id={`${uid}-obszar-${index}`} className="fold" data-open={isOpen || undefined} inert={!isOpen}>
                <div className="area__body">
                  <p>{tidy(group.short)}</p>
                  <ul className="area__items">
                    {group.items.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          aria-pressed={picked.includes(item.id)}
                          className="pick glass-chip"
                          onClick={() => (picked.includes(item.id) ? remove(item.id) : add(item.id))}
                        >
                          <svg viewBox="0 0 16 16" aria-hidden="true">
                            <path d="M3 8.5l3.2 3.2L13 4.8" />
                          </svg>
                          {item.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="panel glass">
        {status === "sent" ? (
          <div role="status">
            <h3 ref={sentHeading} tabIndex={-1} className="text-5xl outline-none">
              {t.sent.heading}
            </h3>
            <p className="mt-4 text-lg">
              {t.sent.body}
              <a href={`tel:${SITE.phoneRaw}`} className="link font-semibold whitespace-nowrap">
                {SITE.phone}
              </a>
            </p>
            <button
              type="button"
              className="btn fill mt-7"
              onClick={() => {
                setPicked([]);
                setValues((prev) => ({ ...prev, message: "" }));
                setStatus("idle");
              }}
            >
              {t.sent.again}
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h3 className="text-4xl">{t.heading}</h3>
            <p className="panel__picked" aria-live="polite">
              {chosen.length === 0 ? t.empty : chosen.map((block) => block.label).join(", ")}
            </p>

            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label htmlFor={`${uid}-hp`}>Nazwa firmy (nie wypełniaj)</label>
              <input
                ref={honeypot}
                id={`${uid}-hp`}
                name={HONEYPOT_FIELD}
                type="text"
                tabIndex={-1}
                autoComplete="off"
                defaultValue=""
              />
            </div>

            <div className="fields">
              <div className="field field--wide">
                <label htmlFor={`${uid}-name`}>{t.fields.name.label}</label>
                <input
                  className="glass-well"
                  {...describe("name")}
                  type="text"
                  required
                  autoComplete="name"
                  maxLength={FIELD_LIMITS.name.max}
                  value={values.name}
                  onChange={(e) => edit("name", e.target.value)}
                />
                {error("name")}
              </div>
              <div className="field">
                <label htmlFor={`${uid}-phone`}>{t.fields.phone.label}</label>
                <input
                  className="glass-well"
                  {...describe("phone")}
                  type="tel"
                  autoComplete="tel"
                  maxLength={FIELD_LIMITS.phone.max}
                  value={values.phone}
                  onChange={(e) => edit("phone", e.target.value)}
                />
                {error("phone")}
              </div>
              <div className="field">
                <label htmlFor={`${uid}-email`}>{t.fields.email.label}</label>
                <input
                  className="glass-well"
                  {...describe("email")}
                  type="email"
                  autoComplete="email"
                  maxLength={FIELD_LIMITS.email.max}
                  value={values.email}
                  onChange={(e) => edit("email", e.target.value)}
                />
                {error("email")}
              </div>
              <p className="field--wide -mt-2 text-sm">{t.eitherHint}</p>
              <div className="field field--wide">
                <label htmlFor={`${uid}-message`}>{t.fields.message.label}</label>
                <textarea
                  className="glass-well"
                  id={`${uid}-message`}
                  rows={2}
                  maxLength={MESSAGE_MAX}
                  value={values.message}
                  placeholder={t.fields.message.placeholder}
                  onChange={(e) => edit("message", e.target.value)}
                />
              </div>
              <div className="field--wide">
                <div className="flex gap-3">
                  <input
                    {...describe("consent")}
                    type="checkbox"
                    required
                    checked={consent}
                    onChange={(e) => {
                      setConsent(e.target.checked);
                      setErrors((prev) => ({ ...prev, consent: undefined }));
                    }}
                    className="mt-0.5 size-6 shrink-0 accent-voltage"
                  />
                  <label htmlFor={`${uid}-consent`} className="text-xs leading-normal">
                    {t.consent.before}
                    <Link href={publicPath(locale, ["polityka-prywatnosci"])} className="underline">
                      {t.consent.linkText}
                    </Link>
                    {t.consent.after}
                  </label>
                </div>
                {error("consent")}
              </div>
              <button type="submit" disabled={status === "sending"} className="btn btn--live fill field--wide">
                {status === "sending" ? t.submitting : t.submit}
              </button>
              <p role="status" aria-live="polite" className="field--wide font-semibold empty:hidden">
                {failure}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
