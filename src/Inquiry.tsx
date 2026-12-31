import { useMemo, useState, type FormEvent } from "react";
import {
  HOST_EMAIL,
  HOUSE,
  addDays,
  nightsBetween,
  seasonFor,
  todayISO,
} from "./stay";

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

function validate(fields: Fields): Errors {
  const errors: Errors = {};
  if (fields.name.trim().length < 2) errors.name = "Add the name we should reply to.";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
    errors.email = "Use an email address we can answer.";
  }

  if (!fields.arrival) errors.arrival = "Choose an arrival date.";

  const nights = nightsBetween(fields.arrival, fields.departure);
  const season = seasonFor(fields.arrival);
  if (!fields.departure || nights === null) {
    errors.departure = "Departure has to be after arrival.";
  } else if (season && nights < season.minimum) {
    errors.departure = `This season asks for at least ${season.minimum} nights.`;
  }

  const guests = Number(fields.guests);
  if (!Number.isInteger(guests) || guests < 1 || guests > HOUSE.sleeps) {
    errors.guests = `The house sleeps ${HOUSE.sleeps}.`;
  }

  return errors;
}

function mailBody(fields: Fields, nights: number, rate: string): string {
  const lines = [
    `Hello,`,
    ``,
    `I would like to ask about Dartemis.`,
    ``,
    `Name: ${fields.name.trim()}`,
    `Email: ${fields.email.trim()}`,
    `Arrival: ${fields.arrival}`,
    `Departure: ${fields.departure}`,
    `Nights: ${nights}`,
    `Guests: ${fields.guests}`,
    `Guide rate: ${rate} a week`,
    ``,
    fields.message.trim() || "(No note added.)",
  ];
  return lines.join("\n");
}

export default function Inquiry() {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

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
    const next = validate(fields);
    setErrors(next);
    if (Object.values(next).some(Boolean) || !summary) return;

    const subject = `Dartemis inquiry, ${fields.arrival} to ${fields.departure}`;
    const href = `mailto:${HOST_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      mailBody(fields, summary.nights, summary.rate),
    )}`;
    window.location.href = href;
    setSent(true);
  }

  return (
    <section id="inquire" className="inquire">
      <div className="inquire-copy">
        <p className="kicker">Inquire</p>
        <h2>Tell us the dates. We answer within a day.</h2>
        <p>
          Rates above are a guide. The reply confirms the price, the minimum stay, and whether
          the house is free. Write to{" "}
          <a href={`mailto:${HOST_EMAIL}`}>{HOST_EMAIL}</a> if you would rather not use the form.
        </p>
        <dl className="facts">
          <div>
            <dt>Check-in</dt>
            <dd>From 16:00</dd>
          </div>
          <div>
            <dt>Check-out</dt>
            <dd>By 10:00</dd>
          </div>
          <div>
            <dt>Arrival</dt>
            <dd>Catania airport, then about an hour by car</dd>
          </div>
        </dl>
      </div>

      <form className="letter" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            value={fields.name}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "name-error" : undefined}
            onChange={(event) => update("name", event.target.value)}
          />
          {errors.name ? (
            <p id="name-error" className="error">
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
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
          {errors.email ? (
            <p id="email-error" className="error">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div className="split">
          <div className="field">
            <label htmlFor="arrival">Arrival</label>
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
            {errors.arrival ? (
              <p id="arrival-error" className="error">
                {errors.arrival}
              </p>
            ) : null}
          </div>
          <div className="field">
            <label htmlFor="departure">Departure</label>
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
            {errors.departure ? (
              <p id="departure-error" className="error">
                {errors.departure}
              </p>
            ) : null}
          </div>
        </div>

        <div className="field">
          <label htmlFor="guests">Guests</label>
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
              return (
                <option key={count} value={count}>
                  {count}
                </option>
              );
            })}
          </select>
          {errors.guests ? (
            <p id="guests-error" className="error">
              {errors.guests}
            </p>
          ) : null}
        </div>

        <div className="field">
          <label htmlFor="message">Note</label>
          <textarea
            id="message"
            name="message"
            rows={4}
            placeholder="A dog, a late arrival, a birthday, anything we should know."
            value={fields.message}
            onChange={(event) => update("message", event.target.value)}
          />
        </div>

        {summary ? (
          <p className="quote">
            {summary.nights} {summary.nights === 1 ? "night" : "nights"} ·{" "}
            {summary.rate === "On request" ? "price on request" : `guide ${summary.rate} a week`} ·{" "}
            {summary.minimum}-night minimum this season
          </p>
        ) : (
          <p className="quote quiet">Choose dates to see the guide rate.</p>
        )}

        <button type="submit" className="send">
          Send inquiry
        </button>

        {sent ? (
          <p className="sent" role="status">
            Your mail app should open with the note filled in. If it does not, write to{" "}
            {HOST_EMAIL}.
          </p>
        ) : null}
      </form>
    </section>
  );
}
