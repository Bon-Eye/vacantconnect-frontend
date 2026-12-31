/* eslint-disable */
import { shrinkPhoto } from "./shrinkPhoto";
import { PhotoViewer } from "./PhotoViewer";
import { useState, useEffect, useRef, createContext, useContext } from "react";
const API_URL = process.env.REACT_APP_API_URL || "https://vacantconnect-backend.onrender.com";
const COLORS = {
  green: "#1B5E20",
  greenLight: "#2E7D32",
  greenPale: "#E8F5E9",
  orange: "#E65100",
  orangeLight: "#FF8F00",
  orangePale: "#FFF3E0",
  cream: "#FFFDE7",
  dark: "#1A1A1A",
  gray: "#6B7280",
  grayLight: "#F3F4F6",
  white: "#FFFFFF",
  red: "#C62828",
  blue: "#1565C0",
};

// ─── ICONS ───────────────────────────────────────────────────────────────────

const Icon = ({ name, size = 20, color = "currentColor" }) => {
  const icons = {
    home: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />,
    search: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />,
    plus: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />,
    check: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />,
    users: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />,
    chart: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />,
    key: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />,
    location: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />,
    money: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />,
    bed: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12h18M3 6h18M3 18h18" />,
    shield: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />,
    x: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />,
    phone: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.948V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />,
    link: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />,
    star: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />,
    menu: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />,
    trash: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />,
    eye: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />,
    lock: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />,
    clock: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />,
    alert: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />,
    bulb: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />,
    clipboard: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />,
    arrow: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-6-6l6 6-6 6" />,
    whatsapp: null,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
      {icons[name]}
    </svg>
  );
};

// A line icon inside a pale circle, for page titles, steps and messages.
const IconCircle = ({ name, size = 64, tone = "green", style }) => (
  <span className="vc-icon-circle" data-icon={name} aria-hidden="true" style={{ width: size, height: size, borderRadius: "50%", background: tone === "orange" ? COLORS.orangePale : COLORS.greenPale, display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0, ...style }}>
    <Icon name={name} size={Math.round(size * 0.47)} color={tone === "orange" ? COLORS.orange : COLORS.green} />
  </span>
);

// ─── BADGE ───────────────────────────────────────────────────────────────────

const Badge = ({ children, color = "green" }) => {
  const styles = {
    green: { bg: COLORS.greenPale, text: COLORS.greenLight },
    orange: { bg: COLORS.orangePale, text: COLORS.orange },
    red: { bg: "#FFEBEE", text: COLORS.red },
    blue: { bg: "#E3F2FD", text: COLORS.blue },
    gray: { bg: COLORS.grayLight, text: COLORS.gray },
  };
  const s = styles[color] || styles.green;
  return (
    <span style={{ background: s.bg, color: s.text, borderRadius: 20, padding: "2px 10px", fontSize: 12, fontWeight: 700, letterSpacing: 0.3 }}>
      {children}
    </span>
  );
};

// Bedrooms are saved as a number: 0 is a bedsitter, empty means not stated.
const bedroomsLabel = (count) => count === 0 ? "Bedsitter" : count ? `${count} BR` : "";

// ─── HOUSE PHOTOS ─────────────────────────────────────────────────────────────

// Same names as the server's PHOTO_ROOMS. Photos are shown in this order.
const PHOTO_ROOMS = ["Outside", "Sitting room", "Bedroom", "Kitchen", "Bathroom", "Other"];
const MAX_PHOTOS = 8;

const photoArrow = (side) => ({ position: "absolute", top: "50%", [side]: 8, transform: "translateY(-50%)", width: 44, height: 44, borderRadius: "50%", border: "none", background: "rgba(0,0,0,0.45)", color: COLORS.white, fontSize: 24, lineHeight: 1, cursor: "pointer", padding: 0 });

// Swipe sideways through the photos, or use the arrows. "cover" fills the box; "contain" shows the whole photo.
// The photos go round without end: a copy of the last one sits before the first, and a copy of the first
// after the last. Once a copy is on screen, the strip moves unseen to the real photo.
const PhotoScroller = ({ photos, place, height, fit = "cover" }) => {
  const count = photos.length;
  const loops = count > 1;
  const slides = loops ? [count - 1, ...photos.keys(), 0] : [0];
  const strip = useRef(null);
  const slot = useRef(loops ? 1 : 0); // place in the strip, copies included
  const settled = useRef(null);
  const [current, setCurrent] = useState(0);
  const [openAt, setOpenAt] = useState(null); // which photo is open full screen
  const openPhoto = (index) => {
    window.history.pushState(window.history.state, ""); // so the phone's Back button closes the photo
    setOpenAt(index);
  };
  const slideWidth = () => strip.current.scrollWidth / slides.length; // exact, so no sliver of the next photo shows
  const moveTo = (nextSlot) => {
    slot.current = nextSlot;
    strip.current.scrollLeft = nextSlot * slideWidth();
  };
  const show = (index) => {
    setCurrent(index);
    moveTo(loops ? index + 1 : 0);
  };
  const step = (by) => {
    clearTimeout(settled.current);
    if (slot.current + by < 0) moveTo(slot.current + count);
    if (slot.current + by > count + 1) moveTo(slot.current - count);
    slot.current += by;
    setCurrent((slot.current - 1 + count) % count);
    const el = strip.current;
    if (el.scrollTo) el.scrollTo({ left: slot.current * slideWidth(), behavior: "smooth" });
  };
  const onScroll = () => {
    // Only when a photo has settled, so nothing flickers on the way
    clearTimeout(settled.current);
    settled.current = setTimeout(() => {
      const el = strip.current;
      if (!el?.clientWidth) return;
      const position = el.scrollLeft / slideWidth();
      if (Math.abs(position - Math.round(position)) > 0.05) return; // a finger is still holding it
      slot.current = Math.round(position);
      if (!loops) return;
      const index = (slot.current - 1 + count) % count;
      setCurrent(index);
      if (slot.current !== index + 1) moveTo(index + 1);
    }, 100);
  };
  // Start on the first real photo, and stay on the same photo when the box changes size or is shown again
  useEffect(() => {
    moveTo(slot.current);
    const watcher = window.ResizeObserver && new ResizeObserver(() => { if (strip.current?.clientWidth) moveTo(slot.current); });
    watcher?.observe(strip.current);
    return () => { watcher?.disconnect(); clearTimeout(settled.current); };
  }, []);
  return (
    <div role="group" aria-label={`Photos of the house in ${place}`} style={{ position: "relative", width: "100%", height, background: COLORS.dark, overflow: "hidden" }}>
      <div ref={strip} onScroll={onScroll} tabIndex={-1} className="vc-photos" style={{ display: "flex", height: "100%", overflowX: "auto", scrollSnapType: "x mandatory", overscrollBehaviorX: "contain" }}>
        {slides.map((index, i) => {
          const copy = loops && (i === 0 || i === count + 1);
          return <img key={i} src={photos[index].url} alt={copy ? "" : `${photos[index].room}, ${place}`} aria-hidden={copy || undefined} loading={index === 0 || index === current ? "eager" : "lazy"} onClick={() => openPhoto(index)} style={{ cursor: "zoom-in", flex: "0 0 100%", width: "100%", height: "100%", objectFit: fit, scrollSnapAlign: "start", scrollSnapStop: "always" }} />;
        })}
      </div>
      {/* Only seen by people who use a keyboard; everyone else presses the photo */}
      <button type="button" aria-label="Open photos full screen" className="vc-keyboard-only" onClick={() => openPhoto(current)} style={{ position: "absolute", bottom: 40, left: 8, borderRadius: 10, border: "none", background: COLORS.white, color: COLORS.dark, fontWeight: 700, padding: "8px 12px" }}>Open photos</button>
      {openAt !== null && <PhotoViewer photos={photos} place={place} startAt={openAt} onClose={(index) => { setOpenAt(null); show(index); }} />}
      <span style={{ position: "absolute", left: 10, bottom: 10, background: "rgba(0,0,0,0.6)", color: COLORS.white, borderRadius: 20, padding: "3px 10px", fontSize: 12, fontWeight: 700, pointerEvents: "none" }}>{photos[current].room}</span>
      {loops && (
        <>
          <button type="button" aria-label="Previous photo" onClick={() => step(-1)} style={photoArrow("left")}>‹</button>
          <button type="button" aria-label="Next photo" onClick={() => step(1)} style={photoArrow("right")}>›</button>
          <div aria-hidden="true" style={{ position: "absolute", right: 10, bottom: 16, display: "flex", gap: 5, pointerEvents: "none" }}>
            {photos.map((photo, i) => <span key={photo.url} style={{ width: 7, height: 7, borderRadius: "50%", background: i === current ? COLORS.white : "rgba(255,255,255,0.5)", boxShadow: "0 0 3px rgba(0,0,0,0.6)" }} />)}
          </div>
        </>
      )}
    </div>
  );
};

// ─── FAVOURITES ───────────────────────────────────────────────────────────────

