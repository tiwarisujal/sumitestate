"use client";

import React, { useState, useEffect, useRef } from "react";
import { company, whatsappUrl, mapUrl, mapEmbedUrl } from "../data/company";
import { fullFaqs } from "../data/faqs";
import { createPropertyAssistant } from "../lib/propertyAssistant";
import { seed, posts } from "../data/sampleData";
import CustomerProfile from "./CustomerProfile";
import AdminDashboard from "./AdminDashboard";
import PasswordInput from "./PasswordInput";
import { useWebsiteData } from "../hooks/useWebsiteData";
import { submitEnquiry } from "../lib/database";
import { configured, errorMessage } from "../lib/supabase";
import { currentRoute, navigate } from "../lib/navigation";
var src = (n) =>
  typeof n === "number" || /^\d+$/.test(String(n)) ? "/" + n + ".jpg" : n;
var pic = (n, priority = false) => (
  <img alt="" src={src(n)} fetchPriority={priority ? "high" : undefined} />
);

// An SVG arrow avoids the colored emoji glyph on iPhone Safari.
function ArrowUpRight() {
  return (
    <svg
      className="text-arrow"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3.5 12.5 12.5 3.5M6 3.5h6.5V10" />
    </svg>
  );
}

function arrowLabel(label) {
  if (typeof label !== "string" || !label.endsWith(" ↗")) return label;
  return (
    <>
      {label.slice(0, -2)} <ArrowUpRight />
    </>
  );
}

