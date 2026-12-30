import { company } from "../data/company";
import { fullFaqs } from "../data/faqs";

export function createPropertyAssistant(all, history) {
  const baseReply = (q) => {
    const t = q
      .toLowerCase()
      .replace(/[^a-z0-9. ]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const list = (items) =>
      items.length
        ? items
            .map(
              (a) =>
                `${a.name} — ${a.city}, ${a.beds} bedrooms, ${a.area} sq ft, ₹${a.price} Cr, ${a.status}`,
            )
            .join("\n")
        : "No matching properties are currently listed.";
    if (/^(hi|hello|hey|good morning|good evening)$/.test(t))
      return "Hello! Welcome to Sumit Real Estate. Would you like to see our properties, compare prices or arrange a tour?";
    if (/how are you|how r you/.test(t))
      return "I’m doing well, thank you! How can I help you find your next home?";
    if (/^(thanks|thank you|thankyou)$/.test(t))
      return "You’re welcome! Let me know if you need any more property details.";
    let named = all.filter((a) => {
      const n = String(a.name).toLowerCase();
      return (
        t.includes(n) ||
        n
          .split(/\s+/)
          .some(
            (w) =>
              w.length > 4 &&
              !["sample", "project"].includes(w) &&
              t.split(" ").includes(w),
          )
      );
    });
    const cities = all.filter((a) => t.includes(String(a.city).toLowerCase()));
    const follow =
      /^(what about|and |its |how much|price|area|size|bedrooms|availability|details|tell me more)/.test(
        t,
      );
    if (!named.length && !cities.length && follow) {
      const previous = history
        .slice()
        .reverse()
        .map((m) => JSON.stringify(m).toLowerCase())
        .find((v) => all.some((a) => v.includes(String(a.name).toLowerCase())));
      if (previous) {
        const hits = all.filter((a) =>
          previous.includes(String(a.name).toLowerCase()),
        );
        if (hits.length === 1) named = hits;
      }
    }
    let items = named.length ? named : cities.length ? cities : all;
    const beds = t.match(/(\d+)\s*(?:bhk|bedrooms?|beds?)/);
    if (beds) items = items.filter((a) => Number(a.beds) === Number(beds[1]));
    const budget = t.match(
      /(?:under|below|less than|up to|budget(?: of)?)\s*(\d+(?:\.\d+)?)\s*(cr|crore|lakh|lac)?/,
    );
    if (budget) {
      const max =
        Number(budget[1]) * (/lakh|lac/.test(budget[2] || "") ? 0.01 : 1);
      items = items.filter((a) => Number(a.price) <= max);
    }
    if (/available|availability/.test(t))
      items = items.filter(
        (a) => String(a.status).toLowerCase() === "available",
      );
    if (/cheapest|lowest price|most affordable/.test(t))
      return list(
        [...items]
          .sort((a, b) => Number(a.price) - Number(b.price))
          .slice(0, 1),
      );
    if (
      /name|list|show|which|what properties|what projects/.test(t) &&
      /propert|project|homes|houses|listing/.test(t) &&
      !named.length &&
      !beds &&
      !budget &&
      !/price|detail|available/.test(t)
    )
      return items.length
        ? "Our listed properties are:\n" +
            items.map((a, i) => `${i + 1}. ${a.name} — ${a.city}`).join("\n")
        : "No properties are currently listed.";
    if (
      named.length ||
      cities.length ||
      beds ||
      budget ||
      /propert|project|homes|houses|listing|price|cost|budget|available|compare|bedroom|bhk|sq ft/.test(
        t,
      )
    )
      return list(items);
    if (/book|tour|visit|appointment/.test(t))
      return "Open Book a tour or Plan Your Visit, enter your contact details and preferred date and time, then submit your enquiry.";
    if (/contact|phone|email|address|office/.test(t))
      return "Please open the Contact page for the office information, map and contact options.";
    const words = t.match(/[a-z]{4,}/g) || [];
    const ranked = faqs
      .map((f) => [
        f,
        words.filter((w) => f[0].toLowerCase().includes(w)).length,
      ])
      .sort((a, b) => b[1] - a[1]);
    if (ranked[0]?.[1]) return ranked[0][0][1];
    return "I can help with our current property listings, prices, locations and tours. For details not listed, please contact our property team.";
  };
  return function reply(q) {
    let t = q
      .toLowerCase()
      .trim()
      .replace(/[?!]+$/, "");
    const last = history.at(-1) || [];
    const choices =
      "How can I help?\n1. Property names and locations\n2. Prices\n3. Frequently asked questions\n4. Contact\n5. Book a tour\n6. Availability\n7. All property details\n8. Help";
    if (
      /^\d+$/.test(t) &&
      /Frequently asked questions:\n/.test(last[1] || "")
    ) {
      const f = fullFaqs[Number(t) - 1];
      if (f) return f[0] + "\n" + f[1];
    }
    const opts = [
      "",
      "property names and locations",
      "prices",
      "faq",
      "contact",
      "book a tour",
      "availability",
      "all property details",
      "help",
    ];
    if (opts[Number(t)]) t = opts[Number(t)];
    if (/^(yes|yeah|sure|okay|ok|please|yes please)$/.test(t)) {
      const prev = last[1] || "";
      t =
        /tour/.test(prev) && !/1\./.test(prev)
          ? "book a tour"
          : "property names and locations";
    }
    if (
      /^(hi|hello|hey|good morning|good afternoon|good evening)\b|how are you/.test(
        t,
      )
    )
      return (
        "Hello! I’m doing well, thank you. Welcome to Sumit Real Estate.\n" +
        choices
      );
    if (/^(faq|faqs|frequently asked questions)$/.test(t))
      return (
        "Frequently asked questions:\n" +
        fullFaqs.map((f, i) => i + 1 + ". " + f[0]).join("\n") +
        "\nType a question number or ask in your own words."
      );
    if (/^(help|support)$/.test(t))
      return "Visit our Help page for FAQs or ask me here.\n" + choices;
    if (/contact|office address|phone number|email address/.test(t))
      return (
        "Office area: " +
        company.address +
        "\nPhone: " +
        company.phone +
        "\nEmail: " +
        company.email +
        (company.sample ? "\nSample contact details." : "")
      );
    if (/^(time|timing|when|date)$/.test(t))
      return "Do you mean tour time, office hours or possession date?";
    if (/book|tour|visit/.test(t))
      return "Open Plan Your Visit, select your preferred date and time, and submit your enquiry. Our team will confirm the appointment.";
    let items = all.filter(
      (a) =>
        t.includes(String(a.name).toLowerCase()) ||
        t.includes(String(a.city).toLowerCase()),
    );
    if (
      !items.length &&
      /^(price|prices|location|area|size|availability|details|tell me more)$/.test(
        t,
      )
    ) {
      const prev = String(last[0] || "").toLowerCase();
      items = all.filter(
        (a) =>
          prev.includes(String(a.name).toLowerCase()) ||
          prev.includes(String(a.city).toLowerCase()),
      );
    }
    if (!items.length) items = all;
    const beds = t.match(/(\d+)\s*(?:bhk|bedrooms?)/);
    if (beds) items = items.filter((a) => Number(a.beds) === Number(beds[1]));
    const budget = t.match(/(?:under|below|up to)\s*(\d+(?:\.\d+)?)/);
    if (budget)
      items = items.filter((a) => Number(a.price) <= Number(budget[1]));
    const format = (fn) =>
      items.length
        ? items.map((a, i) => i + 1 + ". " + a.name + " — " + fn(a)).join("\n")
        : "No matching properties.";
    if (/all.*details|complete.*details|compare/.test(t))
      return format(
        (a) =>
          a.city +
          " | ₹" +
          a.price +
          " Cr | " +
          a.beds +
          " bedrooms | " +
          a.area +
          " sq ft | " +
          a.status,
      );
    if (/price|cost|budget|how much|cheapest/.test(t))
      return format((a) => "₹" + a.price + " Cr");
    if (/location|where|cities|city/.test(t)) return format((a) => a.city);
    if (/availability|available|status/.test(t)) return format((a) => a.status);
    if (/area|size|sq ft/.test(t)) return format((a) => a.area + " sq ft");
    if (/name|list|properties|projects/.test(t))
      return items.map((a, i) => i + 1 + ". " + a.name).join("\n");
    const exact = fullFaqs.find(
      (f) => f[0].toLowerCase().replace(/\?$/, "") === t,
    );
    if (exact) return exact[1];
    const answer = baseReply(q);
    return answer.startsWith("I can help with our current")
      ? "Could you clarify what you mean?\n" + choices
      : answer;
  };
}
