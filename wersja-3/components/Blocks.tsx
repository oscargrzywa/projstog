"use client";

/**
 * Usługi jako klocki. Klient wrzuca je do dymka z zapytaniem i wysyła.
 *
 * Klocki to zwykłe przyciski w HTML-u: bez JS i przy ograniczonym ruchu
 * leżą w rzędach. Fizyka (matter-js, ładowana, gdy sekcja się zbliża) tylko
 * przesuwa te same przyciski, więc klawiatura i czytnik działają bez zmian.
 * Myszą można klockiem rzucić, palcem wystarczy stuknąć.
 *
 * ⚠ Walidacja tutaj to wygoda. Prawdziwa jest w `app/api/contact/route.ts`.
 */

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import type { PitHandle } from "@/components/pit";
import { FIELD_LIMITS, HONEYPOT_FIELD, type ServiceValue } from "@/content/pages/contact";
import { INQUIRY } from "@/content/pages/inquiry";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";

import "./blocks.css";

export type Block = { id: string; label: string; service: ServiceValue };
type Field = "name" | "phone" | "email" | "consent";
type Errors = Partial<Record<Field, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MESSAGE_MAX = 1500;
const digitCount = (value: string) => (value.match(/\d/g) ?? []).length;

export function Blocks({ locale, blocks }: { locale: Locale; blocks: Block[] }) {
  const t = INQUIRY[locale];
  const uid = useId();

  const [picked, setPicked] = useState<string[]>([]);
  const [values, setValues] = useState({ name: "", phone: "", email: "", message: "" });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [over, setOver] = useState(false);

  const pit = useRef<HTMLDivElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  const physics = useRef<PitHandle | null>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const sentHeading = useRef<HTMLHeadingElement>(null);

  const add = (id: string) => setPicked((now) => (now.includes(id) ? now : [...now, id]));
  const remove = (id: string) => setPicked((now) => now.filter((item) => item !== id));

  useEffect(() => {
    const node = pit.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false;
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        Promise.all([import("./pit"), document.fonts.ready])
          .then(([{ mountPit }]) => {
            if (gone || !tray.current) return;
            physics.current = mountPit(node, tray.current, { onDrop: add, onOver: setOver });
          })
          .catch(() => {});
      },
      { rootMargin: "0px 0px -15% 0px" }
    );
    near.observe(node);
    return () => {
      gone = true;
      near.disconnect();
      physics.current?.dispose();
      physics.current = null;
    };
  }, []);

  useEffect(() => physics.current?.sync(picked), [picked]);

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

  const chosen = picked.flatMap((id) => blocks.find((block) => block.id === id) ?? []);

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
    <div className="blocks">
      <div ref={pit} className="pit" role="group" aria-label={t.pitLabel}>
        {blocks.map((block) => (
          <button
            key={block.id}
            type="button"
            data-id={block.id}
            data-service={block.service}
            data-picked={picked.includes(block.id)}
            aria-pressed={picked.includes(block.id)}
            className="block-piece tall"
            onClick={() => (picked.includes(block.id) ? remove(block.id) : add(block.id))}
          >
            {block.label}
          </button>
        ))}
      </div>

      <div ref={tray} className="bubble tray" data-over={over}>
        {status === "sent" ? (
          <div role="status">
            <h3 ref={sentHeading} tabIndex={-1} className="text-5xl outline-none">
              {t.sent.heading}
            </h3>
            <p className="mt-4 text-lg">
              {t.sent.body}
              <a href={`tel:${SITE.phoneRaw}`} className="link font-bold whitespace-nowrap">
                {SITE.phone}
              </a>
            </p>
            <button
              type="button"
              className="btn mt-7"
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
            <div className="tray__slot" aria-live="polite">
              {chosen.length === 0 ? (
                <p>{t.empty}</p>
              ) : (
                <ul>
                  {chosen.map((block) => (
                    <li key={block.id}>
                      <button
                        type="button"
                        data-service={block.service}
                        className="tray__piece tall"
                        aria-label={`${t.remove}: ${block.label}`}
                        onClick={() => remove(block.id)}
                      >
                        {block.label}
                        <svg viewBox="0 0 16 16" aria-hidden="true">
                          <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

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
                    className="mt-0.5 size-6 shrink-0 accent-ink"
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
              <button type="submit" disabled={status === "sending"} className="btn field--wide">
                {status === "sending" ? t.submitting : t.submit}
              </button>
              <p role="status" aria-live="polite" className="field--wide font-bold empty:hidden">
                {failure}
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