var link = (path, label, c = "") => (
  <a className={c} href={"/" + path}>
    {arrowLabel(label)}
  </a>
);
var nav = ["Home", "Projects", "About", "Journal", "Contact"].map(
  (n, i) => (
    <React.Fragment key={n}>
      {link(i ? n.toLowerCase() : "", n)}
    </React.Fragment>
  ),
);
var brand = link(
  "",
  <React.Fragment>
    <svg
      width="35"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M2 31V15L18 3v28M8 31V18l10-7M23 7l10 8v16M23 15l5 4v12" />
    </svg>
    {"Sumit Real Estate"}
  </React.Fragment>,
  "brand",
);
export default function Page() {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("sumit-theme") || "light";
    } catch {
      return "light";
    }
  });
  const {
    user,
    admin,
    authReady,
    all,
    leads,
    adminLeads,
    A,
    L,
    notice,
    busy,
    refresh,
    authenticate,
    logout,
    logoutAdmin,
  } = useWebsiteData();
  const customer = user?.email || "";
  const [chat, setChat] = useState(false);
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const h = React.createElement;
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("sumit-theme", theme);
    } catch {}
  }, [theme]);
  const authForm = (kind, submit) => (
    <form
      key={kind}
      onSubmit={async (e) => {
        e.preventDefault();
        if (submitting) return;
        setSubmitting(true);
        setError("");
        setConfirmation("");
        try {
          await submit(Object.fromEntries(new FormData(e.currentTarget)));
        } catch (error) {
          setError(errorMessage(error));
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {kind === "signup" && (
        <label>
          {"Full name"}
          <input name="name" required={true} autoComplete="name" />
        </label>
      )}
      <label>
        {kind === "admin" ? "User ID (email)" : "Email"}
        <input name="email" type="email" required={true} autoComplete="email" />
      </label>
      <PasswordInput
        key={kind}
        name="password"
        label="Password"
        autoComplete={kind === "signup" ? "new-password" : "current-password"}
      />
      <button className="pill" disabled={!configured || busy || submitting}>
        {kind === "signup" ? "Create account" : "Sign in"}
      </button>
      {!configured && (
        <p role="status">{"Connect Supabase to enable account access."}</p>
      )}
      {kind === "signup" && confirmation && (
        <p role="status" className="text-sm">{confirmation}</p>
      )}
      <p role="alert" className="text-sm">
        {error}
      </p>
    </form>
  );
  const [route, R] = useState(currentRoute),
    [menu, M] = useState(false),
    [q, Q] = useState(""),
    [filter, F] = useState(""),
    [slide, S] = useState(0),
    [zoom, Z] = useState(null),
    [edit, E] = useState(null),
    [sent, T] = useState(false),
    [quote, H] = useState(0);
  useEffect(() => {
    function go() {
      R(currentRoute());
      setError("");
      setConfirmation("");
      M(false);
      T(false);
      E(null);
      setLeadEdit(null);
      Z(null);
      Q("");
      F("");
      scrollTo(0, 0);
    }
    go();
    window.addEventListener("popstate", go);
    window.addEventListener("sumit-route", go);
    function handleLink(e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = e.target.closest("a[href]");
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href.startsWith("/") || href.startsWith("//")) return;
      e.preventDefault();
      navigate(href);
    }
    document.addEventListener("click", handleLink);
    window.onkeydown = (e) => {
      if (e.key === "Escape") {
        M(false);
        Z(null);
      }
    };
    return () => {
      window.removeEventListener("popstate", go);
      window.removeEventListener("sumit-route", go);
      document.removeEventListener("click", handleLink);
      window.onkeydown = null;
    };
  }, []);
  useEffect(() => {
    if (route) return;
    const a = setInterval(() => S((v) => v + 1), 5000),
      b = setInterval(() => H((v) => (v + 1) % 6), 6000);
    return () => {
      clearInterval(a);
      clearInterval(b);
    };
  }, [route]);
  const [p, id] = route.split("/"),
    x = id ? all.find((a) => a.id == id) : all[0],
    story = posts[id] || posts[0],
    hero = all[(slide + 1) % all.length] || seed[0];
  const adminNavigation = admin || p === "adminlogin" || p === "admin";
  const accountPath = adminNavigation
    ? (admin ? "admin" : "adminlogin")
    : (customer ? "account" : "signin");
  const accountLabel = adminNavigation
    ? (admin ? "Admin" : "Admin Login")
    : (customer ? "Account" : "Sign In");
  useEffect(() => {
    if (!authReady) return;
    if (p === "admin" && !admin) navigate("/adminlogin", true);
    else if (p === "adminlogin" && admin) navigate("/admin", true);
    else if (p === "account" && !customer) navigate("/signin", true);
    else if ((p === "signin" || p === "signup") && customer) navigate("/", true);
    else if (p === "login") navigate(customer ? "/account" : "/signin", true);
  }, [p, authReady, admin, customer]);
  const [feature, setFeature] = useState(0);
  const chatScroll = useRef(null);
  const [history, setHistory] = useState([]);
  useEffect(() => {
    const t = setInterval(() => setFeature((v) => (v + 1) % 5), 6000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (chatScroll.current)
      chatScroll.current.scrollTop = chatScroll.current.scrollHeight;
  }, [history, chat]);
  const [leadEdit, setLeadEdit] = useState(null);
  const reply = createPropertyAssistant(all, history);
  const cards = (items) => (
    <div className="cards">
      {items.map((a) => (
        <a key={a.id} href={"/property/" + a.id}>
          <div>{pic(a.photo)}</div>
          <h3>
            {a.name}
            {" "}<ArrowUpRight />
          </h3>
          {a.city}
          {" \xB7 \u20B9"}
          {a.price}
          {" Cr \xB7 "}
          {a.status}
          <p>
            {a.area}
            {" sq ft\u3000 /\u3000"}
            {a.beds}
            {" Bedrooms"}
          </p>
        </a>
      ))}
      {!items.length && <p>{"No matching properties."}</p>}
    </div>
  );
  const cta = (
    <section className="center">
      <h2>{"Let\u2019s plan a visit"}</h2>
      <div className="strip">
        {[2, 11, 4, 12].map((i) => (
          <a href="/projects" key={i}>
            {pic(i)}
          </a>
        ))}
      </div>
      {link("visit", "Book a tour \u2197", "pill")}
    </section>
  );
  const journal = (
    <div className="cards">
      {posts.map(([title, n, summary], i) =>
        p === "article" && posts[i] === story ? null : (
          <a key={title} href={"/article/" + i}>
            {pic(n)}
            <h3>
              {title}
              {" "}<ArrowUpRight />
            </h3>
            <p>{summary}</p>
            <small>{"Property insights · Read article"}</small>
          </a>
        ),
      )}
    </div>
  );
  const info = (title, items) => (
    <section className="extra-info">
      <h2>{title}</h2>
      <div className="two">
        {items.map(([a, b]) => (
          <div key={a}>
            <h3>{a}</h3>
            <p>{b}</p>
          </div>
        ))}
      </div>
    </section>
  );
  const extras =
    p === "property" && x
      ? info("Property information", [
          [
            "Configuration",
            x.beds + " bedrooms · " + x.area + " sq ft listed area",
          ],
          [
            "Price and availability",
            "₹" +
              x.price +
              " Cr · " +
              x.status +
              "; confirm charges with advisor.",
          ],
          [
            "Location",
            x.city + " — ask for exact address and nearby transport.",
          ],
          [
            "Amenities and floor plan",
            "Request the verified floor plan and carpet area breakdown. Confirm parking allocation, lift access, security, common facilities and recurring maintenance charges with the advisor.",
          ],
          [
            "Legal and possession",
            "Ask for applicable MahaRERA registration, approvals and possession schedule.",
          ],
          [
            "Financing",
            "Request an itemised cost breakdown including taxes, registration, maintenance deposits and any parking charges. Compare lender offers and repayment terms before committing.",
          ],
        ])
      : p === "about"
        ? info("Our approach and services", [
            [
              "Our mission",
              "Help buyers make informed decisions through clear comparisons and practical guidance. We focus on understanding priorities, explaining trade-offs and supporting a structured search from the first conversation to the final shortlist.",
            ],
            [
              "Our vision",
              "Make the property search straightforward and transparent, with accessible information, thoughtful comparisons and a clear understanding of the questions to ask before committing.",
            ],
            [
              "Our values",
              "Clarity, respect for your budget and attention to your priorities guide our approach. We encourage careful verification of property details and decisions that suit your long-term needs.",
            ],
            [
              "How we help",
              "Shortlist homes, coordinate visits and guide you through questions about documents and handover. We help you organise comparable information and identify questions to raise with the developer before deciding.",
            ],
            [
              "Buying journey",
              "Discuss requirements, compare listings, visit shortlisted homes and verify documents before committing. Keep a record of your priorities, visit observations and written confirmations so you can make a considered decision.",
            ],
            [
              "Contact our team",
              "Tell us your preferred location, budget and timeline. Our team can help narrow the search and coordinate a suitable appointment. Share any accessibility, commute or household requirements early.",
            ],
            [
              "Transparent comparisons",
              "Review costs, layouts and practical trade-offs side by side. Ask for a complete cost breakdown and distinguish confirmed details from estimates. Compare usable space and ongoing expenses.",
            ],
            [
              "Visit preparation",
              "Prepare a checklist for each property walkthrough. Check daylight, ventilation, access and room dimensions. Note questions about amenities, maintenance and handover for the advisor.",
            ],
            [
              "Long-term perspective",
              "Consider maintenance, access and changing household needs. Evaluate the location against your future commute, family requirements and recurring costs. Look beyond the initial purchase price.",
            ],
          ])
        : p === "article"
          ? info("Buyer checklist", [
              [
                "Before visiting",
                "Compare carpet area, total asking price, commute and neighbourhood amenities. Set a budget including registration, maintenance and financing. Ask for the floor plan and prepare questions before booking a visit.",
              ],
              [
                "During the visit",
                "Walk through each room and check daylight, ventilation, storage, water pressure, noise, lift access and parking. Compare actual dimensions with the floor plan and ask about maintenance and common areas.",
              ],
              [
                "Before committing",
                "Request title and approval documents, applicable RERA registration, possession schedule and an itemised cost statement. Review cancellation terms and financing with qualified professionals before paying or signing.",
              ],
            ])
          : null;
  return (
    <React.Fragment>
      <header className={!p || p === "property" ? "over" : ""}>
        {brand}
        <nav>{nav.slice(0, 4)}</nav>
        {link("visit", "Book a tour \u2197", "pill")}
        <button
          className="theme-switch"
          aria-label="Switch light or dark mode"
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
        >
          {theme === "light" ? "☾" : "☀"}
        </button>
        <a className="account-link" href={"/" + accountPath}>
          {accountLabel}
        </a>
        <button aria-label="Menu" onClick={() => M(!menu)}>
          {menu ? "\u2715" : "\u2630"}
        </button>
      </header>
      {menu && (
        <aside onClick={() => M(false)}>
          {nav.slice(0, 5)}
          {link("help", "Help")}
          {link(accountPath, accountLabel)}
          {!adminNavigation && !customer && link("signup", "Sign Up")}
        </aside>
      )}
      {!p && (
        <React.Fragment>
          <div className="hero home-hero">
            {pic(hero.photo, true)}
            <div className="copy">
              <small>
                {"\u25CF\u3000"}
                {hero.city.toUpperCase()}
                {"\u3000 /\u3000 "}
                {hero.status.toUpperCase()}
              </small>
              <h1>{link("property/" + hero.id, hero.name)}</h1>
              <p>
                {hero.beds}
                {" bedrooms\u3000\xB7\u3000"}
                {hero.area}
                {" sq ft\u3000\xB7\u3000\u20B9"}
                {hero.price}
                {" Cr"}
              </p>
              <div className="hero-actions">
                {link("projects", "Explore projects \u2197", "pill")}
                {link("visit/" + hero.id, "Book a tour \u2192", "tour")}
              </div>
            </div>
            <div className="slider">
              <button onClick={() => S((slide + all.length - 1) % all.length)}>
                {"\u2190"}
              </button>
              <button onClick={() => S(slide + 1)}>{"\u2192"}</button>
            </div>
          </div>
          <div className="quick">
            {[
              ["projects", "Residences", "Compare homes"],
              ["amenities", "Amenities", "Explore the spaces"],
              ["gallery", "Gallery", "Look inside"],
              ["visit/" + hero.id, "Book a tour", "Choose a day"],
            ].map(([path, title, note]) => (
              <a href={"/" + path} key={title}>
                <span>
                  {title}
                  {" "}<ArrowUpRight />
                </span>
                <br />
                {note}
              </a>
            ))}
          </div>
          <section className="two home-feature">
            <div>
              <small>
                {"0" +
                  (feature + 1) +
                  " / " +
                  [
                    "ABOUT US",
                    "OUR STORY",
                    "OUR PHILOSOPHY",
                    "OUR APPROACH",
                    "OUR TEAM",
                  ][feature]}
              </small>
              <h2>
                {
                  [
                    "About Sumit Real Estate",
                    "A search that starts with you",
                    "Homes for everyday living",
                    "Built around you",
                    "People behind the search",
                  ][feature]
                }
              </h2>
              <p>
                {
                  [
                    "Explore thoughtfully selected homes with guidance on locations, layouts, budgets and property visits.",
                    "We listen to your needs before comparing homes and arranging visits.",
                    "We consider natural light, privacy and the daily commute.",
                    "A courtyard for Sunday lunches. A quiet corner to work. We start with how you spend your day and shortlist homes that fit.",
                    "Our advisors coordinate shortlists, walkthroughs and next steps.",
                  ][feature]
                }
              </p>
              {link("about", "About our team ↗")}
              <div className="feature-controls">
                {Array.from(
                  {
                    length: 5,
                  },
                  (_, i) => (
                    <button
                      key={i}
                      onClick={() => setFeature(i)}
                      aria-label={"Show section " + (i + 1)}
                      aria-pressed={feature === i}
                    >
                      {"0" + (i + 1)}
                    </button>
                  ),
                )}
              </div>
            </div>
            {pic([15, 11, 15, 4, 9][feature])}
          </section>
          <section>
            <h2 className="center">{"Featured developments"}</h2>
            {cards(all.slice(0, 3))}
            <div className="center">
              {link("projects", "View all projects \u2197", "pill")}
            </div>
          </section>
          <section className="apart-compact">
            <h2>{"What sets us apart"}</h2>
            <div className="two apart-grid">
              {[
                "Neighbourhood visits",
                "Side-by-side comparisons",
                "Private walkthroughs",
                "Handover support",
                "Transparent property guidance",
                "Personalized client support",
              ].map((a, i) => (
                <div key={a}>
                  <small>
                    {"0"}
                    {i + 1}
                  </small>
                  <h3>{a}</h3>
                  <p>
                    {
                      [
                        "Try the commute and explore the streets around a home.",
                        "Compare area, bedroom count and asking price before you visit.",
                        "Choose a time to explore the rooms at your own pace.",
                        "Keep track of keys, documents and move-in dates.",
                        "Compare costs and verify documents before making a commitment.",
                        "Shortlist homes around your priorities, budget and daily routine.",
                      ][i]
                    }
                  </p>
                </div>
              ))}
            </div>
          </section>
          <section>
            <small>{"CLIENT STORIES\u3000 /\u3000 SAMPLE"}</small>
            <h2>
              {
                [
                  "\u201CWe saw the house at sunset. The light in the kitchen made the decision for us.\u201D",
                  "\u201CSeeing the street on a weekday helped us choose between two homes.\u201D",
                  "A family compares room layouts and chooses a home with space for everyday routines.",
                  "A first-time buyer prepares a cost checklist before arranging a visit.",
                  "A couple explores commute options and neighbourhood amenities before shortlisting.",
                  "A buyer reviews maintenance and handover questions before making a decision.",
                ][quote]
              }
            </h2>
            <button onClick={() => H((quote + 1) % 6)}>
              {"0"}
              {quote + 1}
              {" / 06\u3000 \u2192"}
            </button>
          </section>
          {cta}
        </React.Fragment>
      )}
      {p === "gallery" && (
        <section>
          <h2>{"Inside our homes"}</h2>
          <div className="cards">
            {[12, 1, 8, 4, 6, 7, 11, 3, 14].map((n) => (
              <button key={n} onClick={() => Z(n)}>
                {pic(n)}
              </button>
            ))}
          </div>
        </section>
      )}
      {p === "amenities" && (
        <section>
          <h2>{"Amenities"}</h2>
          <div className="cards">
            {["Poolside terraces", "Garden courtyards", "Shared lounges"].map(
              (name, i) => (
                <div key={name}>
                  {pic([0, 11, 1][i])}
                  <h3>{name}</h3>
                  {link("property/" + [2, 1, 6][i], "Explore home \u2197")}
                </div>
              ),
            )}
          </div>
          {cta}
        </section>
      )}
      {p === "projects" && (
        <section>
          <h2>{"Our projects"}</h2>
          <div className="row">
            <input
              placeholder="Search by project or city"
              value={q}
              onChange={(e) => Q(e.target.value)}
            />
            <select value={filter} onChange={(e) => F(e.target.value)}>
              <option value="">{"All budgets"}</option>
              <option value="low">{"Up to \u20B94 Cr"}</option>
              <option value="high">{"Above \u20B94 Cr"}</option>
            </select>
          </div>
          {cards(
            all.filter(
              (a) =>
                (a.name + " " + a.city)
                  .toLowerCase()
                  .includes(q.toLowerCase()) &&
                (!filter || (filter === "low" ? a.price <= 4 : a.price > 4)),
            ),
          )}
        </section>
      )}
      {p === "property" && x && (
        <React.Fragment>
          <div className="hero">
            {pic(x.photo, true)}
            <div className="copy">
              {link("projects", "\u2190 All projects")}
              <h1>{x.name}</h1>
              {x.city}
              {"\u3000 /\u3000\u20B9"}
              {x.price}
              {" Cr"}
            </div>
          </div>
          <section className="two">
            <h2>{"Overview"}</h2>
            <div>
              <h3>
                {x.area}
                {" sq ft\u3000 /\u3000"}
                {x.beds}
                {" Bedrooms"}
              </h3>
              <p>
                {x.status}
                {" \xB7 "}
                {x.city}
                {" \xB7 Advisor "}
                {x.agent}
              </p>
              <p>
                {x.name +
                  " in " +
                  x.city +
                  " offers " +
                  x.beds +
                  " bedrooms across " +
                  x.area +
                  " sq ft of listed area. The asking price is ₹" +
                  x.price +
                  " crore and the listing status is " +
                  x.status +
                  ". Compare the layout, natural light, commute and maintenance costs during your visit. Ask the advisor to confirm carpet area, possession, parking, applicable approvals and the full price breakdown before making a decision."}
              </p>
              {link("visit/" + x.id, "Request a visit \u2197", "pill")}
            </div>
          </section>
          {extras}
          <section>
            <h2>{"Gallery"}</h2>
            <div className="cards">
              {[x.photo, 1, 3, 6, 7, 8].map((n, i) => (
                <button key={i} aria-label={"Photo " + i} onClick={() => Z(n)}>
                  {pic(n)}
                </button>
              ))}
            </div>
          </section>
          <section>
            <h2>{"Other projects"}</h2>
            {cards(all.filter((a) => a.id !== x.id))}
          </section>
        </React.Fragment>
      )}
      {p === "about" && (
        <React.Fragment>
          <section className="about-intro">
            <h2>{"About Sumit Real Estate"}</h2>
            <p>
              {
                "We help people explore city homes and weekend retreats across western India. Our approach begins with understanding your priorities, budget and preferred neighbourhood. We help compare layouts, plan visits and identify questions to ask before making a commitment."
              }
            </p>
            {pic(15)}
          </section>
          {["Our story", "Our philosophy", "Our team"].map((a, i) => (
            <section
              key={a}
              className={
                i === 2 ? "about-intro about-team" : "two about-detail"
              }
            >
              <h2>{a}</h2>
              <div>
                <p>
                  {
                    [
                      "Our search starts with a conversation about the routines, people and places that matter to you.",
                      "A home has to work on an ordinary Tuesday as well as the day you first see it. We look at natural light, privacy and the daily commute.",
                      "Our advisors coordinate shortlists and site visits, then help you organise the next steps.",
                    ][i]
                  }
                </p>
                <p>
                  {
                    [
                      "We focus on understanding your budget, preferred neighbourhood and long-term needs before comparing homes. Our aim is to make each step clear, from shortlisting to visits and document checks.",
                      "Our mission is informed property decisions. Our vision is a straightforward search built on clarity, respect and practical guidance.",
                      "Our team helps coordinate appointments, compare configurations and prepare questions for the property advisor. From initial conversations to site visits, our focus is on clear communication, practical comparisons and a well-organised property search. We help you identify the information needed for each next step.",
                    ][i]
                  }
                </p>
                {i === 2 && null}
              </div>
              {i === 2 && pic(9)}
            </section>
          ))}
          {extras}
        </React.Fragment>
      )}
      {p === "journal" && (
        <section>
          <h2>{"The Sumit Journal"}</h2>
          {journal}
        </section>
      )}
      {p === "article" && (
        <React.Fragment>
          <section>
            {link("journal", "← Journal")}
            <div className="journal-article-layout">
              <div className="journal-tall-image">{pic(story[1])}</div>
              <article>
                <h2>{story[0]}</h2>
                <p>{story[2]}</p>
                <h3>{"On your next visit"}</h3>
                <p>{story[3]}</p>
                <h3>{"Practical considerations"}</h3>
                <p>
                  {"Review the information in " +
                    story[0] +
                    " against your budget, daily routine and priorities. Ask for written specifications and compare alternatives before committing. Check the layout, usable space, total costs and relevant documents."}
                </p>
              </article>
            </div>
          </section>
          {extras}
          <section>
            <h2>{"More stories"}</h2>
            {journal}
          </section>
        </React.Fragment>
      )}
      {p === "contact" && (
        <section className="contact-page">
          <h2>{"Contact us"}</h2>
          <p>{"Let’s discuss your next home."}</p>
          <div className="two">
            <div>
              <h3>{"Office & enquiries"}</h3>
              <p>
                {"Office area" +
                  (company.sample ? " (demo): " : ": ") +
                  company.address}
              </p>
              <p>
                {"Mobile" +
                  (company.sample ? " (demo): " : ": ") +
                  company.phone}
              </p>
              <p>
                <a href={"mailto:" + company.email}>{company.email}</a>
              </p>
              <h3>{"Social media"}</h3>
              <div className="social-links">
                {[
                  ["Instagram", company.instagram],
                  ["LinkedIn", company.linkedin],
                  ["X", company.x],
                  ["WhatsApp", whatsappUrl("Hi, I would like to enquire.")],
                ].map(([name, url]) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {name} <ArrowUpRight />
                  </a>
                ))}
              </div>
              {link("visit", "Book a tour ↗", "pill")}
            </div>
            <div>
              <h3>{"Location"}</h3>
              <iframe
                title="Office location"
                src={mapEmbedUrl}
                loading="lazy"
                className="office-map"
              />
              <a href={mapUrl} target="_blank" rel="noopener noreferrer">
                {"Open map"} <ArrowUpRight />
              </a>
            </div>
          </div>
        </section>
      )}
      {p === "visit" && (
        <section className="two">
          <div>
            <h2>{"Plan your visit"}</h2>
            {pic(3)}
          </div>
          {sent ? (
            <div
              className="enquiry-success-backdrop"
              role="status"
              aria-live="polite"
            >
              <div className="enquiry-success-popup">
                <h3>{"Your enquiry has been submitted successfully!"}</h3>
                <p>{"The enquiry form will reopen in 5 seconds."}</p>
              </div>
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (submitting) return;
                setSubmitting(true);
                const form = e.currentTarget;
                const v = Object.fromEntries(new FormData(form));
                try {
                  setError("");
                  await submitEnquiry({
                    ...v,
                    phone: v.countryCode + " " + v.phone,
                  });
                  await refresh();
                  form.reset();
                  T(true);
                  setTimeout(() => T(false), 5000);
                } catch (error) {
                  setError(errorMessage(error));
                } finally {
                  setSubmitting(false);
                }
              }}
            >
              <input name="name" placeholder="Name" required={true} />
              <div className="phone-row">
                <select
                  name="countryCode"
                  aria-label="Country calling code"
                  defaultValue="+91"
                >
                  {[
                    "India|+91",
                    "United States / Canada|+1",
                    "United Kingdom|+44",
                    "United Arab Emirates|+971",
                    "Australia|+61",
                    "Singapore|+65",
                    "Germany|+49",
                    "France|+33",
                    "Nepal|+977",
                    "Bangladesh|+880",
                    "Saudi Arabia|+966",
                    "Qatar|+974",
                    "New Zealand|+64",
                    "Japan|+81",
                    "South Africa|+27",
                  ].map((c) => {
                    const [n, v] = c.split("|");
                    return (
                      <option key={n} value={v}>
                        {n + " " + v}
                      </option>
                    );
                  })}
                </select>
                <input
                  name="phone"
                  type="tel"
                  placeholder="Mobile number"
                  pattern="[0-9]{6,15}"
                  required={true}
                />
              </div>
              <input
                name="email"
                type="email"
                placeholder="Email address"
                required={true}
              />
              <label>
                {"Preferred tour date"}
                <input
                  type="date"
                  name="date"
                  required={true}
                  min={new Date().toLocaleDateString("sv-SE")}
                />
              </label>
              <label>
                {"Preferred tour time"}
                <input type="time" name="time" required={true} />
              </label>
              <textarea
                name="message"
                placeholder="What are you looking for?"
                defaultValue={id && x ? "I would like to visit " + x.name : ""}
                required={true}
              />
              <button className="pill" disabled={!configured || submitting}>
                {"Submit enquiry"} <ArrowUpRight />
              </button>
              <p role="alert" className="text-sm">
                {error}
              </p>
            </form>
          )}
        </section>
      )}
      {(p === "signin" || p === "signup" || p === "account") && (
        <section>
          <h2>
            {customer
              ? "Your account"
              : p === "signup"
                ? "Create your account"
                : "Sign In"}
          </h2>
          {customer ? (
            <CustomerProfile
              key={user.id}
              user={user}
              leads={leads}
              refresh={refresh}
              logout={logout}
            />
          ) : (
            <div>
              {authForm(p, async (v) => {
                const result = await authenticate(p, v);
                if (result.signedIn) {
                  navigate("/", true);
                } else if (p === "signup") {
                  setConfirmation(result.message);
                } else {
                  setError(result.message);
                }
              })}
              <a href={p === "signup" ? "/signin" : "/signup"}>
                {p === "signup"
                  ? "Already registered? Sign in"
                  : "New here? Create an account"}
              </a>
            </div>
          )}
        </section>
      )}
      {p === "adminlogin" && !admin && (
        <section>
          <small>SUMIT REAL ESTATE</small>
          <div className="admin-title-row"><h2>Admin Login</h2></div>
          <p role="status">{notice}</p>
          {authForm("admin", async (v) => {
            const result = await authenticate("admin", v);
            if (result.signedIn) navigate("/admin", true);
            else setError(result.message);
          })}
        </section>
      )}
      {p === "admin" && admin && (
        <AdminDashboard
          {...{
            admin,
            authForm,
            authenticate,
            all,
            leads: adminLeads,
            A,
            L,
            notice,
            busy,
            refresh,
            logout: logoutAdmin,
            edit,
            E,
            leadEdit,
            setLeadEdit,
            link,
          }}
        />
      )}
      {null}
      {p === "help" && (
        <section className="help-page">
          <h2>{"Help"}</h2>
          <p>{"Frequently asked questions"}</p>
          {fullFaqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <div className="help-contact">
            {link("contact", "Contact our team ↗", "pill")}
          </div>
        </section>
      )}
      {chat && (
        <div
          className="chat-panel"
          role="dialog"
          aria-label="Real estate assistant"
        >
          <div className="chat-head">
            <h3>{"Sumit Real Estate Assistant"}</h3>
            <button onClick={() => setChat(false)} aria-label="Close chat">
              {"×"}
            </button>
          </div>
          <div className="chat-history" ref={chatScroll}>
            <p>{"Hello! How can I help with your property search?"}</p>
            <div className="form-action-spacing">
              {[
                "Property names and locations",
                "Prices",
                "Frequently asked questions",
                "Contact",
                "Book a tour",
                "Availability",
                "All property details",
                "Help",
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setHistory((v) => [...v, [q, reply(q)]])}
                >
                  {q}
                </button>
              ))}
            </div>
            {history.map(([q, a], i) => (
              <div key={i}>
                <p className="chat-user">{q}</p>
                <p>{a}</p>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const q = question.trim();
              if (!q) return;
              setHistory((v) => [...v, [q, reply(q)]]);
              setQuestion("");
            }}
          >
            <div className="chat-compose">
              <textarea
                rows={2}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => {
                  if (
                    e.key === "Enter" &&
                    !e.shiftKey &&
                    !e.nativeEvent.isComposing
                  ) {
                    e.preventDefault();
                    e.currentTarget.form.requestSubmit();
                  }
                }}
                placeholder="Ask about real estate"
              />
              <button className="chat-send" aria-label="Send message">
                <svg
                  width={22}
                  height={22}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path d="M22 2L7 17M22 2L15 22L7 17L2 9Z" />
                </svg>
              </button>
            </div>
            {null}
          </form>
        </div>
      )}
      <footer>
        <h2>{"Architecture\u3000\xB7\u3000Living\u3000\xB7\u3000Design"}</h2>
        <div className="row">
          <span
            onClick={(e) => {
              e.preventDefault();
              scrollTo({
                top: 0,
                behavior: "smooth",
              });
            }}
          >
            {brand}
          </span>
          {nav.slice(0, 4)}
          {link("contact", "Contact")}
          {link("help", "Help")}
        </div>
        <div className="footer-contact">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp enquiry"
          >
            <img
              src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0OCA0OCI+PGNpcmNsZSBjeD0iMjQiIGN5PSIyNCIgcj0iMjQiIGZpbGw9IiMxMjhjNGEiLz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxMCAxMCkgc2NhbGUoMS4xNykiIGZpbGw9IndoaXRlIj48cGF0aCBkPSJNMTcuNDcgMTQuMzhjLS4zLS4xNS0xLjc3LS44Ny0yLjA0LS45Ny0uMjctLjEtLjQ3LS4xNS0uNjcuMTUtLjIuMy0uNzcuOTctLjk0IDEuMTctLjE3LjItLjM1LjIyLS42NS4wNy0uMy0uMTUtMS4yNi0uNDYtMi40LTEuNDgtLjg5LS43OS0xLjQ5LTEuNzctMS42Ni0yLjA3LS4xNy0uMy0uMDItLjQ2LjEzLS42MS4xMy0uMTMuMy0uMzUuNDUtLjUyLjE1LS4xNy4yLS4zLjMtLjUuMS0uMi4wNS0uMzctLjAyLS41Mi0uMDgtLjE1LS42Ny0xLjYyLS45Mi0yLjIyLS4yNC0uNTgtLjQ5LS41LS42Ny0uNTFoLS41N2MtLjIgMC0uNTIuMDctLjc5LjM3LS4yNy4zLTEuMDQgMS4wMi0xLjA0IDIuNDlzMS4wNyAyLjg5IDEuMjIgMy4wOWMuMTUuMiAyLjEgMy4yIDUuMDggNC40OS43MS4zMSAxLjI2LjQ5IDEuNjkuNjMuNzEuMjMgMS4zNi4yIDEuODcuMTIuNTctLjA4IDEuNzctLjcyIDIuMDItMS40Mi4yNS0uNy4yNS0xLjMuMTctMS40Mi0uMDctLjEzLS4yNy0uMi0uNTctLjM1eiIvPjxwYXRoIGQ9Ik0xMiAxYTEwLjkgMTAuOSAwIDAgMC05LjQgMTYuNUwxIDIzbDUuNy0xLjVBMTEgMTEgMCAxIDAgMTIgMXptMCAyMGE5IDkgMCAwIDEtNC42LTEuMjZsLS4zMi0uMTktMy4zNi44OC45LTMuMjctLjIxLS4zNEE5IDkgMCAxIDEgMTIgMjF6Ii8+PC9nPjwvc3ZnPg=="
              alt="WhatsApp"
            />
          </a>
          <button onClick={() => setChat(!chat)} aria-label="Open assistant">
            <img
              src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0OCA0OCI+PGNpcmNsZSBjeD0iMjQiIGN5PSIyNCIgcj0iMjQiIGZpbGw9IiNlNGYyZjgiLz48ZyBmaWxsPSJub25lIiBzdHJva2U9IiMxNzZiOTIiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTIxIDEwUTIzIDIwIDMzIDIyUTIzIDI0IDIxIDM0UTE5IDI0IDkgMjJRMTkgMjAgMjEgMTBaIi8+PHBhdGggZD0iTTM0IDI3UTM1IDMyIDQwIDMzUTM1IDM0IDM0IDM5UTMzIDM0IDI4IDMzUTMzIDMyIDM0IDI3WiIvPjwvZz48L3N2Zz4="
              alt="Chat assistant"
            />
          </button>
        </div>
      </footer>
      {zoom !== null && (
        <button className="zoom" onClick={() => Z(null)}>
          {"Close \xD7"}
          {pic(zoom)}
        </button>
      )}
    </React.Fragment>
  );
}
