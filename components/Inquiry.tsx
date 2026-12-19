"use client";

/**
 * Konfigurator zapytania — zastępuje formularz kontaktowy.
 *
 * Trzy krótkie pytania z gotowymi odpowiedziami i na końcu dane kontaktowe.
 * Udzielone odpowiedzi zostają u góry dymka; kliknięcie wraca do pytania.
 * Wszystko składa się na jedną wiadomość do `app/api/contact`.
 *
 * Ruch: przy zmianie pytania trzy kropki z logo „piszą" przez chwilę i
 * odsłaniają następne (inquiry.css). Czysty CSS, opacity i transform.
 *
 * ⚠ Walidacja tutaj to wygoda. Prawdziwa jest w `app/api/contact/route.ts`.
 */

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { FIELD_LIMITS, HONEYPOT_FIELD } from "@/content/pages/contact";
import { INQUIRY } from "@/content/pages/inquiry";
import { SITE } from "@/content/site";
import { publicPath, type Locale } from "@/lib/routes";

import "./inquiry.css";

type Step = "need" | "detail" | "when" | "contact";
type Field = "name" | "phone" | "email" | "consent";
type Errors = Partial<Record<Field, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MESSAGE_MAX = 1500;

const digitCount = (value: string) => (value.match(/\d/g) ?? []).length;