// Saved houses are kept on the visitor's own phone or computer. Nothing is sent to the server.
const FAVOURITES_KEY = "vc_favourites";
const readFavourites = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(FAVOURITES_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (e) { return []; }
};
// Remembers on this device that someone has registered, so the heart asks only once
const REGISTERED_KEY = "vc_registered";
const readRegistered = () => {
  try { return !!window.localStorage.getItem(REGISTERED_KEY); } catch (e) { return false; }
};
const Favourites = createContext({ saved: [], save: () => {} });
const FavouritesProvider = ({ onSignUp, children }) => {
  const [registered, setRegistered] = useState(readRegistered);
  const [waiting, setWaiting] = useState(null); // the house to save once they have registered
  const [saved, setSaved] = useState(readFavourites);
  const latest = useRef(saved); // so two quick presses both count
  const save = (change) => {
    latest.current = change(latest.current);
    setSaved(latest.current);
    try { window.localStorage.setItem(FAVOURITES_KEY, JSON.stringify(latest.current)); } catch (e) {} // storage blocked: kept until the page closes
  };
  const toggle = (id) => {
    if (registered || latest.current.includes(id)) {
      save(ids => (ids.includes(id) ? ids.filter(other => other !== id) : [...ids, id]));
      return;
    }
    setWaiting(id);
    onSignUp();
  };
  const finishSignUp = () => {
    setRegistered(true);
    try { window.localStorage.setItem(REGISTERED_KEY, "yes"); } catch (e) {}
    if (waiting) save(ids => [...ids, waiting]);
    setWaiting(null);
  };
  return <Favourites.Provider value={{ saved, save, toggle, waiting, finishSignUp, cancelSignUp: () => setWaiting(null) }}>{children}</Favourites.Provider>;
};
const useFavourite = (id) => {
  const { saved, toggle } = useContext(Favourites);
  return [saved.includes(id), () => toggle(id)];
};
const HeartIcon = ({ filled, outline, size }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={filled ? "#E11D48" : outline === "white" ? "rgba(0,0,0,0.25)" : "none"} stroke={outline} strokeWidth="2" strokeLinejoin="round" style={{ filter: outline === "white" ? "drop-shadow(0 1px 2px rgba(0,0,0,0.6))" : "none" }}>
    <path d="M12 21C5 15.5 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7.5-10 13z" />
  </svg>
);
const CardHeart = ({ house }) => {
  const [isSaved, toggle] = useFavourite(house.id);
  return (
    <button type="button" aria-label={`Save ${house.location} to favourites`} aria-pressed={isSaved} onClick={toggle} style={{ position: "absolute", top: 6, right: 6, width: 44, height: 44, background: "none", border: "none", padding: 0, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
      <HeartIcon filled={isSaved} outline="white" size={28} />
    </button>
  );
};
const SaveButton = ({ id, style }) => {
  const [isSaved, toggle] = useFavourite(id);
  return (
    <button type="button" aria-pressed={isSaved} onClick={toggle} style={{ ...style, display: "flex", alignItems: "center", gap: 6 }}>
      <HeartIcon filled={isSaved} outline={isSaved ? "#E11D48" : COLORS.green} size={18} />{isSaved ? "Saved" : "Save"}
    </button>
  );
};

const HouseCard = ({ house, onContact, compact }) => (
  <div style={{ background: COLORS.white, borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 16px rgba(0,0,0,0.08)", border: `1px solid ${COLORS.grayLight}`, transition: "transform 0.2s, box-shadow 0.2s" }}
    onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px)"; e.currentTarget.style.boxShadow = "0 8px 30px rgba(0,0,0,0.12)"; }}
    onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 16px rgba(0,0,0,0.08)"; }}>
    {/* Photos, or a house picture if there are none */}
    <div style={{ height: house.photos?.length ? 220 : compact ? 100 : 140, background: `linear-gradient(135deg, ${COLORS.greenLight}20, ${COLORS.orangeLight}20)`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
      {house.photos?.length ? <PhotoScroller photos={house.photos} place={house.location} height="100%" /> : <span className="vc-house-picture"><IconCircle name="home" /></span>}
      {house.verified && (
        <div style={{ position: "absolute", top: 10, left: 10, background: COLORS.greenLight, color: COLORS.white, borderRadius: 20, padding: "3px 10px", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", gap: 4 }}>
          <Icon name="shield" size={12} color="white" /> Verified
        </div>
      )}
      {house.status === "taken" && (
        <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ color: COLORS.white, fontWeight: 800, fontSize: 18, letterSpacing: 2 }}>TAKEN</span>
        </div>
      )}
      <CardHeart house={house} />
    </div>
    <div style={{ padding: "14px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 16, color: COLORS.dark }}>{house.location}</div>
          <div style={{ fontSize: 13, color: COLORS.gray }}>{house.area}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontWeight: 800, fontSize: 17, color: COLORS.orange, whiteSpace: "nowrap" }} className="vc-rent">KES {house.rent.toLocaleString()}</div>
          <div style={{ fontSize: 11, color: COLORS.gray }}>/month</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
        {bedroomsLabel(house.bedrooms) && <Badge color="blue">{bedroomsLabel(house.bedrooms)}</Badge>}
        {house.amenities.slice(0, 2).map(a => <Badge key={a} color="gray">{a}</Badge>)}
        {house.amenities.length > 2 && <Badge color="gray">+{house.amenities.length - 2}</Badge>}
      </div>
      {!compact && <p style={{ fontSize: 13, color: COLORS.gray, marginBottom: 12, lineHeight: 1.5 }}>{house.description}</p>}
      {onContact && house.status === "available" && (
        <button onClick={() => onContact(house)} style={{ width: "100%", background: COLORS.green, color: COLORS.white, border: "none", borderRadius: 10, padding: "10px 0", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
          View Full Details
        </button>
      )}
    </div>
  </div>
);

// ─── MODAL ────────────────────────────────────────────────────────────────────

const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div className="vc-modal" style={{ background: COLORS.white, borderRadius: 20, padding: 30, maxWidth: 500, width: "100%", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: COLORS.dark }}>{title}</h2>
          <button onClick={onClose} aria-label="Close" style={{ background: COLORS.grayLight, border: "none", borderRadius: 8, padding: 8, cursor: "pointer" }}>
            <Icon name="x" size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ─── INPUT ────────────────────────────────────────────────────────────────────

const Input = ({ label, value, onChange, type = "text", placeholder, required, options, hint }) => (
  <div style={{ marginBottom: 16 }}>
    <label style={{ display: "block", fontWeight: 700, fontSize: 13, color: COLORS.dark, marginBottom: 6 }}>
      {label} {required && <span style={{ color: COLORS.orange }}>*</span>}
    </label>
    {options ? (
      <select aria-label={label} value={value} onChange={e => onChange(e.target.value)} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${COLORS.grayLight}`, fontSize: 14, color: COLORS.dark, background: COLORS.white, outline: "none" }}>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    ) : (
      <input aria-label={label} type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${COLORS.grayLight}`, fontSize: 14, color: COLORS.dark, outline: "none", boxSizing: "border-box" }} />
    )}
    {hint && <div style={{ fontSize: 12, color: COLORS.gray, marginTop: 4 }}>{hint}</div>}
  </div>
);

// ─── LOGO ────────────────────────────────────────────────────────────────────

// An orange roof over a white V. The same drawing is in public/favicon.svg.
const Logo = ({ size }) => (
  <svg className="vc-logo" width={size} height={size} viewBox="0 0 64 64" fill="none" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: "block", flexShrink: 0 }}>
    <path stroke={COLORS.orangeLight} d="M12 27 32 11 52 27" />
    <path stroke={COLORS.white} d="M16 36 32 54 48 36" />
  </svg>
);

// ─── NAVBAR ───────────────────────────────────────────────────────────────────

const Navbar = ({ page, setPage }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const navItems = [
    { key: "home", label: "Home", icon: "home" },
    { key: "find", label: "Find House", icon: "search" },
    { key: "list", label: "List House", icon: "plus" },
  ];
  return (
    <nav className="vc-nav" style={{ background: COLORS.green, padding: "0 24px", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 2px 16px rgba(0,0,0,0.15)" }}>
      <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
        <div className="vc-brand" style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }} onClick={() => setPage("home")}>
          <Logo size={34} />
          <div>
            <div className="vc-brand-name" style={{ color: COLORS.white, fontWeight: 900, fontSize: 18, letterSpacing: -0.5 }}>VacantConnect</div>
            <div style={{ color: "#A5D6A7", fontSize: 10, letterSpacing: 1 }}>KENYA</div>
          </div>
        </div>
        {/* Desktop nav */}
        <div style={{ display: "flex", gap: 4 }}>
          {navItems.map(item => (
            <button key={item.key} className={`vc-nav-link vc-nav-${item.key}`} onClick={() => setPage(item.key)} style={{ background: page === item.key ? "rgba(255,255,255,0.2)" : "transparent", color: COLORS.white, border: "none", borderRadius: 10, padding: "8px 16px", fontWeight: page === item.key ? 800 : 500, cursor: "pointer", fontSize: 14, display: "flex", alignItems: "center", gap: 6, transition: "all 0.2s" }}>
              <Icon name={item.icon} size={16} color="white" />
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};

// ─── HOME PAGE ────────────────────────────────────────────────────────────────

const HomePage = ({ setPage, openHouse }) => {
  const { houses, loadState } = useHouses();
  const [search, setSearch] = useState(EMPTY_FILTERS);
  const latest = loadState === "ready" ? houses.filter(h => h.status === "available").slice(0, 4) : [];

  const handleSearch = (e) => {
    e.preventDefault();
    setPage("find", search);
  };

  return (
    <div>
      {/* Hero */}
      <div className="vc-hero" style={{ background: `linear-gradient(135deg, ${COLORS.green} 0%, ${COLORS.greenLight} 50%, #388E3C 100%)`, padding: "80px 24px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, backgroundImage: "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.05) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,165,0,0.08) 0%, transparent 40%)" }} />
        <div style={{ position: "relative", maxWidth: 700, margin: "0 auto" }}>
          <div style={{ display: "inline-block", background: "rgba(255,255,255,0.15)", borderRadius: 30, padding: "6px 18px", color: COLORS.white, fontSize: 13, fontWeight: 700, marginBottom: 20, letterSpacing: 0.5 }}>
            Built For Kenya
          </div>
          <h1 style={{ color: COLORS.white, fontSize: "clamp(32px, 5vw, 52px)", fontWeight: 900, margin: "0 0 16px 0", lineHeight: 1.15, fontFamily: "Georgia, serif" }}>
            Find Your Perfect<br />
            <span style={{ color: "#FFD54F" }}>Vacant House</span> in Kenya
          </h1>
          <p style={{ color: "rgba(255,255,255,0.85)", fontSize: 18, marginBottom: 36, lineHeight: 1.6 }}>
            Rent straight from the landlord.
          </p>
          <form onSubmit={handleSearch} style={{ background: COLORS.white, borderRadius: 16, padding: "20px 20px 4px", textAlign: "left", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", columnGap: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.2)" }}>
            <Input label="Area" value={search.location} onChange={v => setSearch({ ...search, location: v })} placeholder="e.g. Kasarani" />
            <Input label="Max budget (KES)" value={search.maxBudget} onChange={v => setSearch({ ...search, maxBudget: v })} placeholder="e.g. 20000" type="number" />
            <Input label="Bedrooms" value={search.bedrooms} onChange={v => setSearch({ ...search, bedrooms: v })} options={BEDROOM_FILTER_OPTIONS} />
            <button type="submit" style={{ gridColumn: "1/-1", background: COLORS.orange, color: COLORS.white, border: "none", borderRadius: 10, padding: 14, marginBottom: 16, fontWeight: 800, fontSize: 16, cursor: "pointer" }}>
              Search houses
            </button>
          </form>
          {/* For landlords: the whole card can be pressed */}
          <button className="vc-landlord-card" onClick={() => setPage("list")} style={{ width: "100%", background: COLORS.white, border: "none", borderRadius: 20, padding: "16px 20px", marginTop: 16, display: "flex", alignItems: "center", gap: 14, textAlign: "left", fontFamily: "inherit", cursor: "pointer", boxShadow: "0 8px 30px rgba(0,0,0,0.15)" }}>
            <IconCircle name="home" size={48} />
            <span style={{ flex: 1 }}>
              <span style={{ display: "block", color: COLORS.dark, fontWeight: 800, fontSize: 16 }}>List Your House</span>{" "}
              <span style={{ display: "block", color: COLORS.gray, fontSize: 14, marginTop: 2 }}>Have a vacant house? It's free.</span>
            </span>
            <Icon name="arrow" size={22} color={COLORS.green} />
          </button>
        </div>
      </div>

      {/* Latest houses: hidden until real houses have loaded */}
      {latest.length > 0 && <div style={{ maxWidth: 1200, margin: "0 auto", padding: "48px 24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 28, fontWeight: 900, color: COLORS.dark }}>Latest Available Houses</h2>
          <button onClick={() => setPage("find")} style={{ background: COLORS.greenPale, color: COLORS.green, border: "none", borderRadius: 10, padding: "8px 16px", fontWeight: 700, cursor: "pointer" }}>
            View All →
          </button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", gap: 20 }}>
          {latest.map(h => (
            <HouseCard key={h.id} house={h} onContact={openHouse} />
          ))}
        </div>
      </div>}

      {/* How it works */}
      <div style={{ background: COLORS.grayLight, padding: "48px 24px" }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", textAlign: "center" }}>
          <h2 style={{ margin: "0 0 8px 0", fontSize: 28, fontWeight: 900, color: COLORS.dark }}>How VacantConnect Works</h2>
          <p style={{ color: COLORS.gray, marginBottom: 40 }}>3 simple steps to your next home</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 24 }}>
            {[
              { icon: "search", step: "1", title: "Search", desc: "Enter your area, budget and bedrooms." },
              { icon: "home", step: "2", title: "Choose", desc: "Look through the houses and pick one you like." },
              { icon: "phone", step: "3", title: "Connect", desc: "Get the landlord's number and arrange a viewing." },
            ].map((item, i) => (
              <div key={i} style={{ background: COLORS.white, borderRadius: 16, padding: 28, textAlign: "center" }}>
                <IconCircle name={item.icon} style={{ marginBottom: 12 }} />
                <div style={{ background: COLORS.green, color: COLORS.white, width: 28, height: 28, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 14, margin: "0 auto 12px" }}>{item.step}</div>
                <div style={{ fontWeight: 800, fontSize: 18, marginBottom: 8, color: COLORS.dark }}>{item.title}</div>
                <div style={{ color: COLORS.gray, fontSize: 14, lineHeight: 1.6 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── FIND PAGE ────────────────────────────────────────────────────────────────

// Turns one house row from the API into the shape the house cards expect.
const toCardHouse = (row) => ({
  id: row.id,
  location: row.location || "",
  area: row.area || "",
  rent: Number(row.rent) || 0,
  bedrooms: Number.isInteger(row.bedrooms) ? row.bedrooms : null,
  amenities: Array.isArray(row.amenities) ? row.amenities : [],
  description: row.description || "",
  available: row.available_date,
  verified: !!row.verified,
  status: row.status || "available",
  listedDate: row.created_at,
  photos: Array.isArray(row.photos) ? row.photos : [],
  bathroom: row.bathroom || "",
  floor: row.floor || "",
  kitchen: row.kitchen || "",
  furnished: typeof row.furnished === "boolean" ? row.furnished : null,
  deposit: Number.isInteger(row.deposit) ? row.deposit : null,
});

// Loads real houses from the API. Used by the home page and the Find page.
const useHouses = () => {
  const [houses, setHouses] = useState([]);
  const [loadState, setLoadState] = useState("loading"); // "loading" | "ready" | "error"
  const [reloadKey, setReloadKey] = useState(0);

  // The free server can take up to a minute to wake up.
  useEffect(() => {
    const controller = new AbortController();
    setLoadState("loading");
    fetch(`${API_URL.replace(/\/+$/, "")}/api/houses`, { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error(`Server replied ${res.status}`);
        return res.json();
      })
      .then(body => {
        if (!body || body.success !== true || !Array.isArray(body.data)) throw new Error("Unexpected reply");
        setHouses(body.data.map(toCardHouse));
        setLoadState("ready");
      })
      .catch(err => {
        if (err.name === "AbortError") return;
        setLoadState("error");
      });
    return () => controller.abort();
  }, [reloadKey]);

  return { houses, loadState, reload: () => setReloadKey(k => k + 1) };
};

const EMPTY_FILTERS = { location: "", maxBudget: "", bedrooms: "" };
const BEDROOM_FILTER_OPTIONS = [{ value: "", label: "Any" }, { value: "0", label: "Bedsitter" }, { value: "1", label: "1 Bedroom" }, { value: "2", label: "2 Bedrooms" }, { value: "3", label: "3 Bedrooms" }];

// For example "No 2-bedroom in Ruiru under KES 20,000 yet." Empty filters are left out.
const emptySearchMessage = ({ location, maxBudget, bedrooms }) => [
  bedrooms === "0" ? "No bedsitters" : bedrooms ? `No ${bedrooms}-bedroom` : "No houses",
  location.trim() && `in ${location.trim()}`,
  maxBudget && `under KES ${parseInt(maxBudget).toLocaleString()}`,
  "yet.",
].filter(Boolean).join(" ");

// ─── PRIVACY NOTICE ───────────────────────────────────────────────────────────

const PRIVACY_CONTACT = "call or WhatsApp 0742107817, or email hello@vacantconnect.co.ke";

// The version of the wording people agree to, saved with each sign-up or listing as proof of consent.
// Change the date whenever a notice or a tick box sentence below changes.
const SEEKER_CONSENT_VERSION = "seeker-2026-12-31b";
const LANDLORD_CONSENT_VERSION = "landlord-2026-12-31b";

// ─── PAYMENT ──────────────────────────────────────────────────────────────────

// Pochi la Biashara number. Payments are checked by hand for now.
const POCHI_NUMBER = "0742107817";
const SEEKER_FEE = 500;
// Off until the Estate Agents Registration Board replies in writing. true brings the steps back.
const SHOW_PAYMENT_STEPS = false;

// Short number people can quote for a house
const houseNumber = (id) => String(id).slice(0, 8).toUpperCase();

// Opens WhatsApp with the house details filled in, so we know which house was paid for.
const paymentWhatsAppLink = (house) => {
  const text = `Hello VacantConnect, I have paid KES ${SEEKER_FEE} for the house in ${house.location}, ${house.area} (KES ${house.rent.toLocaleString()}/month, house no. ${houseNumber(house.id)}). My M-Pesa message is: `;
  return `https://wa.me/${POCHI_NUMBER.replace(/^0/, "254")}?text=${encodeURIComponent(text)}`;
};

const PochiPayment = ({ house }) => (
  <div style={{ background: COLORS.orangePale, borderRadius: 12, padding: 16, marginBottom: 16, fontSize: 14, color: COLORS.dark, lineHeight: 1.5 }}>
    <div style={{ fontWeight: 700, marginBottom: 8, color: COLORS.orange }}>Get the landlord's number: KES {SEEKER_FEE}</div>
    <ol style={{ margin: "0 0 12px 0", paddingLeft: 20 }}>
      <li>On M-Pesa, choose <strong>Lipa na M-Pesa</strong>, then <strong>Pochi la Biashara</strong>.</li>
      <li>Enter the number <strong>{POCHI_NUMBER}</strong> and the amount <strong>KES {SEEKER_FEE}</strong>.</li>
      <li>Send us your M-Pesa message on WhatsApp.</li>
    </ol>
    <a href={paymentWhatsAppLink(house)} target="_blank" rel="noopener noreferrer" style={{ display: "block", background: COLORS.green, color: COLORS.white, borderRadius: 10, padding: "12px 0", fontWeight: 700, textAlign: "center", textDecoration: "none", marginBottom: 12 }}>
      I've paid, open WhatsApp
    </a>
    <div style={{ fontSize: 13 }}>We check your payment, then send you the landlord's number. We refund your KES {SEEKER_FEE} if the house is already taken, or if the landlord doesn't answer two calls and a WhatsApp message within 24 hours of us sending you the number.</div>
  </div>
);

// Shown in both notices and under Read more. If it changes, change both consent versions too.
const WHERE_KEPT = "with established cloud providers, on password-protected servers in Germany (Supabase, our database) and the USA (Render, our server). If we email each other, those emails are kept by Zoho, our email service, also in the USA. We also keep a private backup copy in Google Drive, which Google may store in other countries. Privacy laws abroad differ from Kenya's, so your rights could be harder to use there.";

const PrivacyNotice = ({ summary, choice, sharing, keeping }) => (
  <div style={{ background: COLORS.greenPale, borderRadius: 10, padding: 14, marginBottom: 14, fontSize: 13, color: COLORS.dark, lineHeight: 1.5 }}>
    <div style={{ fontWeight: 800, color: COLORS.green, marginBottom: 6, display: "flex", alignItems: "center", gap: 6 }}><Icon name="lock" size={16} />How we look after your details</div>
    <div>{summary}</div>
    <details style={{ marginTop: 8 }}>
      <summary style={{ cursor: "pointer", fontWeight: 700, color: COLORS.green }}>Read the full privacy notice</summary>
      <ul style={{ margin: "8px 0 0 0", paddingLeft: 18 }}>
        <li><strong>Your choice:</strong> {choice}</li>
        <li><strong>Who sees them:</strong> {sharing}</li>
        <li><strong>Where they are kept:</strong> {WHERE_KEPT}</li>
        <li><strong>How we protect them:</strong> they are sent over an encrypted connection, and our lists are locked behind an admin key.</li>
        <li><strong>How long:</strong> {keeping}</li>
        <li><strong>Proof of your yes:</strong> we save the date and the version of this notice you agreed to.</li>
        <li><strong>Your rights:</strong> you can ask how we use your details, see them, correct them, object to their use or have them deleted. You can change your mind at any time.</li>
        <li><strong>Contact us:</strong> {PRIVACY_CONTACT}. You can also complain to the Office of the Data Protection Commissioner at odpc.go.ke.</li>
      </ul>
    </details>
  </div>
);

const STORAGE_NOTE = `Your details are kept ${WHERE_KEPT} The full privacy notice is just above these boxes.`;

// One short point per box. "more" holds the longer explanation, shown when Read more is pressed.
const TickBox = ({ checked, onChange, children, more }) => {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ marginBottom: 14, fontSize: 13, color: COLORS.dark, lineHeight: 1.5 }}>
      <label style={{ display: "flex", gap: 10, alignItems: "flex-start", cursor: "pointer" }}>
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} style={{ marginTop: 1, width: 18, height: 18, flexShrink: 0 }} />
        <span>{children}</span>
      </label>
      {more && (
        <div style={{ marginLeft: 28 }}>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} style={{ background: "none", border: "none", padding: 0, color: COLORS.green, fontWeight: 700, fontSize: 13, textDecoration: "underline", cursor: "pointer" }}>{open ? "Read less" : "Read more"}</button>
          {open && <div style={{ background: COLORS.greenPale, borderRadius: 10, padding: 12, marginTop: 4 }}>{more}</div>}
        </div>
      )}
    </div>
  );
};

const FindPage = ({ initialFilters, startRegister, openHouse }) => {
  const { houses, loadState, reload } = useHouses();
  const [filters, setFilters] = useState(initialFilters);
  const [registerModal, setRegisterModal] = useState(startRegister);
  const [seekerForm, setSeekerForm] = useState({ name: "", budget: "", location: "", bedrooms: "", moveIn: "", contact: "", email: "" });
  const [successMsg, setSuccessMsg] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [knowsChanges, setKnowsChanges] = useState(false);
  const [marketing, setMarketing] = useState(false); // optional news and offers
  const [registering, setRegistering] = useState(false);
  const [registerError, setRegisterError] = useState("");
  const [searchAlert, setSearchAlert] = useState(false); // true when the form was opened from an empty search
  const successRef = useRef(null);
  const { saved, save, waiting, finishSignUp, cancelSignUp } = useContext(Favourites);
  const waitingHouse = houses.find(h => h.id === waiting);
  const [onlySaved, setOnlySaved] = useState(false);
  const savedHouses = houses.filter(h => h.status === "available" && saved.includes(h.id));
  const goneCount = saved.length - savedHouses.length;

  const areaText = filters.location.trim().toLowerCase();
  const hasFilters = !!(areaText || filters.maxBudget || filters.bedrooms);
  const overBudget = h => !!filters.maxBudget && h.rent > parseInt(filters.maxBudget);
  const fitsAreaAndBedrooms = houses.filter(h => {
    if (h.status !== "available") return false;
    if (areaText && !h.location.toLowerCase().includes(areaText) && !h.area.toLowerCase().includes(areaText)) return false;
    if (filters.bedrooms && h.bedrooms !== parseInt(filters.bedrooms)) return false;
    return true;
  });
  const filtered = fitsAreaAndBedrooms.filter(h => !overBudget(h));
  // Nothing fits the budget: offer the 3 cheapest houses in the same area that cost more
  const closeMatches = areaText && filtered.length === 0
    ? fitsAreaAndBedrooms.filter(overBudget).sort((a, b) => a.rent - b.rent).slice(0, 3)
    : [];

  // A heart was pressed by someone who hasn't registered yet
  useEffect(() => {
    if (!waiting) return;
    setSearchAlert(false);
    setRegisterError("");
    setRegisterModal(true);
  }, [waiting]);

  const openRegister = () => {
    setSearchAlert(false);
    setRegisterModal(true);
  };

  // Open the sign-up form with the empty search already filled in
  const openSearchAlert = () => {
    setSeekerForm(f => ({ ...f, location: filters.location.trim(), budget: filters.maxBudget, bedrooms: filters.bedrooms }));
    setRegisterError("");
    setSearchAlert(true);
    setRegisterModal(true);
  };

  // The message is at the top of the page, so bring it into view on phones
  useEffect(() => {
    if (successMsg) successRef.current?.scrollIntoView?.({ block: "center" });
  }, [successMsg]);

  // Save the seeker to the database through the API. The free server can take up to a minute to wake up.
  const handleRegister = async () => {
    if (registering) return;
    const name = seekerForm.name.trim();
    // Store every number as 07... or 01... so the API can spot repeat sign-ups
    const contact = seekerForm.contact.replace(/[\s()-]/g, "").replace(/^\+?254/, "0");
    const email = seekerForm.email.trim();
    const budget = parseInt(seekerForm.budget);
    if (!name || !contact || !seekerForm.budget) {
      setRegisterError("Please fill in your name, phone number and budget."); return;
    }
    if (!/^0[17]\d{8}$/.test(contact)) {
      setRegisterError("Please enter a Kenyan phone number, for example 0712345678."); return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setRegisterError("Please check your email address, or leave it empty."); return;
    }
    if (!(budget > 0)) {
      setRegisterError("Please enter a budget above 0."); return;
    }
    if (!agreed || !knowsChanges) {
      setRegisterError("Please read the privacy notice and tick the first two boxes to continue."); return;
    }
    setRegistering(true);
    setRegisterError("");
    setSuccessMsg("");
    try {
      const res = await fetch(`${API_URL.replace(/\/+$/, "")}/api/seekers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact,
          budget,
          location: seekerForm.location.trim() || null,
          bedrooms: seekerForm.bedrooms === "" ? null : parseInt(seekerForm.bedrooms),
          move_in_date: seekerForm.moveIn || null,
          email: email || null,
          marketing,
          consent: agreed,
          consent_version: SEEKER_CONSENT_VERSION,
        }),
      });
      if (res.status === 429) {
        setRegisterError(`We couldn't save this search. Please ${PRIVACY_CONTACT} and we'll help you.`);
        return;
      }
      const body = await res.json().catch(() => null);
      if (!res.ok || !body || body.success !== true) throw new Error("Save failed");
      setSuccessMsg(waiting
        ? `${name}, you're registered, and ${waitingHouse ? waitingHouse.location : "the house"} is in your favourites. We'll WhatsApp you when a matching house comes up.`
        : searchAlert
        ? "Saved. We'll WhatsApp you when a matching house comes up."
        : `${name}, you're registered! We'll WhatsApp you when a matching house comes up.`);
      finishSignUp();
      setRegisterModal(false);
      setSeekerForm({ name: "", budget: "", location: "", bedrooms: "", moveIn: "", contact: "", email: "" });
      setAgreed(false);
      setKnowsChanges(false);
      setMarketing(false);
    } catch (err) {
      setRegisterError("We couldn't save your details right now. Please check your connection and press Register again.");
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ margin: "0 0 6px 0", fontSize: 30, fontWeight: 900, color: COLORS.dark, display: "flex", alignItems: "center", gap: 12 }}><IconCircle name="search" size={44} />Find Your House</h1>
        <p style={{ color: COLORS.gray, margin: 0 }}>Browse available houses or register to get personally matched</p>
      </div>

      {successMsg && (
        <div ref={successRef} role="status" style={{ background: COLORS.greenPale, border: `1px solid ${COLORS.greenLight}`, borderRadius: 12, padding: 16, marginBottom: 20, color: COLORS.greenLight, fontWeight: 600, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ display: "flex", flexShrink: 0 }}><Icon name="check" size={20} /></span><span>{successMsg}</span>
        </div>
      )}

      {/* Filters */}
      <div style={{ background: COLORS.white, borderRadius: 16, padding: 20, marginBottom: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, alignItems: "end" }}>
        <Input label="Location" value={filters.location} onChange={v => setFilters({ ...filters, location: v })} placeholder="e.g. Kasarani" />
        <Input label="Max Budget (KES)" value={filters.maxBudget} onChange={v => setFilters({ ...filters, maxBudget: v })} placeholder="e.g. 20000" type="number" />
        <Input label="Bedrooms" value={filters.bedrooms} onChange={v => setFilters({ ...filters, bedrooms: v })} options={BEDROOM_FILTER_OPTIONS} />
        <button onClick={() => setFilters(EMPTY_FILTERS)} style={{ background: COLORS.grayLight, color: COLORS.gray, border: "none", borderRadius: 10, padding: "10px 16px", fontWeight: 700, cursor: "pointer", height: 42, alignSelf: "end" }}>
          Clear
        </button>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <span style={{ color: COLORS.gray, fontSize: 14 }}>{loadState === "ready" && !onlySaved ? `${filtered.length} houses found` : ""}</span>
        {loadState === "ready" && (
          <button type="button" aria-pressed={onlySaved} onClick={() => setOnlySaved(!onlySaved)} style={{ marginLeft: "auto", background: onlySaved ? COLORS.green : COLORS.white, color: onlySaved ? COLORS.white : COLORS.green, border: `1.5px solid ${COLORS.green}`, borderRadius: 50, padding: "10px 16px", fontWeight: 700, cursor: "pointer", fontSize: 14, whiteSpace: "nowrap" }}>
            Favourites ({savedHouses.length})
          </button>
        )}
        <button onClick={openRegister} style={{ background: COLORS.orange, color: COLORS.white, border: "none", borderRadius: 50, padding: "10px 22px", fontWeight: 700, cursor: "pointer", fontSize: 14 }}>
          + Register
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", gap: 20 }}>
        {loadState === "loading" && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: 48, color: COLORS.gray }}>
            <IconCircle name="clock" style={{ marginBottom: 12 }} />
            <div style={{ fontSize: 18, fontWeight: 700 }}>Loading available houses...</div>
            <div style={{ marginTop: 8 }}>This can take up to a minute the first time. Thanks for waiting.</div>
          </div>
        )}
        {loadState === "error" && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: 48, color: COLORS.gray }}>
            <IconCircle name="alert" tone="orange" style={{ marginBottom: 12 }} />
            <div style={{ fontSize: 18, fontWeight: 700 }}>We couldn't load houses right now</div>
            <div style={{ marginTop: 8, marginBottom: 16 }}>Please check your connection and try again, or register so we can match you.</div>
            <button onClick={reload} style={{ background: COLORS.green, color: COLORS.white, border: "none", borderRadius: 10, padding: "10px 24px", fontWeight: 700, cursor: "pointer" }}>
              Try Again
            </button>
          </div>
        )}
        {loadState === "ready" && onlySaved && savedHouses.map(h => (
          <HouseCard key={h.id} house={h} onContact={openHouse} />
        ))}
        {loadState === "ready" && onlySaved && savedHouses.length === 0 && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "40px 16px", color: COLORS.gray }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.dark }}>No favourites yet</div>
            <div style={{ marginTop: 8 }}>Press the heart on a house to save it here.</div>
          </div>
        )}
        {loadState === "ready" && onlySaved && goneCount > 0 && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", color: COLORS.gray, fontSize: 14 }}>
            <div style={{ marginBottom: 8 }}>{goneCount === 1 ? "1 saved house is" : `${goneCount} saved houses are`} no longer available.</div>
            <button type="button" onClick={() => save(() => savedHouses.map(h => h.id))} style={{ background: COLORS.white, color: COLORS.green, border: `1.5px solid ${COLORS.green}`, borderRadius: 10, padding: "8px 16px", fontWeight: 700, cursor: "pointer" }}>Remove from favourites</button>
          </div>
        )}
        {loadState === "ready" && !onlySaved && filtered.map(h => (
          <HouseCard key={h.id} house={h} onContact={openHouse} />
        ))}
        {loadState === "ready" && !onlySaved && filtered.length === 0 && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "40px 16px", color: COLORS.gray }}>
            <IconCircle name="home" style={{ marginBottom: 12 }} />
            <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.dark, overflowWrap: "anywhere" }}>{hasFilters ? emptySearchMessage(filters) : "No houses listed yet"}</div>
            <div style={{ marginTop: 8, marginBottom: 20 }}>Leave your number and we'll WhatsApp you when a matching house comes up.</div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button onClick={openSearchAlert} style={{ background: COLORS.green, color: COLORS.white, border: "none", borderRadius: 10, padding: "12px 24px", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
                Tell me when one comes up
              </button>
              {hasFilters && (
                <button onClick={() => setFilters(EMPTY_FILTERS)} style={{ background: COLORS.white, color: COLORS.green, border: `1.5px solid ${COLORS.green}`, borderRadius: 10, padding: "12px 24px", fontWeight: 700, fontSize: 15, cursor: "pointer" }}>
                  Clear filters
                </button>
              )}
            </div>
          </div>
        )}
        {loadState === "ready" && !onlySaved && closeMatches.length > 0 && (
          <div style={{ gridColumn: "1/-1" }}>
            <h2 style={{ margin: "0 0 4px 0", fontSize: 20, fontWeight: 800, color: COLORS.dark }}>Close matches</h2>
            <div style={{ fontSize: 14, color: COLORS.gray }}>Same area, but above your budget.</div>
          </div>
        )}
        {loadState === "ready" && !onlySaved && closeMatches.map(h => (
          <HouseCard key={h.id} house={h} onContact={openHouse} />
        ))}
      </div>

      {/* Register Seeker Modal */}
      <Modal open={registerModal} onClose={() => { setRegisterModal(false); cancelSignUp(); }} title="Register">
        {waiting && <p style={{ background: COLORS.greenPale, color: COLORS.green, borderRadius: 10, padding: 12, margin: "0 0 12px 0", fontWeight: 700, fontSize: 14 }}>Register first to save favourites. We'll add {waitingHouse ? waitingHouse.location : "this house"} as soon as you're done.</p>}
        <p style={{ color: COLORS.gray, marginBottom: 16, fontSize: 14 }}>Tell us what you're looking for and we'll WhatsApp you when a matching house comes up. Registering is free.</p>
        <Input label="Full Name" value={seekerForm.name} onChange={v => setSeekerForm({ ...seekerForm, name: v })} required placeholder="e.g. John Kamau" />
        <Input label="Phone (WhatsApp)" value={seekerForm.contact} onChange={v => setSeekerForm({ ...seekerForm, contact: v })} required placeholder="e.g. 0712345678" />
        <Input label="Email (optional)" value={seekerForm.email} onChange={v => setSeekerForm({ ...seekerForm, email: v })} type="email" placeholder="e.g. john@example.com" hint="In case we can't reach you on WhatsApp." />
        <Input label="Max Budget (KES/month)" value={seekerForm.budget} onChange={v => setSeekerForm({ ...seekerForm, budget: v })} required type="number" placeholder="e.g. 20000" />
        <Input label="Preferred Location" value={seekerForm.location} onChange={v => setSeekerForm({ ...seekerForm, location: v })} placeholder="e.g. Kasarani, Rongai" />
        <Input label="Bedrooms Needed" value={seekerForm.bedrooms} onChange={v => setSeekerForm({ ...seekerForm, bedrooms: v })} options={BEDROOM_FILTER_OPTIONS} />
        <Input label="Preferred Move-in Date" value={seekerForm.moveIn} onChange={v => setSeekerForm({ ...seekerForm, moveIn: v })} type="date" />
        <PrivacyNotice
          summary="We use your details to find you a home and to call, WhatsApp or email you about it. We never sell them."
          choice="no law requires you to give us these details. Without your name, phone number and budget, we can't match you. Your email is optional."
          sharing="only the VacantConnect team. We ask you before sharing your name or number with a landlord."
          keeping="we keep your details while you're looking for a home. If you choose to get news and offers, we keep them until you opt out. Ask us to delete them at any time."
        />
        <TickBox checked={agreed} onChange={setAgreed} more={STORAGE_NOTE}>
          I am 18 or older, and I agree to VacantConnect using and storing my details to find me a home, as explained under Read more. <span style={{ color: COLORS.orange }}>*</span>
        </TickBox>
        <TickBox checked={knowsChanges} onChange={setKnowsChanges}>
          I understand that landlords can change the rent, and a house can be taken at any time. <span style={{ color: COLORS.orange }}>*</span>
        </TickBox>
        <TickBox checked={marketing} onChange={setMarketing}>
          <strong>Optional:</strong> Yes, send me new houses, tips and offers by WhatsApp, SMS or email. I can stop at any time.
        </TickBox>
        {registerError && (
          <div role="alert" style={{ background: "#FEE2E2", borderRadius: 10, padding: 12, marginBottom: 14, fontSize: 13, color: COLORS.red }}>
            {registerError}
          </div>
        )}
        <button onClick={handleRegister} disabled={registering} style={{ width: "100%", background: COLORS.green, color: COLORS.white, border: "none", borderRadius: 10, padding: 14, fontWeight: 800, fontSize: 15, cursor: registering ? "wait" : "pointer", opacity: registering ? 0.7 : 1 }}>
          {registering ? "Saving... this can take up to a minute" : "Register — FREE"}
        </button>
      </Modal>
    </div>
  );
};

// ─── HOUSE PAGE ───────────────────────────────────────────────────────────────

// Each house has its own address, ending in #house=<id>, so it can be shared.
const houseAddress = (id) => `${window.location.pathname}${window.location.search}#house=${id}`;
const houseInAddress = () => (window.location.hash.match(/^#house=([\w-]+)$/) || [])[1] || null;

const houseTitle = (house) => {
  const size = house.bedrooms === 0 ? "Bedsitter" : house.bedrooms ? `${house.bedrooms >= 4 ? "4+" : house.bedrooms} Bedroom` : "House";
  const place = house.area && house.area.toLowerCase() !== house.location.toLowerCase() ? `${house.location}, ${house.area}` : house.location;
  return `${size} for rent in ${place}`;
};
const depositLabel = (deposit) => deposit === 0 ? "No deposit" : `KES ${deposit.toLocaleString()}`;
const availableLabel = (date) => {
  const day = date ? new Date(`${date}T00:00`) : null;
  return day && day > new Date() ? day.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "Now";
};

// Only what the landlord answered. Older houses have fewer answers.
const houseFacts = (house) => [
  ["Bedrooms", house.bedrooms === 0 ? "Bedsitter" : house.bedrooms >= 4 ? "4 or more" : house.bedrooms],
  ["Bathroom", house.bathroom],
  ["Floor", house.floor],
  ["Kitchen", house.kitchen],
  ["Furnished", house.furnished === null ? "" : house.furnished ? "Yes" : "No"],
  ["Deposit", house.deposit === null ? "" : depositLabel(house.deposit)],
  ["Available from", availableLabel(house.available)],
].filter(([, answer]) => answer);

// Same area only: same number of bedrooms first, then the closest rent
const similarHouses = (house, houses) => {
  const same = (a, b) => !!a && a.toLowerCase() === b.toLowerCase();
  return houses
    .filter(h => h.id !== house.id && h.status === "available" && (same(h.area, house.area) || same(h.location, house.location)))
    .sort((a, b) => (b.bedrooms === house.bedrooms) - (a.bedrooms === house.bedrooms) || Math.abs(a.rent - house.rent) - Math.abs(b.rent - house.rent))
    .slice(0, 3);
};

const HousePage = ({ id, known, openHouse, goBack, onRegister, onSeeAll }) => {
  const { houses, loadState, reload } = useHouses();
  const [shareNote, setShareNote] = useState("");
  const listed = houses.find(h => h.id === id);
  // The card that was pressed is shown at once, while the latest list loads
  const house = listed || (loadState !== "ready" && known?.id === id ? known : null);
  const similar = house ? similarHouses(house, houses) : [];

  useEffect(() => setShareNote(""), [id]);

  const share = async () => {
    const link = { title: `${houseTitle(house)}, KES ${house.rent.toLocaleString()} a month`, url: `${window.location.origin}${houseAddress(id)}` };
    try {
      if (navigator.share) { await navigator.share(link); return; }
      await navigator.clipboard.writeText(link.url);
      setShareNote("Link copied");
    } catch (err) {
      if (err.name !== "AbortError") setShareNote(`Copy this link: ${link.url}`); // AbortError: they closed the share menu
    }
  };

  const heading = { margin: "0 0 12px 0", fontSize: 20, fontWeight: 800, color: COLORS.dark };
  const panel = { background: COLORS.white, borderRadius: 16, padding: 20, marginBottom: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" };
  const plainButton = { background: COLORS.white, color: COLORS.green, border: `1.5px solid ${COLORS.green}`, borderRadius: 10, padding: "10px 18px", fontWeight: 700, fontSize: 14, cursor: "pointer" };

  return (
    <main aria-label="House details" style={{ maxWidth: 1100, margin: "0 auto", padding: "20px 16px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, marginBottom: 16 }}>
        <button onClick={goBack} style={plainButton}>← Back</button>
        {house && (
          <div style={{ display: "flex", gap: 8 }}>
            <SaveButton id={house.id} style={plainButton} />
            <button onClick={share} style={plainButton}>Share</button>
          </div>
        )}
      </div>
      {shareNote && <div role="status" style={{ textAlign: "right", fontSize: 13, color: COLORS.gray, marginBottom: 12, overflowWrap: "anywhere" }}>{shareNote}</div>}

      {!house && (
        <div style={{ textAlign: "center", padding: "48px 16px", color: COLORS.gray }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.dark, marginBottom: 16 }}>
            {loadState === "loading" ? "Loading this house... this can take up to a minute" : loadState === "error" ? "We couldn't load this house right now" : "This house is no longer available"}
          </div>
          {loadState === "error" && <button onClick={reload} style={plainButton}>Try Again</button>}
          {loadState === "ready" && <button onClick={onSeeAll} style={plainButton}>See other houses</button>}
        </div>
      )}

      {house && (
        <>
          {house.photos.length > 0 && (
            <div style={{ borderRadius: 16, overflow: "hidden", marginBottom: 20 }}>
              <PhotoScroller key={house.id} photos={house.photos} place={house.location} height="min(460px, 60vh)" fit="contain" />
            </div>
          )}
          <h1 style={{ margin: "0 0 6px 0", fontSize: 26, fontWeight: 900, color: COLORS.dark, overflowWrap: "anywhere" }}>{houseTitle(house)}</h1>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: "4px 16px", marginBottom: 20 }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: COLORS.orange }}>KES {house.rent.toLocaleString()} <span style={{ fontSize: 14, fontWeight: 500, color: COLORS.gray }}>/ month</span></div>
            <div style={{ fontSize: 13, color: COLORS.gray }}>House no. {houseNumber(house.id)}</div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(320px, 100%), 1fr))", gap: "0 20px", alignItems: "start" }}>
            <div>
              <section style={panel}>
                <h2 style={heading}>House overview</h2>
                <dl style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 14, margin: 0 }}>
                  {houseFacts(house).map(([name, answer]) => (
                    <div key={name}>
                      <dt style={{ fontSize: 13, color: COLORS.gray }}>{name}</dt>
                      <dd style={{ margin: 0, fontWeight: 700, color: COLORS.dark }}>{answer}</dd>
                    </div>
                  ))}
                </dl>
              </section>
              {house.amenities.length > 0 && (
                <section style={panel}>
                  <h2 style={heading}>Features</h2>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>{house.amenities.map(a => <Badge key={a} color="green">{a}</Badge>)}</div>
                </section>
              )}
              {house.description && (
                <section style={panel}>
                  <h2 style={heading}>About this house</h2>
                  <p style={{ margin: 0, color: COLORS.dark, lineHeight: 1.6, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>{house.description}</p>
                </section>
              )}
            </div>
            <div>
              {SHOW_PAYMENT_STEPS && <PochiPayment house={house} />}
              <div style={{ ...panel, fontSize: 14, color: COLORS.gray }}>
                <div style={{ marginBottom: 12 }}>Not the right house? Register and we'll WhatsApp you when a better match comes up.</div>
                <button onClick={onRegister} style={{ ...plainButton, width: "100%" }}>Register free</button>
              </div>
            </div>
          </div>

          {similar.length > 0 && (
            <section style={{ marginTop: 12 }}>
              <h2 style={heading}>Similar houses nearby</h2>
              <div className="vc-similar" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(280px, 100%), 1fr))", gap: 20 }}>
                {similar.map(h => <HouseCard key={h.id} house={h} onContact={openHouse} />)}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
};

// ─── LIST PAGE ────────────────────────────────────────────────────────────────

// Same answers as the server's lists. An empty answer means "not stated".
const answers = (list) => [{ value: "", label: "Not stated" }, ...list.map(a => ({ value: a, label: a }))];
const BATHROOMS = answers(["1, own", "1, shared", "2", "3 or more"]);
const FLOORS = answers(["Ground", "1st", "2nd", "3rd", "4th", "5th", "6th or higher"]);
const KITCHENS = answers(["Open", "Closed", "None"]);
const YES_NO = [{ value: "", label: "Not stated" }, { value: "yes", label: "Yes" }, { value: "no", label: "No" }];
const EMPTY_LISTING = { landlordName: "", contact: "", location: "", area: "", rent: "", bedrooms: "", bathroom: "", floor: "", kitchen: "", furnished: "", deposit: "", amenities: [], available: "", description: "" };

const ListPage = () => {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(EMPTY_LISTING);
  const [success, setSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [ownsHouse, setOwnsHouse] = useState(false);
  const [photos, setPhotos] = useState([]); // [{ id, room, url }], where url holds the shrunk picture itself
  const [photoError, setPhotoError] = useState("");
  const [addingPhotos, setAddingPhotos] = useState(false);
  const photosInOrder = PHOTO_ROOMS.flatMap(room => photos.filter(p => p.room === room));

  // Shrink one at a time, so a cheap phone doesn't run out of memory
  const addPhotos = async (room, files) => {
    setPhotoError("");
    setAddingPhotos(true);
    const space = MAX_PHOTOS - photos.length;
    let failed = 0;
    for (const file of files.slice(0, space)) {
      try {
        const url = await shrinkPhoto(file);
        setPhotos(prev => [...prev, { id: `${Date.now()}-${Math.random()}`, room, url }]);
      } catch (err) {
        failed += 1;
      }
    }
    if (failed) setPhotoError("We couldn't open one or more of those photos. Please try different ones.");
    else if (files.length > space) setPhotoError(`You can add up to ${MAX_PHOTOS} photos. Remove one to add another.`);
    setAddingPhotos(false);
  };

  const amenityOptions = ["Water", "Electricity", "Parking", "Security", "Balcony", "WiFi", "Borehole", "Generator"];

  const toggleAmenity = (a) => {
    setForm(f => ({ ...f, amenities: f.amenities.includes(a) ? f.amenities.filter(x => x !== a) : [...f.amenities, a] }));
  };

  // Save the listing to the database through the API. The free server can take up to a minute to wake up.
  const handleSubmit = async () => {
    if (!form.landlordName || !form.contact || !form.location || !form.rent) {
      alert("Please fill in all required fields."); return;
    }
    if (saving) return;
    if (form.bedrooms === "") {
      setSaveError("Please press Edit and choose the number of bedrooms."); return;
    }
    if (!agreed || !ownsHouse) {
      setSaveError("Please read the privacy notice and tick both boxes to continue."); return;
    }
    if (photos.length === 0) {
      setSaveError("Please press Edit and add at least one photo."); return;
    }
    setSaving(true);
    setSaveError("");
    try {
      const res = await fetch(`${API_URL.replace(/\/+$/, "")}/api/houses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          landlord_name: form.landlordName.trim(),
          contact: form.contact.trim(),
          location: form.location.trim(),
          area: form.area.trim() || "Nairobi",
          rent: parseInt(form.rent),
          bedrooms: parseInt(form.bedrooms),
          bathroom: form.bathroom || null,
          floor: form.floor || null,
          kitchen: form.kitchen || null,
          furnished: form.furnished ? form.furnished === "yes" : null,
          deposit: form.deposit === "" ? null : parseInt(form.deposit),
          amenities: form.amenities,
          description: form.description.trim() || null,
          available_date: form.available || null,
          photos: photosInOrder.map(p => ({ room: p.room, data: p.url.split(",")[1] })),
          consent: agreed,
          consent_version: LANDLORD_CONSENT_VERSION,
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok || !body || body.success !== true || !body.data) throw new Error("Save failed");
      setSuccess(true);
    } catch (err) {
      setSaveError("We couldn't save your house right now. Please check your connection and press List My House again.");
    } finally {
      setSaving(false);
    }
  };

  if (success) return (
    <div style={{ maxWidth: 600, margin: "60px auto", padding: "0 24px", textAlign: "center" }}>
      <IconCircle name="check" size={88} style={{ marginBottom: 16 }} />
      <h2 style={{ fontSize: 28, fontWeight: 900, color: COLORS.green }}>House Listed Successfully!</h2>
      <p style={{ color: COLORS.gray, marginBottom: 24 }}>Your house is now live. We'll notify you the moment we find a match. Listing is free.</p>
      <div style={{ background: COLORS.greenPale, borderRadius: 16, padding: 20, marginBottom: 24, textAlign: "left" }}>
        <div style={{ fontWeight: 800, marginBottom: 12, color: COLORS.green, display: "flex", alignItems: "center", gap: 8 }}><Icon name="clipboard" size={18} />Next Steps:</div>
        {["Your house and photos are now public", "We match you with people looking for a house", "You confirm the viewing date", "Your tenant moves in"].map((s, i) => (
          <div key={i} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
            <div style={{ background: COLORS.green, color: COLORS.white, width: 20, height: 20, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 800, flexShrink: 0, marginTop: 2 }}>{i + 1}</div>
            <div style={{ fontSize: 14, color: COLORS.dark }}>{s}</div>
          </div>
        ))}
      </div>
      <button onClick={() => { setSuccess(false); setSaveError(""); setAgreed(false); setOwnsHouse(false); setPhotos([]); setPhotoError(""); setStep(1); setForm(EMPTY_LISTING); }} style={{ background: COLORS.green, color: COLORS.white, border: "none", borderRadius: 10, padding: "12px 28px", fontWeight: 700, cursor: "pointer" }}>
        List Another House
      </button>
    </div>
  );

  return (
    <div style={{ maxWidth: 700, margin: "0 auto", padding: "32px 24px" }}>
      <h1 style={{ margin: "0 0 6px 0", fontSize: 30, fontWeight: 900, color: COLORS.dark, display: "flex", alignItems: "center", gap: 12 }}><IconCircle name="home" size={44} />List Your House</h1>
      <p style={{ color: COLORS.gray, marginBottom: 24 }}>Listing your house is free.</p>

      {/* Steps indicator */}
      <div style={{ display: "flex", gap: 0, marginBottom: 28 }}>
        {[{ s: 1, l: "Basic Info" }, { s: 2, l: "Details" }, { s: 3, l: "Preview" }].map((item, i) => (
          <div key={item.s} style={{ display: "flex", alignItems: "center", flex: 1 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: step >= item.s ? COLORS.green : COLORS.grayLight, color: step >= item.s ? COLORS.white : COLORS.gray, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 14 }}>
                {step > item.s ? "✓" : item.s}
              </div>
              <div style={{ fontSize: 11, color: step >= item.s ? COLORS.green : COLORS.gray, marginTop: 4, fontWeight: 600 }}>{item.l}</div>
            </div>
            {i < 2 && <div style={{ height: 2, flex: 0.5, background: step > item.s ? COLORS.green : COLORS.grayLight, marginBottom: 18 }} />}
          </div>
        ))}
      </div>

      <div style={{ background: COLORS.white, borderRadius: 20, padding: 28, boxShadow: "0 2px 16px rgba(0,0,0,0.07)" }}>
        {step === 1 && (
          <div>
            <Input label="Your Full Name" value={form.landlordName} onChange={v => setForm({ ...form, landlordName: v })} required placeholder="e.g. James Mwangi" />
            <Input label="WhatsApp Number" value={form.contact} onChange={v => setForm({ ...form, contact: v })} required placeholder="e.g. 0712345678" />
            <Input label="House Location" value={form.location} onChange={v => setForm({ ...form, location: v })} required placeholder="e.g. Kasarani, Mirema Drive" />
            <Input label="County/Town" value={form.area} onChange={v => setForm({ ...form, area: v })} placeholder="e.g. Nairobi" />
            <Input label="Monthly Rent (KES)" value={form.rent} onChange={v => setForm({ ...form, rent: v })} required type="number" placeholder="e.g. 18000" />
            <button onClick={() => setStep(2)} style={{ width: "100%", background: COLORS.green, color: COLORS.white, border: "none", borderRadius: 10, padding: 14, fontWeight: 800, fontSize: 15, cursor: "pointer" }}>
              Next →
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <Input label="Number of Bedrooms" value={form.bedrooms} onChange={v => setForm({ ...form, bedrooms: v })} required options={[{ value: "", label: "Choose one" }, { value: "0", label: "Bedsitter" }, { value: "1", label: "1 Bedroom" }, { value: "2", label: "2 Bedrooms" }, { value: "3", label: "3 Bedrooms" }, { value: "4", label: "4+ Bedrooms" }]} />
            <div style={{ fontSize: 13, color: COLORS.gray, marginBottom: 10 }}>These are optional, but they help the right person choose your house.</div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "0 14px" }}>
              <Input label="Bathroom" value={form.bathroom} onChange={v => setForm({ ...form, bathroom: v })} options={BATHROOMS} />
              <Input label="Floor" value={form.floor} onChange={v => setForm({ ...form, floor: v })} options={FLOORS} />
              <Input label="Kitchen" value={form.kitchen} onChange={v => setForm({ ...form, kitchen: v })} options={KITCHENS} />
              <Input label="Furnished" value={form.furnished} onChange={v => setForm({ ...form, furnished: v })} options={YES_NO} />
            </div>
            <Input label="Deposit (KES)" value={form.deposit} onChange={v => setForm({ ...form, deposit: v })} type="number" placeholder="e.g. 7500" hint="Enter 0 if you don't ask for a deposit." />
            <Input label="Available From" value={form.available} onChange={v => setForm({ ...form, available: v })} type="date" />
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontWeight: 700, fontSize: 13, color: COLORS.dark, marginBottom: 8 }}>Amenities</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {amenityOptions.map(a => (
                  <button key={a} onClick={() => toggleAmenity(a)} style={{ padding: "6px 14px", borderRadius: 20, border: `2px solid ${form.amenities.includes(a) ? COLORS.green : COLORS.grayLight}`, background: form.amenities.includes(a) ? COLORS.greenPale : COLORS.white, color: form.amenities.includes(a) ? COLORS.green : COLORS.gray, fontWeight: 600, fontSize: 13, cursor: "pointer" }}>
                    {form.amenities.includes(a) ? "✓ " : ""}{a}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: "block", fontWeight: 700, fontSize: 13, color: COLORS.dark, marginBottom: 6 }}>Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe your house — floor type, compound, nearby landmarks..." style={{ width: "100%", padding: "10px 14px", borderRadius: 10, border: `1.5px solid ${COLORS.grayLight}`, fontSize: 14, color: COLORS.dark, minHeight: 100, resize: "vertical", boxSizing: "border-box", outline: "none" }} />
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: COLORS.dark, marginBottom: 4 }}>Photos <span style={{ color: COLORS.orange }}>*</span></div>
              <div style={{ fontSize: 13, color: COLORS.gray, marginBottom: 10, lineHeight: 1.5 }}>Add 1 to {MAX_PHOTOS} photos. Choose a room, then pick its photos. Only use photos you took or are allowed to share, and avoid faces, house numbers and documents.</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {PHOTO_ROOMS.map(room => (
                  <label key={room} className="vc-add-photo" style={{ position: "relative", display: "inline-flex", alignItems: "center", minHeight: 44, padding: "6px 14px", borderRadius: 22, border: `2px dashed ${COLORS.green}`, color: COLORS.green, fontWeight: 600, fontSize: 13, cursor: "pointer", opacity: addingPhotos ? 0.6 : 1 }}>
                    + {room}
                    <input type="file" accept="image/*" multiple disabled={addingPhotos} aria-label={`Add photos: ${room}`}
                      onChange={e => { const files = [...e.target.files]; e.target.value = ""; addPhotos(room, files); }}
                      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0, cursor: "pointer" }} />
                  </label>
                ))}
              </div>
              {addingPhotos && <div role="status" style={{ fontSize: 13, color: COLORS.gray, marginTop: 8 }}>Adding photos...</div>}
              {photoError && <div role="alert" style={{ background: "#FEE2E2", borderRadius: 10, padding: 12, marginTop: 10, fontSize: 13, color: COLORS.red }}>{photoError}</div>}
              {photos.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))", gap: 10, marginTop: 12 }}>
                  {photosInOrder.map(p => (
                    <div key={p.id} style={{ position: "relative" }}>
                      <img src={p.url} alt={p.room} style={{ width: "100%", height: 100, objectFit: "cover", borderRadius: 10, display: "block" }} />
                      <div style={{ fontSize: 12, color: COLORS.gray, marginTop: 2 }}>{p.room}</div>
                      <button type="button" aria-label={`Remove photo: ${p.room}`} onClick={() => { setPhotoError(""); setPhotos(prev => prev.filter(x => x.id !== p.id)); }} style={{ position: "absolute", top: 0, right: 0, width: 44, height: 44, border: "none", borderRadius: 10, background: "rgba(0,0,0,0.55)", color: COLORS.white, fontSize: 16, cursor: "pointer", padding: 0 }}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setStep(1)} style={{ flex: 1, background: COLORS.grayLight, color: COLORS.gray, border: "none", borderRadius: 10, padding: 14, fontWeight: 700, cursor: "pointer" }}>← Back</button>
              <button onClick={() => setStep(3)} style={{ flex: 2, background: COLORS.green, color: COLORS.white, border: "none", borderRadius: 10, padding: 14, fontWeight: 800, cursor: "pointer" }}>Preview →</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h3 style={{ margin: "0 0 16px 0", color: COLORS.dark }}>Review Your Listing</h3>
            {photos.length > 0 && (
              <div style={{ borderRadius: 12, overflow: "hidden", marginBottom: 16 }}>
                <PhotoScroller photos={photosInOrder} place={form.location} height={240} />
              </div>
            )}
            <div style={{ background: COLORS.grayLight, borderRadius: 12, padding: 16, marginBottom: 20 }}>
              {[
                ["Landlord", form.landlordName], ["Contact", form.contact], ["Location", form.location + (form.area ? `, ${form.area}` : "")],
                ["Rent", `KES ${parseInt(form.rent || 0).toLocaleString()}/month`], ["Bedrooms", form.bedrooms === "0" ? "Bedsitter" : form.bedrooms || "Not chosen"],
                ...[["Bathroom", form.bathroom], ["Floor", form.floor], ["Kitchen", form.kitchen], ["Furnished", form.furnished && (form.furnished === "yes" ? "Yes" : "No")],
                  ["Deposit", form.deposit !== "" && depositLabel(parseInt(form.deposit))]].filter(([, answer]) => answer),
                ["Available", form.available || "Immediately"], ["Amenities", form.amenities.join(", ") || "None specified"],
              ].map(([k, v]) => (
                <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${COLORS.white}`, fontSize: 14 }}>
                  <span style={{ color: COLORS.gray, fontWeight: 600 }}>{k}</span>
                  <span style={{ color: COLORS.dark, fontWeight: 700, textAlign: "right", maxWidth: "60%" }}>{v}</span>
                </div>
              ))}
            </div>
            <div style={{ background: COLORS.orangePale, borderRadius: 10, padding: 12, marginBottom: 20, fontSize: 13, color: COLORS.orange, display: "flex", alignItems: "center", gap: 8 }}>
              <Icon name="bulb" size={18} /><span><strong>Free listing.</strong> You pay nothing to list your house.</span>
            </div>
            <PrivacyNotice
              summary="We use your details to list your house and to contact you about it. Your photos will be public. Your name and number are not shown on the public listing. You pay nothing."
              choice="no law requires you to give us these details. Without your name, number, location and rent, we can't list your house."
              sharing="the VacantConnect team, and people we match with your house. The house details, photos and description are public, so please don't put your number in the description."
              keeping="we keep your details while your house is listed with us. Ask us to take the listing down or delete your details at any time."
            />
            <TickBox checked={ownsHouse} onChange={setOwnsHouse}>
              I own this house or have permission to list it, and the details and photos are true. <span style={{ color: COLORS.orange }}>*</span>
            </TickBox>
            <TickBox checked={agreed} onChange={setAgreed} more={STORAGE_NOTE}>
              I am 18 or older. I agree to my house and photos being public, to my name and number going to people matched with my house, and to VacantConnect storing my details as explained under Read more. <span style={{ color: COLORS.orange }}>*</span>
            </TickBox>
            {saveError && (
              <div role="alert" style={{ background: "#FEE2E2", borderRadius: 10, padding: 12, marginBottom: 16, fontSize: 13, color: COLORS.red }}>
                {saveError}
              </div>
            )}
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => { setSaveError(""); setStep(2); }} disabled={saving} style={{ flex: 1, background: COLORS.grayLight, color: COLORS.gray, border: "none", borderRadius: 10, padding: 14, fontWeight: 700, cursor: saving ? "not-allowed" : "pointer" }}>← Edit</button>
              <button onClick={handleSubmit} disabled={saving} style={{ flex: 2, background: COLORS.green, color: COLORS.white, border: "none", borderRadius: 10, padding: 14, fontWeight: 800, cursor: saving ? "wait" : "pointer", fontSize: 15, opacity: saving ? 0.7 : 1 }}>{saving ? "Saving... this can take up to a minute" : "List My House"}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── ADMIN DASHBOARD ──────────────────────────────────────────────────────────

const IDLE_LOCK_MS = 15 * 60 * 1000;
const TOO_MANY_GUESSES = "Too many wrong passwords. Try again in 15 minutes.";
const adminFetch = (path, adminKey, options = {}) =>
  fetch(`${API_URL.replace(/\/+$/, "")}${path}`, { ...options, headers: { "content-type": "application/json", "x-admin-key": adminKey } });

const HOUSE_STATUS = {
  available: { label: "On the site", color: "green" },
  suspended: { label: "Hidden", color: "gray" },
  taken: { label: "Taken", color: "orange" },
};

// Every house, hidden ones too. Only shown once the server has accepted the password.
const AdminHouses = ({ ask }) => {
  const [houses, setHouses] = useState([]);
  const [loadState, setLoadState] = useState("loading"); // "loading" | "ready" | "error"
  const [busyId, setBusyId] = useState(null); // one change at a time
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const body = await ask("/api/admin/houses");
      if (!body) return;
      setHouses(body.data.map(row => ({ ...toCardHouse(row), landlordName: row.landlord_name, contact: row.contact })));
      setLoadState("ready");
    } catch (err) {
      setLoadState("error");
    }
  };
  useEffect(() => { load(); }, []);

  // After every change the list is loaded again, so it always shows what the server really has
  const change = async (house, options) => {
    if (busyId) return;
    setBusyId(house.id);
    setError("");
    try {
      if (!await ask(`/api/houses/${house.id}`, options)) return;
    } catch (err) {
      setError(err.reason || `That did not work for ${house.location}. The list below shows how things are now.`);
    }
    await load();
    setBusyId(null);
  };
  const setStatus = (house, status) => change(house, { method: "PATCH", body: JSON.stringify({ status }) });
  const remove = (house) => {
    if (busyId) return;
    if (window.confirm(`Delete this house and its photos for good? This can't be undone.\n\n${house.location}, KES ${house.rent.toLocaleString()}, house number ${houseNumber(house.id)}`)) change(house, { method: "DELETE" });
  };

  const button = (background, color) => ({ flex: 1, background, color, border: "none", borderRadius: 10, padding: "10px 12px", fontWeight: 700, fontSize: 14, cursor: "pointer", opacity: busyId ? 0.6 : 1 });
  const onSite = houses.filter(h => h.status === "available").length;
  const hidden = houses.filter(h => h.status === "suspended").length;
  const taken = houses.length - onSite - hidden;

  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900, color: COLORS.dark }}>Your houses</h1>
      {loadState === "loading" && <p style={{ color: COLORS.gray }}>Loading houses...</p>}
      {loadState === "error" && (
        <div role="alert" style={{ margin: "16px 0" }}>
          <p style={{ color: COLORS.red }}>We couldn't load the houses right now.</p>
          <button onClick={() => { setLoadState("loading"); setError(""); load(); }} style={{ ...button(COLORS.green, COLORS.white), flex: "none" }}>Try Again</button>
        </div>
      )}
      {loadState === "ready" && (
        <>
          <p style={{ margin: "4px 0 20px", color: COLORS.gray, fontSize: 14 }}>{`${houses.length} ${houses.length === 1 ? "house" : "houses"}: ${onSite} on the site, ${hidden} hidden${taken ? `, ${taken} taken` : ""}`}</p>
          {error && <p role="alert" style={{ color: COLORS.red, fontSize: 14 }}>{error}</p>}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))", gap: 20 }}>
            {houses.map(h => {
              const status = HOUSE_STATUS[h.status] || { label: h.status, color: "gray" };
              return (
                <article key={h.id} aria-label={h.location} style={{ background: COLORS.white, borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", display: "flex", flexDirection: "column" }}>
                  {h.photos.length ? <PhotoScroller photos={h.photos} place={h.location} height={220} /> : <div style={{ height: 220, display: "flex", alignItems: "center", justifyContent: "center", background: COLORS.grayLight, color: COLORS.gray }}>No photos</div>}
                  <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8, flex: 1, fontSize: 14, color: COLORS.gray, overflowWrap: "anywhere" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: 17, color: COLORS.dark }}>{h.location}</div>
                        <div>{h.area}</div>
                      </div>
                      <span style={{ whiteSpace: "nowrap" }}><Badge color={status.color}>{status.label}</Badge></span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 16, color: COLORS.orange }}>KES {h.rent.toLocaleString()} a month</div>
                    {bedroomsLabel(h.bedrooms) && <div>{bedroomsLabel(h.bedrooms)}</div>}
                    {h.description && <div>{h.description}</div>}
                    <div style={{ borderTop: `1px solid ${COLORS.grayLight}`, paddingTop: 8 }}>
                      <div style={{ fontSize: 12 }}>Landlord</div>
                      <div style={{ fontWeight: 700, color: COLORS.dark }}>{h.landlordName}</div>
                      <a href={`tel:${h.contact}`} style={{ color: COLORS.green, fontWeight: 700 }}>{h.contact}</a>
                    </div>
                    <div style={{ fontSize: 12 }}>House number {houseNumber(h.id)}, listed {new Date(h.listedDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</div>
                    <div style={{ display: "flex", gap: 10, marginTop: "auto", paddingTop: 8 }}>
                      {h.status === "available"
                        ? <button disabled={!!busyId} onClick={() => setStatus(h, "suspended")} style={button(COLORS.orangePale, COLORS.orange)}>Hide</button>
                        : <button disabled={!!busyId} onClick={() => setStatus(h, "available")} style={button(COLORS.greenPale, COLORS.green)}>Show on site</button>}
                      <button disabled={!!busyId} onClick={() => remove(h)} style={button("#FFEBEE", COLORS.red)}>Delete</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
};

const shortDate = (date) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const homeLabel = (bedrooms) => bedrooms === 0 ? "Bedsitter" : bedrooms ? `${bedrooms} bedroom${bedrooms === 1 ? "" : "s"}` : "Any size";

// Houses on the site that fit a search. No area or no bedrooms given means anything fits.
// "Kasarani or Ruiru" fits a house in Kasarani, but "Ruiru, Nairobi" does not fit all of Nairobi.
const housesFor = (search, houses) => {
  const wanted = (search.location || "").trim().toLowerCase();
  return houses.filter(h => {
    const place = h.location.trim().toLowerCase();
    return h.status === "available" && h.rent <= search.budget
      && (!Number.isInteger(search.bedrooms) || h.bedrooms === search.bedrooms)
      && (!wanted || place.includes(wanted) || h.area.toLowerCase().includes(wanted) || (!!place && wanted.includes(place)));
  });
};

// Sign-ups from before consent was recorded were promised deletion after 6 months
const deletionDate = (searches) => {
  const old = searches.filter(s => !s.consent_version).map(s => { const d = new Date(s.created_at); d.setMonth(d.getMonth() + 6); return d; });
  return old.length ? new Date(Math.min(...old)) : null;
};

// Opens WhatsApp with a message ready. Nothing is sent until the owner presses send there.
const personWhatsAppLink = ({ name, contact, searches, matches }) => {
  const area = searches[0].location;
  const site = window.location.origin + window.location.pathname;
  const text = [
    `Hello ${name}, this is VacantConnect. This number was registered with us to find a house${area ? ` in ${area}` : ""}. Did you request this? If not, tell us and we'll delete your details.`,
    ...(matches.length ? [matches.length === 1 ? "This house may suit you:" : "These houses may suit you:"] : []),
    ...matches.slice(0, 3).map(h => `${homeLabel(h.bedrooms) === "Any size" ? "House" : homeLabel(h.bedrooms)} in ${h.location}, KES ${h.rent.toLocaleString()} a month: ${site}#house=${h.id}`),
  ].join("\n\n");
  return `https://wa.me/${contact.replace(/^0/, "254").replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
};

// Everyone who registered: one card per phone number, with all their searches
const AdminPeople = ({ ask }) => {
  const [people, setPeople] = useState([]);
  const [loadState, setLoadState] = useState("loading"); // "loading" | "ready" | "error"
  const [busyId, setBusyId] = useState(null); // one change at a time
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const replies = await Promise.all([ask("/api/seekers"), ask("/api/admin/houses")]);
      if (!replies.every(Boolean)) return;
      const houses = replies[1].data.map(toCardHouse);
      const byNumber = new Map();
      replies[0].data.forEach(row => byNumber.set(row.contact, [...(byNumber.get(row.contact) || []), row]));
      setPeople([...byNumber.values()].map(searches => ({ // newest search first
        id: searches[0].id,
        name: searches[0].name,
        contact: searches[0].contact,
        email: searches.map(s => s.email).find(Boolean),
        news: !!searches[0].marketing_consent_at,
        looking: searches.some(s => s.status === "searching"),
        deleteBy: deletionDate(searches),
        searches,
        matches: houses.filter(h => searches.some(s => s.status === "searching" && housesFor(s, [h]).length)),
      })));
      setLoadState("ready");
    } catch (err) {
      setLoadState("error");
    }
  };
  useEffect(() => { load(); }, []);

  // After every change the list is loaded again, so it always shows what the server really has
  const change = async (person, options) => {
    if (busyId) return;
    setBusyId(person.id);
    setError("");
    try {
      if (!await ask(`/api/seekers/${person.id}`, options)) return;
    } catch (err) {
      setError(err.reason || `That did not work for ${person.name}. The list below shows how things are now.`);
    }
    await load();
    setBusyId(null);
  };
  const setStatus = (person, status) => change(person, { method: "PATCH", body: JSON.stringify({ status }) });
  const remove = (person) => {
    if (busyId) return;
    const count = person.searches.length;
    if (window.confirm(`Delete all details for ${person.name}, ${person.contact}? This removes ${count} ${count === 1 ? "search" : "searches"} for good and can't be undone.`)) change(person, { method: "DELETE" });
  };

  const button = (background, color) => ({ flex: 1, background, color, border: "none", borderRadius: 10, padding: "10px 12px", fontWeight: 700, fontSize: 14, cursor: "pointer", opacity: busyId ? 0.6 : 1 });
  const looking = people.filter(p => p.looking);
  const found = people.filter(p => !p.looking);

  const personCard = (p) => {
    const daysLeft = p.deleteBy && (p.deleteBy - Date.now()) / (24 * 60 * 60 * 1000);
    return (
      <article key={p.contact} aria-label={p.name} style={{ background: COLORS.white, borderRadius: 16, padding: 16, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", display: "flex", flexDirection: "column", gap: 10, fontSize: 14, color: COLORS.gray, overflowWrap: "anywhere" }}>
        <div>
          <div style={{ fontWeight: 800, fontSize: 17, color: COLORS.dark }}>{p.name}</div>
          <a href={`tel:${p.contact}`} style={{ color: COLORS.green, fontWeight: 700 }}>{p.contact}</a>
          {p.email && <div>{p.email}</div>}
        </div>
        {p.searches.map(s => (
          <div key={s.id} style={{ borderTop: `1px solid ${COLORS.grayLight}`, paddingTop: 8 }}>
            <div style={{ fontWeight: 700, color: COLORS.dark }}>{`${homeLabel(s.bedrooms)} in ${s.location || "any area"}, up to KES ${Number(s.budget).toLocaleString()}`}</div>
            <div style={{ fontSize: 12 }}>{`Registered ${shortDate(s.created_at)}${s.name !== p.name ? ` as ${s.name}` : ""}${s.move_in_date ? `, moving in ${shortDate(s.move_in_date)}` : ""}`}</div>
          </div>
        ))}
        {p.looking && (
          <div style={{ background: p.matches.length ? COLORS.greenPale : COLORS.grayLight, borderRadius: 10, padding: 10 }}>
            {p.matches.length ? <div style={{ fontWeight: 700, color: COLORS.green }}>Matching houses</div> : "No matching house on the site now."}
            {p.matches.map(h => <a key={h.id} href={houseAddress(h.id)} target="_blank" rel="noopener noreferrer" style={{ display: "block", padding: "6px 0", color: COLORS.green }}>{[h.location, bedroomsLabel(h.bedrooms), `KES ${h.rent.toLocaleString()}`].filter(Boolean).join(", ")}</a>)}
          </div>
        )}
        <div style={{ fontSize: 12 }}>{p.news ? "Said yes to news and offers" : "No news or offers"}</div>
        {p.deleteBy && <div style={{ fontSize: 12, fontWeight: 700, color: daysLeft <= 30 ? COLORS.red : COLORS.gray }}>{`${daysLeft <= 0 ? "Delete now: we promised by" : "Delete by"} ${shortDate(p.deleteBy)}`}</div>}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto" }}>
          <a href={personWhatsAppLink(p)} target="_blank" rel="noopener noreferrer" style={{ ...button(COLORS.green, COLORS.white), opacity: 1, flex: "1 0 100%", boxSizing: "border-box", textAlign: "center", textDecoration: "none" }}>Message on WhatsApp</a>
          {p.looking
            ? <button disabled={!!busyId} onClick={() => setStatus(p, "matched")} style={button(COLORS.greenPale, COLORS.green)}>Found a house</button>
            : <button disabled={!!busyId} onClick={() => setStatus(p, "searching")} style={button(COLORS.orangePale, COLORS.orange)}>Still looking</button>}
          <button disabled={!!busyId} onClick={() => remove(p)} style={button("#FFEBEE", COLORS.red)}>Delete details</button>
        </div>
      </article>
    );
  };
  const group = (title, list) => list.length > 0 && (
    <section aria-label={title} style={{ marginBottom: 28 }}>
      <h2 style={{ fontSize: 18, fontWeight: 800, color: COLORS.dark, margin: "0 0 12px" }}>{title}</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))", gap: 20 }}>{list.map(personCard)}</div>
    </section>
  );

  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900, color: COLORS.dark }}>People who registered</h1>
      {loadState === "loading" && <p style={{ color: COLORS.gray }}>Loading people...</p>}
      {loadState === "error" && (
        <div role="alert" style={{ margin: "16px 0" }}>
          <p style={{ color: COLORS.red }}>We couldn't load the people right now.</p>
          <button onClick={() => { setLoadState("loading"); setError(""); load(); }} style={{ ...button(COLORS.green, COLORS.white), flex: "none" }}>Try Again</button>
        </div>
      )}
      {loadState === "ready" && (
        <>
          <p style={{ margin: "4px 0 20px", color: COLORS.gray, fontSize: 14 }}>{people.length ? `${people.length} ${people.length === 1 ? "person" : "people"}: ${looking.length} looking, ${found.length} found a house` : "Nobody has registered yet."}</p>
          {error && <p role="alert" style={{ color: COLORS.red, fontSize: 14 }}>{error}</p>}
          {group("Looking", looking)}
          {group("Found a house", found)}
        </>
      )}
    </main>
  );
};

const PAYMENT_STATUS = {
  paid: { label: "Paid", color: "orange" },
  number_sent: { label: "Number sent", color: "green" },
  finished: { label: "Finished", color: "gray" },
  refund_due: { label: "Refund needed", color: "orange" },
  refunded: { label: "Refunded", color: "gray" },
};
const EMPTY_PAYMENT = { house_id: "", phone: "", amount: String(SEEKER_FEE), mpesa_ref: "" };
const kes = (amount) => `KES ${amount.toLocaleString()}`;
const shortTime = (date) => `${shortDate(date)}, ${new Date(date).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;

// Opens WhatsApp with the landlord's number ready. Nothing is sent until the owner presses send there.
const landlordWhatsAppLink = (payment, house) => {
  const text = [
    `Hello, this is VacantConnect. We have received your ${kes(payment.amount)} (M-Pesa code ${payment.mpesa_ref}). Thank you.`,
    `The house: ${house.location}, ${kes(house.rent)} a month. ${window.location.origin}${houseAddress(house.id)}`,
    `The landlord: ${house.landlordName}, ${house.contact}`,
    `If the house is already taken, or the landlord doesn't answer two calls and a WhatsApp message within 24 hours from now, tell us and we'll refund your ${kes(payment.amount)}.`,
  ].join("\n\n");
  return `https://wa.me/${payment.phone.replace(/^0/, "254")}?text=${encodeURIComponent(text)}`;
};

// Payments the owner has checked by hand. Records only: nothing here takes or sends money.
const AdminPayments = ({ ask }) => {
  const [payments, setPayments] = useState([]);
  const [houses, setHouses] = useState([]);
  const [loadState, setLoadState] = useState("loading"); // "loading" | "ready" | "error"
  const [form, setForm] = useState(null); // the new payment being typed
  const [refundCodes, setRefundCodes] = useState({}); // payment id -> code being typed
  const [busy, setBusy] = useState(false); // one change at a time
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const replies = await Promise.all([ask("/api/admin/payments"), ask("/api/admin/houses")]);
      if (!replies.every(Boolean)) return;
      setPayments(replies[0].data);
      setHouses(replies[1].data.map(row => ({ ...toCardHouse(row), landlordName: row.landlord_name, contact: row.contact })));
      setLoadState("ready");
    } catch (err) {
      setLoadState("error");
    }
  };
  useEffect(() => { load(); }, []);

  // After every change the list is loaded again, so it always shows what the server really has
  const change = async (path, method, data, failure) => {
    if (busy) return;
    setBusy(true);
    setError("");
    let worked = true;
    try {
      if (!await ask(path, { method, body: data && JSON.stringify(data) })) return;
    } catch (err) {
      worked = false;
      setError(err.reason || failure);
    }
    await load();
    setBusy(false);
    return worked;
  };
  const step = (p, action, more) => change(`/api/admin/payments/${p.id}`, "PATCH", { action, ...more }, `That did not work for payment ${p.mpesa_ref}. The list below shows how things are now.`);
  const save = async (e) => {
    e.preventDefault();
    if (await change("/api/admin/payments", "POST", form, "We couldn't save this payment. Check the list below before trying again.")) setForm(null);
  };
  const remove = (p) => {
    if (window.confirm(`Remove payment ${p.mpesa_ref} from your list? Only do this if you typed it by mistake. It doesn't move any money.`)) {
      change(`/api/admin/payments/${p.id}`, "DELETE", undefined, `That did not work for payment ${p.mpesa_ref}. The list below shows how things are now.`);
    }
  };

  const button = (background, color) => ({ flex: "1 1 120px", boxSizing: "border-box", minHeight: 44, background, color, border: "none", borderRadius: 10, padding: "10px 12px", fontWeight: 700, fontSize: 14, fontFamily: "inherit", textAlign: "center", textDecoration: "none", cursor: "pointer", opacity: busy ? 0.6 : 1 });
  const MAIN = [COLORS.green, COLORS.white], SOFT = [COLORS.greenPale, COLORS.green], WARN = [COLORS.orangePale, COLORS.orange], QUIET = [COLORS.grayLight, COLORS.gray];
  const action = (label, colors, onClick) => <button disabled={busy} onClick={onClick} style={button(...colors)}>{label}</button>;
  const total = (list) => list.reduce((sum, p) => sum + p.amount, 0);
  const isClosed = (p) => p.status === "finished" || p.status === "refunded";
  const owed = payments.filter(p => p.status === "refund_due");
  const field = { width: "100%", boxSizing: "border-box", padding: "10px 12px", borderRadius: 10, border: `2px solid ${COLORS.grayLight}`, fontSize: 16, fontFamily: "inherit", background: COLORS.white };
  const input = (label, key, more) => (
    <label style={{ display: "block", marginBottom: 12, fontSize: 14, fontWeight: 700, color: COLORS.dark }}>
      <span style={{ display: "block", marginBottom: 4 }}>{label}</span>
      <input value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} autoComplete="off" style={field} {...more} />
    </label>
  );
  const housesToChoose = [...houses].sort((a, b) => (b.status === "available") - (a.status === "available"));

  const paymentCard = (p) => {
    const house = houses.find(h => h.id === p.house_id);
    const status = PAYMENT_STATUS[p.status] || { label: p.status, color: "gray" };
    const deadline = p.number_sent_at && new Date(new Date(p.number_sent_at).getTime() + 24 * 60 * 60 * 1000);
    const over = deadline && deadline <= Date.now();
    return (
      <article key={p.id} aria-label={`Payment ${p.mpesa_ref}`} style={{ background: COLORS.white, borderRadius: 16, padding: 16, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", display: "flex", flexDirection: "column", gap: 10, fontSize: 14, color: COLORS.gray, overflowWrap: "anywhere" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: 17, color: COLORS.dark }}>{kes(p.amount)}</div>
            {p.phone ? <a href={`tel:${p.phone}`} style={{ color: COLORS.green, fontWeight: 700 }}>{p.phone}</a> : <div>Number deleted</div>}
          </div>
          <span style={{ whiteSpace: "nowrap" }}><Badge color={status.color}>{status.label}</Badge></span>
        </div>
        <div style={{ fontWeight: 700, color: COLORS.dark }}>{p.house_label}</div>
        <div style={{ fontSize: 12 }}>{`M-Pesa code ${p.mpesa_ref}, added ${shortDate(p.created_at)}`}</div>
        {p.refund_ref && <div style={{ fontSize: 12 }}>{`Refund code ${p.refund_ref}`}</div>}
        {p.status === "number_sent" && deadline && <div style={{ fontWeight: 700, color: over ? COLORS.red : COLORS.dark }}>{over ? `The 24 hours ended ${shortTime(deadline)}. Did they reach the landlord?` : `The 24 hours end ${shortTime(deadline)}`}</div>}
        {p.status === "paid" && !house && <div style={{ fontWeight: 700, color: COLORS.red }}>You deleted this house, so there is no landlord number to send. Refund this payment.</div>}
        {p.status === "paid" && house && house.status !== "available" && <div style={{ fontWeight: 700, color: COLORS.red }}>This house is not on the site now. Check that it is still free before you send the number.</div>}
        {p.status === "refund_due" && (
          <label style={{ fontWeight: 700, color: COLORS.dark }}>
            <span style={{ display: "block", marginBottom: 4 }}>Refund's M-Pesa code</span>
            <input value={refundCodes[p.id] || ""} onChange={e => setRefundCodes({ ...refundCodes, [p.id]: e.target.value })} autoComplete="off" autoCapitalize="characters" style={field} />
          </label>
        )}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: "auto" }}>
          {p.status === "paid" && house && <a href={landlordWhatsAppLink(p, house)} target="_blank" rel="noopener noreferrer" style={{ ...button(...MAIN), opacity: 1, flexBasis: "100%" }}>Send landlord's number</a>}
          {p.status === "paid" && house && action("I sent the number", SOFT, () => step(p, "number_sent"))}
          {p.status === "number_sent" && action("Finished", SOFT, () => step(p, "finished"))}
          {(p.status === "paid" || p.status === "number_sent") && action("Refund needed", WARN, () => step(p, "refund_due"))}
          {p.status === "refund_due" && action("I sent the refund", SOFT, () => step(p, "refunded", { refund_ref: refundCodes[p.id] || "" }))}
          {(p.status === "finished" || p.status === "refund_due") && house && house.status === "available" && action("Mark house as taken", WARN, () => change(`/api/houses/${house.id}`, "PATCH", { status: "taken" }, `That did not work for ${house.location}. The list below shows how things are now.`))}
          {p.status === "paid" ? action("Remove entry", QUIET, () => remove(p)) : p.phone && action("Undo", QUIET, () => step(p, "undo"))}
        </div>
      </article>
    );
  };
  const group = (title, list) => list.length > 0 && (
    <section aria-label={title} style={{ marginBottom: 28 }}>
      <h2 style={{ fontSize: 18, fontWeight: 800, color: COLORS.dark, margin: "0 0 12px" }}>{title}</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(300px, 100%), 1fr))", gap: 20 }}>{list.map(paymentCard)}</div>
    </section>
  );

  return (
    <main style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900, color: COLORS.dark }}>Payments</h1>
      {loadState === "loading" && <p style={{ color: COLORS.gray }}>Loading payments...</p>}
      {loadState === "error" && (
        <div role="alert" style={{ margin: "16px 0" }}>
          <p style={{ color: COLORS.red }}>We couldn't load the payments right now.</p>
          <button onClick={() => { setLoadState("loading"); setError(""); load(); }} style={{ ...button(...MAIN), flex: "none" }}>Try Again</button>
        </div>
      )}
      {loadState === "ready" && (
        <>
          <p style={{ margin: "4px 0", color: COLORS.gray, fontSize: 14 }}>{`Received ${kes(total(payments))}. Refunded ${kes(total(payments.filter(p => p.status === "refunded")))}.`}</p>
          {owed.length > 0 && <p style={{ margin: "4px 0", color: COLORS.red, fontWeight: 700, fontSize: 14 }}>{`You still owe ${owed.length} ${owed.length === 1 ? "refund" : "refunds"}: ${kes(total(owed))}`}</p>}
          <p style={{ margin: "4px 0 16px", color: COLORS.gray, fontSize: 14 }}>This page only keeps records. You send refunds yourself on M-Pesa.</p>
          {error && <p role="alert" style={{ color: COLORS.red, fontSize: 14 }}>{error}</p>}
          {form ? (
            <form onSubmit={save} aria-label="Add payment" style={{ background: COLORS.white, borderRadius: 16, padding: 16, marginBottom: 28, maxWidth: 480, boxSizing: "border-box", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
              <label style={{ display: "block", marginBottom: 12, fontSize: 14, fontWeight: 700, color: COLORS.dark }}>
                <span style={{ display: "block", marginBottom: 4 }}>House</span>
                <select value={form.house_id} onChange={e => setForm({ ...form, house_id: e.target.value })} style={field}>
                  <option value="">Choose the house</option>
                  {housesToChoose.map(h => <option key={h.id} value={h.id}>{`${h.location}, ${kes(h.rent)}, no. ${houseNumber(h.id)}${h.status === "available" ? "" : ` (${(HOUSE_STATUS[h.status]?.label || h.status).toLowerCase()})`}`}</option>)}
                </select>
              </label>
              {input("Person's phone number", "phone", { type: "tel" })}
              {input("Amount (KES)", "amount", { inputMode: "numeric" })}
              {input("M-Pesa code", "mpesa_ref", { autoCapitalize: "characters" })}
              <div style={{ display: "flex", gap: 10 }}>
                <button type="submit" disabled={busy} style={button(...MAIN)}>Save payment</button>
                <button type="button" disabled={busy} onClick={() => { setForm(null); setError(""); }} style={button(...QUIET)}>Cancel</button>
              </div>
            </form>
          ) : (
            <button onClick={() => { setForm(EMPTY_PAYMENT); setError(""); }} style={{ ...button(...MAIN), marginBottom: 28, minWidth: 160 }}>Add payment</button>
          )}
          {payments.length === 0 && <p style={{ color: COLORS.gray }}>No payments recorded yet.</p>}
          {group("To do", payments.filter(p => !isClosed(p)))}
          {group("Closed", payments.filter(isClosed))}
        </>
      )}
    </main>
  );
};

// The tabs. Holds the password and the idle lock for all of them.
const AdminDashboard = ({ adminKey, onLock }) => {
  const [tab, setTab] = useState("Houses");

  // Lock after 15 minutes without use. The time is checked before a touch counts as use,
  // because timers stop while a phone sleeps.
  useEffect(() => {
    let lastUse = Date.now();
    const lockIfIdle = () => {
      const idle = Date.now() - lastUse >= IDLE_LOCK_MS;
      if (idle) onLock("Locked after 15 minutes without use.");
      return idle;
    };
    const onUse = () => { if (!lockIfIdle()) lastUse = Date.now(); };
    const uses = ["pointerdown", "keydown", "scroll"];
    const timer = setInterval(lockIfIdle, 10 * 1000);
    uses.forEach(use => window.addEventListener(use, onUse));
    document.addEventListener("visibilitychange", lockIfIdle);
    return () => {
      clearInterval(timer);
      uses.forEach(use => window.removeEventListener(use, onUse));
      document.removeEventListener("visibilitychange", lockIfIdle);
    };
  }, []);

  // Returns the server's data, or null if it no longer accepts the password
  const ask = async (path, options) => {
    const res = await adminFetch(path, adminKey, options);
    if (res.status === 401) { onLock("Please enter your password again."); return null; }
    if (res.status === 429) { onLock(TOO_MANY_GUESSES); return null; }
    const body = await res.json();
    if (!res.ok || body?.success !== true) {
      // 400 and 409 come with a reason written for the owner
      throw Object.assign(new Error("Request failed"), { reason: [400, 409].includes(res.status) ? body?.error : "" });
    }
    return body;
  };

  return (
    <>
      <nav aria-label="Admin" style={{ maxWidth: 1200, margin: "0 auto", padding: "16px 16px 0", display: "flex", gap: 10, boxSizing: "border-box" }}>
        {["Houses", "People", "Payments"].map(name => (
          <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)} style={{ flex: "0 1 140px", minHeight: 44, border: "none", borderRadius: 10, fontWeight: 800, fontSize: 15, cursor: "pointer", background: tab === name ? COLORS.green : COLORS.greenPale, color: tab === name ? COLORS.white : COLORS.green }}>{name}</button>
        ))}
      </nav>
      {tab === "Houses" && <AdminHouses ask={ask} />}
      {tab === "People" && <AdminPeople ask={ask} />}
      {tab === "Payments" && <AdminPayments ask={ask} />}
    </>
  );
};

const AdminPage = () => {
  const [adminKey, setAdminKey] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [checking, setChecking] = useState(false);
  const [loginError, setLoginError] = useState("");

  const lock = (reason) => {
    setUnlocked(false);
    setAdminKey("");
    setLoginError(reason);
  };

  // The API decides if the key is right. The key is kept in memory only,
  // so refreshing the page locks the dashboard again.
  const handleLogin = async (e) => {
    e.preventDefault();
    if (!adminKey) { setLoginError("Enter your admin password."); return; }
    setChecking(true);
    setLoginError("");
    try {
      const res = await adminFetch("/api/admin/check", adminKey);
      if (res.ok) setUnlocked(true);
      else if (res.status === 401) setLoginError("Wrong password.");
      else if (res.status === 429) setLoginError(TOO_MANY_GUESSES);
      else if (res.status === 503) setLoginError("Admin access is not set up on the server yet.");
      else setLoginError("Something went wrong. Please try again.");
    } catch (err) {
      setLoginError("Could not reach the server. Please try again in a minute.");
    } finally {
      setChecking(false);
    }
  };

  if (!unlocked) return (
    <form onSubmit={handleLogin} style={{ maxWidth: 400, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
      <IconCircle name="lock" size={72} style={{ marginBottom: 16 }} />
      <h2 style={{ fontWeight: 900, color: COLORS.dark, marginBottom: 8 }}>Admin Access</h2>
      <p style={{ color: COLORS.gray, marginBottom: 24 }}>Enter your admin password to open the dashboard</p>
      <input type="password" autoComplete="current-password" aria-label="Admin password" value={adminKey} onChange={e => setAdminKey(e.target.value)} placeholder="Admin password" style={{ width: "100%", padding: "12px 16px", borderRadius: 12, border: `2px solid ${COLORS.grayLight}`, fontSize: 16, textAlign: "center", marginBottom: 12, boxSizing: "border-box", outline: "none" }} />
      <button type="submit" disabled={checking} style={{ width: "100%", background: COLORS.green, color: COLORS.white, border: "none", borderRadius: 10, padding: 14, fontWeight: 800, fontSize: 15, cursor: "pointer" }}>
        {checking ? "Checking… (can take up to a minute)" : "Unlock Dashboard"}
      </button>
      {loginError && <p role="alert" style={{ color: COLORS.red, fontSize: 14, marginTop: 12 }}>{loginError}</p>}
    </form>
  );

  return <AdminDashboard adminKey={adminKey} onLock={lock} />;
};

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

// The admin page has no menu link. It opens only when the address ends in #admin.
const isAdminAddress = () => window.location.hash === "#admin";

export default function App() {
  const [page, setPageName] = useState(() => (isAdminAddress() ? "admin" : "home"));
  const [findFilters, setFindFilters] = useState(EMPTY_FILTERS);
  const [startRegister, setStartRegister] = useState(false);
  const [visit, setVisit] = useState(0); // a new number opens the Find page afresh
  const [houseId, setHouseId] = useState(houseInAddress);
  const [pressedHouse, setPressedHouse] = useState(null);
  const listScroll = useRef(0); // where the list was before a house was opened
  const shownHouse = useRef(houseId);

  // Open a page. Filters are only passed by the home page search.
  const setPage = (next, filters = EMPTY_FILTERS) => {
    if (isAdminAddress() || houseInAddress()) window.history.replaceState(null, "", window.location.pathname + window.location.search);
    if (houseId) listScroll.current = 0;
    setHouseId(null);
    setStartRegister(false);
    setFindFilters(filters);
    setPageName(next);
  };

  // A house opens over the page behind it, so going back keeps the search and the place in the list
  const openHouse = (house) => {
    if (!houseId) listScroll.current = window.scrollY;
    window.history.pushState({ fromSite: true }, "", houseAddress(house.id));
    setPressedHouse(house);
    setHouseId(house.id);
  };
  const leaveHouse = () => {
    if (window.history.state?.fromSite) window.history.back();
    else setPage("find"); // opened from a shared link, so there is nothing to go back to
  };
  const registerFromHouse = () => {
    setPage("find");
    setVisit(v => v + 1);
    setStartRegister(true);
  };
  useEffect(() => {
    if (shownHouse.current === houseId) return;
    shownHouse.current = houseId;
    window.scrollTo(0, houseId ? 0 : listScroll.current);
  }, [houseId]);

  // Follow the address if #admin is added or removed while the site is open
  useEffect(() => {
    const onHashChange = () => {
      setPageName(p => (isAdminAddress() ? "admin" : p === "admin" ? "home" : p));
      setHouseId(houseInAddress());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const renderPage = () => {
    switch (page) {
      case "home": return <HomePage setPage={setPage} openHouse={openHouse} />;
      case "find": return <FindPage key={visit} initialFilters={findFilters} startRegister={startRegister} openHouse={openHouse} />;
      case "list": return <ListPage />;
      case "admin": return <AdminPage />;
      default: return null;
    }
  };

  return (
    <FavouritesProvider onSignUp={() => { if (page !== "find" || houseId) setPage("find"); }}>
    <div style={{ minHeight: "100vh", background: "#F9FAFB", fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <style>{`* { box-sizing: border-box; } button { transition: all 0.15s; } button:hover { opacity: 0.9; } .vc-photos { scrollbar-width: none; } .vc-photos::-webkit-scrollbar { display: none; } .vc-keyboard-only { opacity: 0; pointer-events: none; } .vc-keyboard-only:focus-visible { opacity: 1; } .vc-add-photo:focus-within { outline: 3px solid #F97316; } input, textarea, select { font-family: inherit; }
        @media (max-width: 640px) {
          .vc-nav { padding: 0 10px !important; }
          .vc-nav-link { padding: 8px 6px !important; font-size: 13px !important; white-space: nowrap; }
          .vc-nav-link svg, .vc-nav-home { display: none !important; }
          button { min-height: 44px; min-width: 44px; }
          input:not([type=checkbox]), select, textarea { font-size: 16px !important; } /* below 16px, iPhones zoom in when you tap a box */
          .vc-hero { padding: 40px 16px !important; }
          .vc-modal { padding: 20px !important; }
          td, th { white-space: nowrap; }
        }
        @media (max-width: 360px) {
          .vc-brand { gap: 5px !important; }
          .vc-brand .vc-logo { width: 26px; height: 26px; }
          .vc-brand-name { font-size: 15px !important; }
        }`}</style>
      <Navbar page={page} setPage={setPage} />
      <div style={{ display: houseId ? "none" : "block" }}>{renderPage()}</div>
      {houseId && <HousePage id={houseId} known={pressedHouse} openHouse={openHouse} goBack={leaveHouse} onRegister={registerFromHouse} onSeeAll={() => setPage("find")} />}
      {/* Footer */}
      <footer style={{ background: COLORS.dark, color: "#9CA3AF", padding: "24px", textAlign: "center", marginTop: 40, fontSize: 13 }}>
        <div style={{ color: COLORS.white, fontWeight: 800, fontSize: 16, marginBottom: 4, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}><Logo size={24} />VacantConnect Kenya</div>
        <div>Connecting people and houses across Kenya.</div>
        <div style={{ marginTop: 8, color: "#6B7280" }}>© {new Date().getFullYear()} VacantConnect</div>
      </footer>
    </div>
    </FavouritesProvider>
  );
}
