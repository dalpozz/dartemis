import { useEffect, useState } from "react";
import Inquiry from "./Inquiry";
import { HOUSE, PHOTOS, ROOMS, SEASONS } from "./stay";

const LINKS = [
  { href: "#house", label: "The villa" },
  { href: "#gallery", label: "Gallery" },
  { href: "#stay", label: "Stay" },
  { href: "#inquire", label: "Inquire" },
];

export default function App() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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

  return (
    <>
      <header className={scrolled || open ? "top is-solid" : "top"}>
        <a className="brand" href="#top">
          {HOUSE.name}
        </a>
        <nav className="desktop-nav" aria-label="Sections">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        <button
          className="menu"
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Menu"}
        </button>
      </header>

      {open ? (
        <nav id="mobile-nav" className="mobile-nav" aria-label="Sections">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </a>
          ))}
        </nav>
      ) : null}

      <main id="top">
        <section className="hero">
          <img src={PHOTOS.hero.src} alt={PHOTOS.hero.alt} />
          <div className="hero-shade" />
          <div className="hero-copy">
            <p className="eyebrow">{HOUSE.place}</p>
            <h1>
              Six rooms
              <span> by the beach.</span>
            </h1>
            <p className="lede">
              A villa in Fontane Bianche, for one group of up to {HOUSE.sleeps}. Sand and shallow
              water in front of town, Siracusa a short drive north.
            </p>
          </div>
        </section>

        <section id="house" className="house">
          <div>
            <p className="kicker">The villa</p>
            <h2>Six rooms, one house, the beach at the end of the day.</h2>
          </div>
          <div className="house-body">
            <p>
              Dartemis is a villa in Fontane Bianche, the sandy shore south of Siracusa. You take
              the whole place: six rooms, so a family can spread out or a few households can share
              the week. Days here belong to the beach. The water stays shallow well out from the
              sand, which is why people come back with children.
            </p>
            <p>
              Before its renovation, the villa was known as Villa Vega. Its garden, framed by
              traditional dry-stone walls, and its barbecue area make room for slow evenings
              outside; the verandas bring the sea air into the day.
            </p>
            <p>
              The villa is reserved for one group at a time. Children are welcome. Ask first if you
              want to bring a dog. We do not take parties, and smoking stays outside.
            </p>
            <ul className="counts">
              <li>
                <strong>{HOUSE.rooms}</strong>
                <span>rooms</span>
              </li>
              <li>
                <strong>{HOUSE.sleeps}</strong>
                <span>guests</span>
              </li>
              <li>
                <strong>20</strong>
                <span>min to Siracusa</span>
              </li>
            </ul>
          </div>
        </section>

        <section className="rooms">
          {ROOMS.map((room, index) => (
            <article key={room.name}>
              <p className="index">0{index + 1}</p>
              <h3>{room.name}</h3>
              <p>{room.detail}</p>
            </article>
          ))}
        </section>

        <section id="gallery" className="gallery">
          <div className="gallery-head">
            <p className="kicker">Gallery</p>
            <h2>Light rooms, and the color of the water.</h2>
          </div>
          <figure className="shot wide">
            <img src={PHOTOS.terrace.src} alt={PHOTOS.terrace.alt} />
            <figcaption>{PHOTOS.terrace.caption}</figcaption>
          </figure>
          <figure className="shot">
            <img src={PHOTOS.bedroom.src} alt={PHOTOS.bedroom.alt} />
            <figcaption>{PHOTOS.bedroom.caption}</figcaption>
          </figure>
          <figure className="shot">
            <img src={PHOTOS.kitchen.src} alt={PHOTOS.kitchen.alt} />
            <figcaption>{PHOTOS.kitchen.caption}</figcaption>
          </figure>
          <figure className="shot wide water">
            <img src={PHOTOS.water.src} alt={PHOTOS.water.alt} />
            <figcaption>{PHOTOS.water.caption}</figcaption>
          </figure>
        </section>

        <section id="stay" className="stay">
          <div className="stay-intro">
            <p className="kicker">The stay</p>
            <h2>A guide to the year, not a checkout.</h2>
            <p>
              Summer books by the week. The rest of the year can be shorter. The final price comes
              back with your inquiry, once we know the house is free.
            </p>
          </div>
          <table>
            <caption className="sr-only">Guide rates by season</caption>
            <thead>
              <tr>
                <th scope="col">Season</th>
                <th scope="col">From</th>
                <th scope="col">Stay</th>
              </tr>
            </thead>
            <tbody>
              {SEASONS.map((season) => (
                <tr key={season.when}>
                  <th scope="row">{season.when}</th>
                  <td>{season.rate}</td>
                  <td>{season.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ul className="included">
            <li>Kitchen, washer, and linens</li>
            <li>Air conditioning and wifi</li>
            <li>Parking at the villa</li>
            <li>Garden, verandas, and barbecue area</li>
            <li>Fontane Bianche beach, in town</li>
          </ul>
        </section>

        <figure className="break">
          <img src={PHOTOS.coast.src} alt={PHOTOS.coast.alt} />
          <figcaption>{PHOTOS.coast.caption}. Ortigia is about twenty minutes by car.</figcaption>
        </figure>

        <Inquiry />
      </main>

      <footer>
        <p className="brand">{HOUSE.name}</p>
        <p>
          {HOUSE.place}
          <span aria-hidden="true"> · </span>
          <a href="https://maps.google.com/?q=Fontane+Bianche+Siracusa" rel="noreferrer">
            Map
          </a>
        </p>
        <p className="sample">
          Photographs and weekly rates are stand-ins. The six-room villa in Fontane Bianche is the
          real brief — send the details you want changed.
        </p>
      </footer>
    </>
  );
}