export function Inquiry({ locale }: { locale: Locale }) {
  const t = INQUIRY[locale];
  const uid = useId();

  const [step, setStep] = useState<Step>("need");
  const [needId, setNeedId] = useState("");
  const [detail, setDetail] = useState("");
  const [when, setWhen] = useState("");

  const [values, setValues] = useState({ name: "", phone: "", email: "", message: "" });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  const honeypot = useRef<HTMLInputElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  /* Skąd wylatuje wybrana odpowiedź (patrz efekt niżej). */
  const picked = useRef<DOMRect | null>(null);

  /* Po zmianie pytania fokus idzie na jego treść — czytnik ekranu czyta
     nowe pytanie, a Tab trafia w pierwszą odpowiedź. Nie przy wejściu
     na stronę, stąd `moved`. */
  useEffect(() => {
    const heading = title.current;
    if (!moved.current || !heading) return;
    heading.focus({ preventScroll: true });

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* Kliknięta odpowiedź przelatuje ze swojego miejsca na listę u góry,
       jak wysłana wiadomość. Sam transform, liczy go kompozytor. */
    const from = picked.current;
    picked.current = null;
    const sent = heading
      .closest(".inquiry")
      ?.querySelector<HTMLElement>(".inquiry__answers li:last-child button");
    if (from && sent && !still) {
      const to = sent.getBoundingClientRect();
      sent.animate(
        [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }],
        { duration: 520, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
      );
    }

    /* Telefon: po wyborze z dołu długiej listy góra dymka bywa ponad
       ekranem. Wtedy — i tylko wtedy — strona podjeżdża do niego. */
    const bubble = heading.closest(".inquiry");
    const first = bubble?.querySelector(".inquiry__answers") ?? heading;
    if (first.getBoundingClientRect().top < 84) {
      bubble?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
    }
  }, [step, status]);

  const need = t.needs.find((item) => item.id === needId);
  const steps: Step[] =
    need && !need.detail ? ["need", "when", "contact"] : ["need", "detail", "when", "contact"];
  const index = steps.indexOf(step);

  function go(next: Step) {
    moved.current = true;
    setFailure("");
    setStep(next);
  }

  function pick(key: string) {
    if (step === "need") {
      if (key !== needId) setDetail("");
      setNeedId(key);
      go(t.needs.find((item) => item.id === key)?.detail ? "detail" : "when");
    } else if (step === "detail") {
      setDetail(key);
      go("when");
    } else {
      setWhen(key);
      go("contact");
    }
  }

  const answers = [
    { step: "need" as const, question: t.needQuestion, answer: need?.label ?? "" },
    { step: "detail" as const, question: need?.detail?.question ?? "", answer: detail },
    { step: "when" as const, question: t.when.question, answer: when },
  ].filter((item) => item.answer && steps.indexOf(item.step) < index);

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

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending" || !need) return;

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

    const summary = answers.map((item) => `${item.question} ${item.answer}`).join("\n");
    const message = [summary, values.message.trim()].filter(Boolean).join("\n\n");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          service: need.service,
          message,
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
      moved.current = true;
      setStatus("sent");
    } catch {
      setStatus("idle");
      setFailure(t.errors.network);
    }
  }

  function restart() {
    setNeedId("");
    setDetail("");
    setWhen("");
    setValues((prev) => ({ ...prev, message: "" }));
    setStatus("idle");
    go("need");
  }

  if (status === "sent") {
    return (
      <div className="bubble bubble--green bubble--pop inquiry">
        <div className="inquiry__step" key="sent">
          <h2 ref={title} tabIndex={-1} className="text-4xl">
            {t.sent.heading}
          </h2>
          <p className="mt-4 leading-relaxed">
            {t.sent.body}
            <a href={`tel:${SITE.phoneRaw}`} className="font-semibold whitespace-nowrap underline">
              {SITE.phone}
            </a>
          </p>
          <button type="button" onClick={restart} className="inquiry__option fill mt-8">
            {t.sent.again}
          </button>
        </div>
      </div>
    );
  }

  const choices =
    step === "need"
      ? {
          question: t.needQuestion,
          options: t.needs.map((item) => ({ key: item.id, label: item.label })),
          current: needId,
        }
      : step === "detail" && need?.detail
        ? {
            question: need.detail.question,
            options: need.detail.options.map((o) => ({ key: o, label: o })),
            current: detail,
          }
        : step === "when"
          ? {
              question: t.when.question,
              options: t.when.options.map((o) => ({ key: o, label: o })),
              current: when,
            }
          : null;

  const errorId = (field: Field) => `${uid}-${field}-error`;
  const describe = (field: Field) => ({
    id: `${uid}-${field}`,
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": errors[field] ? errorId(field) : undefined,
  });
  const error = (field: Field) =>
    errors[field] && (
      <span id={errorId(field)} className="inquiry__error">
        {errors[field]}
      </span>
    );

  return (
    <div className="bubble bubble--pop inquiry">
      {answers.length > 0 && (
        <ul className="inquiry__answers">
          {answers.map((item) => (
            <li key={item.step}>
              <button
                type="button"
                onClick={() => go(item.step)}
                aria-label={`${item.question} ${item.answer}, ${t.change}`}
              >
                {item.answer}
                <span aria-hidden="true">{t.change}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* `key` odtwarza krok od nowa, więc animacja wejścia rusza sama. */}
      <div className="inquiry__step" key={step}>
        <span className="inquiry__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>

        <p className="text-sm tabular">
          {t.progress.replace("{n}", String(index + 1)).replace("{total}", String(steps.length))}
        </p>
        <h2 ref={title} tabIndex={-1} className="mt-1 text-4xl">
          {choices ? choices.question : t.contactQuestion}
        </h2>

        {choices ? (
          <ul className="inquiry__options">
            {choices.options.map((option) => (
              <li key={option.key}>
                <button
                  type="button"
                  onClick={(event) => {
                    picked.current = event.currentTarget.getBoundingClientRect();
                    pick(option.key);
                  }}
                  aria-current={choices.current === option.key ? "true" : undefined}
                  className="inquiry__option fill"
                >
                  {option.label}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          /* `noValidate`: komunikaty pokazujemy własne, w języku strony. */
          <form onSubmit={submit} noValidate className="inquiry__form">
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

            <div className="inquiry__field inquiry__field--wide">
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

            <div className="inquiry__field">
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

            <div className="inquiry__field">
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

            <p className="inquiry__field--wide -mt-2 text-sm">{t.eitherHint}</p>

            <div className="inquiry__field inquiry__field--wide">
              <label htmlFor={`${uid}-message`}>{t.fields.message.label}</label>
              <textarea
                id={`${uid}-message`}
                rows={3}
                maxLength={MESSAGE_MAX}
                value={values.message}
                placeholder={t.fields.message.placeholder}
                onChange={(e) => edit("message", e.target.value)}
              />
            </div>

            <div className="inquiry__field--wide">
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
                  className="mt-0.5 size-5 shrink-0 accent-obsydian"
                />
                <label htmlFor={`${uid}-consent`} className="text-xs leading-relaxed">
                  {t.consent.before}
                  <Link href={publicPath(locale, ["polityka-prywatnosci"])} className="underline">
                    {t.consent.linkText}
                  </Link>
                  {t.consent.after}
                </label>
              </div>
              {error("consent")}
            </div>

            <button
              type="submit"
              disabled={status === "sending"}
              className="inquiry__submit fill inquiry__field--wide"
            >
              {status === "sending" ? t.submitting : t.submit}
            </button>
          </form>
        )}

        <p role="status" aria-live="polite" className="inquiry__failure">
          {failure}
        </p>
      </div>
    </div>
  );
}
