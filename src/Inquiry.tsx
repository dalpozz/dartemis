import { useMemo, useState, type FormEvent } from "react";
import { copy, type Language } from "./i18n";
import { hostEmail, HOUSE, addDays, nightsBetween, seasonFor, todayISO } from "./stay";

type Fields = {
  name: string;
  email: string;
  arrival: string;
  departure: string;
  guests: string;
  message: string;
};

type Errors = Partial<Record<keyof Fields, string>>;

const EMPTY: Fields = {
  name: "",
  email: "",
  arrival: "",
  departure: "",
  guests: "2",
  message: "",
};

function validate(fields: Fields, language: Language): Errors {
  const t = copy[language];
  const errors: Errors = {};
  if (fields.name.trim().length < 2) errors.name = t.errors.name;

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
    errors.email = t.errors.email;
  }

  if (!fields.arrival) errors.arrival = t.errors.arrival;

  const nights = nightsBetween(fields.arrival, fields.departure);
  const season = seasonFor(fields.arrival);
  if (!fields.departure || nights === null) {
    errors.departure = t.errors.departure;
  } else if (season && nights < season.minimum) {
    errors.departure = t.errors.minimum(season.minimum);
  }

  const guests = Number(fields.guests);
  if (!Number.isInteger(guests) || guests < 1 || guests > HOUSE.sleeps) {
    errors.guests = t.errors.guests(HOUSE.sleeps);
  }

  return errors;
}

function mailBody(fields: Fields, nights: number, rate: string, language: Language): string {
  const t = copy[language];
  const displayRate = rate === "On request" ? t.onRequest : rate;
  const lines = [
    t.mailGreeting,
    "",
    language === "en" ? "I would like to ask about Villa Dartemis." : "Vorrei chiedere informazioni su Villa Dartemis.",
    "",
    `${t.mailLabels[0]}: ${fields.name.trim()}`,
    `${t.mailLabels[1]}: ${fields.email.trim()}`,
    `${t.mailLabels[2]}: ${fields.arrival}`,
    `${t.mailLabels[3]}: ${fields.departure}`,
    `${t.mailLabels[4]}: ${nights}`,
    `${t.mailLabels[5]}: ${fields.guests}`,
    `${t.mailLabels[6]}: ${displayRate} ${t.weekly}`,
    "",
    fields.message.trim() || t.noNote,
  ];
  return lines.join("\n");
}

export default function Inquiry({ language }: { language: Language }) {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const t = copy[language];

  const today = todayISO();
  const nights = nightsBetween(fields.arrival, fields.departure);
  const season = seasonFor(fields.arrival);
  const departureMin = fields.arrival ? addDays(fields.arrival, 1) : today;

  const summary = useMemo(() => {
    if (!season || nights === null) return null;
    return { nights, rate: season.rate, minimum: season.minimum };
  }, [nights, season]);

  function update<K extends keyof Fields>(key: K, value: Fields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setSent(false);
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate(fields, language);
    setErrors(next);
    if (Object.values(next).some(Boolean) || !summary) return;

    const subject = `${t.mailSubject}, ${fields.arrival} to ${fields.departure}`;
    const href = `mailto:${hostEmail()}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      mailBody(fields, summary.nights, summary.rate, language),
    )}`;
    window.location.href = href;
    setSent(true);
  }

  const displayRate = summary?.rate === "On request" ? t.onRequest : summary?.rate;

  return (
    <section id="inquire" className="inquire">
      <div className="inquire-copy">
        <p className="kicker">{t.inquireKicker}</p>
        <h2>{t.inquireTitle}</h2>
        <p>{t.inquireIntro}</p>
        <dl className="facts">
          <div>
            <dt>{t.facts[0]}</dt>
            <dd>{t.facts[3]}</dd>
          </div>
          <div>
            <dt>{t.facts[1]}</dt>
            <dd>{t.facts[4]}</dd>
          </div>
          <div>
            <dt>{t.facts[2]}</dt>
            <dd>{t.facts[5]}</dd>
          </div>
        </dl>
      </div>

      <form className="letter" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">{t.fields[0]}</label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            value={fields.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            onChange={(event) => update("name", event.target.value)}
          />
          {errors.name ? <p id="name-error" className="error">{errors.name}</p> : null}
        </div>

        <div className="field">
          <label htmlFor="email">{t.fields[1]}</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={fields.email}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "email-error" : undefined}
            onChange={(event) => update("email", event.target.value)}
          />
          {errors.email ? <p id="email-error" className="error">{errors.email}</p> : null}
        </div>

        <div className="split">
          <div className="field">
            <label htmlFor="arrival">{t.fields[2]}</label>
            <input
              id="arrival"
              name="arrival"
              type="date"
              min={today}
              value={fields.arrival}
              aria-invalid={Boolean(errors.arrival)}
              aria-describedby={errors.arrival ? "arrival-error" : undefined}
              onChange={(event) => update("arrival", event.target.value)}
            />
            {errors.arrival ? <p id="arrival-error" className="error">{errors.arrival}</p> : null}
          </div>
          <div className="field">
            <label htmlFor="departure">{t.fields[3]}</label>
            <input
              id="departure"
              name="departure"
              type="date"
              min={departureMin}
              value={fields.departure}
              aria-invalid={Boolean(errors.departure)}
              aria-describedby={errors.departure ? "departure-error" : undefined}
              onChange={(event) => update("departure", event.target.value)}
            />
            {errors.departure ? <p id="departure-error" className="error">{errors.departure}</p> : null}
          </div>
        </div>

        <div className="field">
          <label htmlFor="guests">{t.fields[4]}</label>
          <select
            id="guests"
            name="guests"
            value={fields.guests}
            aria-invalid={Boolean(errors.guests)}
            aria-describedby={errors.guests ? "guests-error" : undefined}
            onChange={(event) => update("guests", event.target.value)}
          >
            {Array.from({ length: HOUSE.sleeps }, (_, index) => {
              const count = index + 1;
              return <option key={count} value={count}>{count}</option>;
            })}
          </select>
          {errors.guests ? <p id="guests-error" className="error">{errors.guests}</p> : null}
        </div>

        <div className="field">
          <label htmlFor="message">{t.fields[5]}</label>
          <textarea
            id="message"
            name="message"
            rows={4}
            placeholder={t.messagePlaceholder}
            value={fields.message}
            onChange={(event) => update("message", event.target.value)}
          />
        </div>

        {summary ? (
          <p className="quote">
            {summary.nights} {summary.nights === 1 ? t.night : t.nights} ·{" "}
            {summary.rate === "On request" ? t.priceOnRequest : `${t.guide} ${displayRate} ${t.weekly}`} ·{" "}
            {t.minimumStay(summary.minimum)}
          </p>
        ) : (
          <p className="quote quiet">{t.chooseDates}</p>
        )}

        <button type="submit" className="send">{t.send}</button>

        {sent ? <p className="sent" role="status">{t.sent}</p> : null}
      </form>
    </section>
  );
}
