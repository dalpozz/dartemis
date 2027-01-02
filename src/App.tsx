import { useEffect, useState } from "react";
import Inquiry from "./Inquiry";
import { copy, type Language } from "./i18n";
import { HOUSE, PHOTOS, SEASONS } from "./stay";

const SECTION_HREFS = ["#house", "#nearby", "#gallery", "#stay", "#inquire"];
const LANGUAGE_PREFERENCE_KEY = "villa-dartemis-language-choice";

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = window.localStorage.getItem(LANGUAGE_PREFERENCE_KEY);
    return saved === "it" ? "it" : "en";
  });
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const t = copy[language];

  useEffect(() => {
    if (window.localStorage.getItem(LANGUAGE_PREFERENCE_KEY)) return;

    const controller = new AbortController();
    fetch("https://ipwho.is/?fields=success,country_code", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Country lookup failed");
        return response.json() as Promise<{ success?: boolean; country_code?: string }>;
      })
      .then((location) => {
        if (!location.success || !location.country_code) return;
        if (window.localStorage.getItem(LANGUAGE_PREFERENCE_KEY)) return;
        setLanguage(location.country_code.toUpperCase() === "IT" ? "it" : "en");
      })
      .catch(() => {
        // Keep the English fallback if the location lookup is unavailable.
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = t.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", t.description);
  }, [language, t.description, t.title]);

  function changeLanguage(next: Language) {
    window.localStorage.setItem(LANGUAGE_PREFERENCE_KEY, next);
    setLanguage(next);
    setOpen(false);
  }

  return (
    <>
      <header className={scrolled || open ? "top is-solid" : "top"}>
        <a className="brand" href="#top">
          <img className="brand-mark" src="/logo_dartemis-mark.jpeg" alt="" />
          {HOUSE.name}
        </a>
        <nav className="desktop-nav" aria-label={t.sectionsLabel}>
          {t.nav.map((label, index) => (
            <a key={label} href={SECTION_HREFS[index]}>
              {label}
            </a>
          ))}
        </nav>
        <div className="language-switch" role="group" aria-label={t.languageLabel}>
          <button
            type="button"
            lang="en"
            aria-label="English"
            aria-pressed={language === "en"}
            onClick={() => changeLanguage("en")}
          >
            EN
          </button>
          <button
            type="button"
            lang="it"
            aria-label="Italiano"
            aria-pressed={language === "it"}
            onClick={() => changeLanguage("it")}
          >
            IT
          </button>
        </div>
        <button
          className="menu"
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? t.close : t.menu}
        </button>
      </header>

      {open ? (
        <nav id="mobile-nav" className="mobile-nav" aria-label={t.sectionsLabel}>
          {t.nav.map((label, index) => (
            <a key={label} href={SECTION_HREFS[index]} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
      ) : null}

      <main id="top">
        <section className="hero">
          <img src={PHOTOS.hero.src} alt={t.heroAlt} />
          <div className="hero-shade" />
          <div className="hero-copy">
            <p className="hero-announcement">{t.announcement}</p>
            <p className="eyebrow">{language === "en" ? HOUSE.place : "Fontane Bianche, Sicilia"}</p>
            <h1>
              {t.heroTitle}
              <span>{t.heroTitleSecond}</span>
            </h1>
            <p className="lede">{t.hero}</p>
          </div>
        </section>

        <section id="house" className="house">
          <div>
            <p className="kicker">{t.houseKicker}</p>
            <h2>{t.houseTitle}</h2>
          </div>
          <div className="house-body">
            {t.houseParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <ul className="counts">
              {[HOUSE.rooms, HOUSE.sleeps, 20].map((count, index) => (
                <li key={t.counts[index]}>
                  <strong>{count}</strong>
                  <span>{t.counts[index]}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="rooms">
          {t.rooms.map((room, index) => (
            <article key={room.name}>
              <p className="index">0{index + 1}</p>
              <h3>{room.name}</h3>
              <p>{room.detail}</p>
            </article>
          ))}
        </section>

        <section id="nearby" className="nearby">
          <div className="nearby-head">
            <p className="kicker">{t.nearbyKicker}</p>
            <h2>{t.nearbyTitle}</h2>
          </div>
          <ul className="nearby-list">
            {t.nearby.map((place) => (
              <li key={place.name}>
                <span className="nearby-icon" aria-hidden="true">{place.icon}</span>
                <strong>{place.name}</strong>
                <span className="nearby-distance">{place.distance}</span>
                <span className="nearby-time">{place.time}</span>
              </li>
            ))}
          </ul>
        </section>

        <section id="gallery" className="gallery">
          <div className="gallery-head">
            <p className="kicker">{t.galleryKicker}</p>
            <h2>{t.galleryTitle}</h2>
          </div>
          <figure className="shot wide">
            <img src={PHOTOS.terraceView.src} alt={t.gallery.terraceView[0]} />
            <figcaption>{t.gallery.terraceView[1]}</figcaption>
          </figure>
          <figure className="shot wide">
            <img src={PHOTOS.livingRoom.src} alt={t.gallery.livingRoom[0]} />
            <figcaption>{t.gallery.livingRoom[1]}</figcaption>
          </figure>
          <figure className="shot">
            <img src={PHOTOS.diningRoom.src} alt={t.gallery.diningRoom[0]} />
            <figcaption>{t.gallery.diningRoom[1]}</figcaption>
          </figure>
          <figure className="shot">
            <img src={PHOTOS.garden.src} alt={t.gallery.garden[0]} />
            <figcaption>{t.gallery.garden[1]}</figcaption>
          </figure>
          <figure className="shot">
            <img src={PHOTOS.bathroom.src} alt={t.gallery.bathroom[0]} />
            <figcaption>{t.gallery.bathroom[1]}</figcaption>
          </figure>
          <figure className="shot water">
            <img src={PHOTOS.water.src} alt={t.gallery.water[0]} />
            <figcaption>{t.gallery.water[1]}</figcaption>
          </figure>
        </section>

        <section id="stay" className="stay">
          <div className="stay-intro">
            <p className="kicker">{t.stayKicker}</p>
            <h2>{t.stayTitle}</h2>
            <p>{t.stayIntro}</p>
          </div>
          <table>
            <caption className="sr-only">{t.table[0]}</caption>
            <thead>
              <tr>
                <th scope="col">{t.table[1]}</th>
                <th scope="col">{t.table[2]}</th>
                <th scope="col">{t.table[3]}</th>
              </tr>
            </thead>
            <tbody>
              {SEASONS.map((season, index) => (
                <tr key={season.when}>
                  <th scope="row">{t.seasons[index][0]}</th>
                  <td>{season.rate === "On request" ? t.onRequest : season.rate}</td>
                  <td>{t.seasons[index][1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="included">
            {t.included.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        <figure className="break">
          <img src={PHOTOS.coast.src} alt={t.gallery.coast[0]} />
          <figcaption>{t.gallery.coast[1]}. {t.coastCaptionSuffix}</figcaption>
        </figure>

        <Inquiry language={language} />
      </main>

      <footer>
        <img className="footer-logo" src="/logo_dartemis.jpeg" alt={`${HOUSE.name} logo`} />
        <p>
          {language === "en" ? HOUSE.place : "Fontane Bianche, Sicilia"}
          <span aria-hidden="true"> · </span>
          <a href="https://maps.google.com/?q=Fontane+Bianche+Siracusa" rel="noreferrer">
            {t.footerMap}
          </a>
        </p>
        <nav className="social-links" aria-label={t.socialLabel}>
          <span>{t.followUs}</span>
          <a href="https://www.instagram.com/villa.dartemis/" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://www.facebook.com/profile.php?id=61597298916810" target="_blank" rel="noreferrer">Facebook</a>
        </nav>
        <p className="sample">{t.footerNote}</p>
      </footer>
    </>
  );
}
