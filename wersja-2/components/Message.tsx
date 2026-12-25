"use client";

/**
 * Zapytanie jako zdanie. Klient zmienia wyróżnione kawałki, widzi gotową
 * wiadomość i wysyła ją jednym formularzem.
 *
 * Każdy kawałek to natywny <select> położony na widocznym tekście: działa
 * z klawiatury, z czytnikiem i z systemową listą na telefonie, a szerokość
 * bierze z wybranego tekstu, nie z najdłuższej opcji.
 *
 * ⚠ Walidacja tutaj to wygoda. Prawdziwa jest w `app/api/contact/route.ts`.
 */

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { FIELD_LIMITS, HONEYPOT_FIELD } from "@/content/pages/contact";
import { INQUIRY } from "@/content/pages/inquiry";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";
import { tidy } from "@/lib/typography";

import "./message.css";

type Field = "name" | "phone" | "email" | "consent";
type Errors = Partial<Record<Field, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MESSAGE_MAX = 1500;

const digitCount = (value: string) => (value.match(/\d/g) ?? []).length;

function Blank({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: { value: string; text: string }[];
  onChange: (value: string) => void;
}) {
  const text = options.find((option) => option.value === value)?.text;
  return (
    /* Kropka trzyma się pola, żeby nie spadła na początek wiersza. */
    <span className="blank-end">
    <span className="blank">
      {/* `key` odtwarza wejście nowego tekstu po każdej zmianie. */}
      <span key={value} className="blank__text" aria-hidden="true">
        {text}
      </span>
      <svg viewBox="0 0 16 16" className="blank__caret" aria-hidden="true">
        <path d="M3 6l5 5 5-5" />
      </svg>
      <select aria-label={label} value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.text}
          </option>
        ))}
      </select>
    </span>
    .
    </span>
  );
}

const asOptions = (options: string[]) =>
  options.map((text, index) => ({ value: String(index), text }));

export function Message({ locale }: { locale: Locale }) {
  const t = INQUIRY[locale];
  const uid = useId();

  const [needId, setNeedId] = useState(t.needs[0].id);
  const [detail, setDetail] = useState("0");
  const [when, setWhen] = useState("1");
  const [open, setOpen] = useState(false);

  const [values, setValues] = useState({ name: "", phone: "", email: "", message: "" });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const honeypot = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  /* Po otwarciu formularza i po wysłaniu fokus idzie na nowy nagłówek. */
  useEffect(() => {
    if (open || status === "sent") heading.current?.focus({ preventScroll: status !== "sent" });
  }, [open, status]);

  const need = t.needs.find((item) => item.id === needId) ?? t.needs[0];

  /** Zdanie dokładnie takie, jak na ekranie — idzie do maila. */
  const sentence = [
    `${t.need.before} ${need.label}.`,
    need.detail && `${need.detail.before} ${need.detail.options[Number(detail)]}.`.trim(),
    `${t.when.before} ${t.when.options[Number(when)]}.`,
  ]
    .filter(Boolean)
    .join(" ");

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

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          service: need.service,
          message: [sentence, values.message.trim()].filter(Boolean).join("\n\n"),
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

  if (status === "sent") {
    return (
      <div className="message">
        <div className="bubble bubble--green message__bubble">
          <p className="message__sentence message__sentence--sent">{tidy(sentence)}</p>
        </div>
        {/* Odpowiedź przychodzi z drugiej strony i w kolorze kości. */}
        <div className="message__reply">
          <h2 ref={heading} tabIndex={-1} className="text-4xl">
            {t.sent.heading}
          </h2>
          <p className="mt-3">
            {t.sent.body}
            <a href={`tel:${SITE.phoneRaw}`} className="font-semibold whitespace-nowrap underline">
              {SITE.phone}
            </a>
          </p>
          <button
            type="button"
            className="btn btn--ink-line fill mt-6"
            onClick={() => {
              setValues((prev) => ({ ...prev, message: "" }));
              setOpen(false);
              setStatus("idle");
            }}
          >
            {t.sent.again}
          </button>
        </div>
      </div>
    );
  }

  const describe = (field: Field) => ({
    id: `${uid}-${field}`,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? `${uid}-${field}-error` : undefined,
  });
  const error = (field: Field) =>
    errors[field] && (
      <span id={`${uid}-${field}-error`} className="message__error">
        {errors[field]}
      </span>
    );

  return (
    <div className="message">
      <div className="bubble bubble--green message__bubble" data-open={open}>
        <div className="message__sentence">
          {t.need.before}{" "}
          <Blank
            label={t.need.label}
            value={needId}
            options={t.needs.map((item) => ({ value: item.id, text: item.label }))}
            onChange={(value) => {
              setNeedId(value);
              setDetail("0");
            }}
          />{" "}
          {need.detail && (
            <>
              {need.detail.before}{" "}
              <Blank
                key={need.id}
                label={need.detail.label}
                value={detail}
                options={asOptions(need.detail.options)}
                onChange={setDetail}
              />{" "}
            </>
          )}
          {t.when.before}{" "}
          <Blank
            label={t.when.label}
            value={when}
            options={asOptions(t.when.options)}
            onChange={setWhen}
          />
        </div>

        {!open ? (
          <button type="button" className="btn btn--ink fill message__next" onClick={() => setOpen(true)}>
            {t.next}
          </button>
        ) : (
          /* `noValidate`: komunikaty pokazujemy własne, w języku strony. */
          <form onSubmit={submit} noValidate className="message__form">
            <div className="message__intro">
              <h2 ref={heading} tabIndex={-1} className="text-3xl">
                {t.contactQuestion}
              </h2>
              <p className="mt-2">{t.eitherHint}</p>
            </div>

            <div className="message__fields">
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

              <div className="message__field">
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
              <div className="message__field">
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
              <div className="message__field">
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
              <div className="message__field message__field--wide">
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

              <div className="message__field--wide">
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
                    className="mt-0.5 size-6 shrink-0 accent-obsydian"
                  />
                  <label htmlFor={`${uid}-consent`} className="max-w-[70ch] text-sm leading-relaxed">
                    {t.consent.before}
                    <Link href={publicPath(locale, ["polityka-prywatnosci"])} className="underline">
                      {t.consent.linkText}
                    </Link>
                    {t.consent.after}
                  </label>
                </div>
                {error("consent")}
              </div>

              <div className="message__field--wide flex flex-wrap items-center gap-x-6 gap-y-3">
                <button type="submit" disabled={status === "sending"} className="btn btn--ink fill">
                  {status === "sending" ? t.submitting : t.submit}
                </button>
                <p role="status" aria-live="polite" className="font-semibold">
                  {failure}
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
