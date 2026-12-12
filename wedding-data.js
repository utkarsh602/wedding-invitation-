/* ==========================================================================
   Default Wedding Invitation Data & Persistence Layer
   Edit values here, pass URL query params, or use index.html live customizer
   ========================================================================== */

window.DEFAULT_WEDDING_DATA = {
  blessing: "|| Shri Ganeshaya Namah ||",
  hostLine: "With the divine blessings of Smt. & Shri Rajeshwar Sharma",
  inviteLine: "Cordially invite you to celebrate the auspicious wedding of",
  brideName: "Ananya",
  brideSurname: "Sharma",
  brideParents: "Daughter of Smt. Meera & Shri Rajeshwar Sharma",
  groomName: "Vikramaditya",
  groomSurname: "Kapoor",
  groomParents: "Son of Smt. Sunita & Shri Arvind Kapoor",
  weddingDate: "Saturday, 12 December 2026",
  weddingDayNum: "12",
  weddingMonthYear: "DECEMBER 2026",
  weddingTime: "7:30 PM Onwards",
  venueName: "Taj Falaknuma Palace",
  venueAddress: "Engine Bowli, Falaknuma, Hyderabad, Telangana",
  city: "Hyderabad",
  dressCode: "Royal Indian Ethnic & Festive Pastels",
  rsvpTitle: "RSVP & Best Compliments",
  rsvpHosts: "Sharma & Kapoor Families",
  rsvpPhone: "+91 98480 12345  |  +91 98490 67890",
  rsvpNote: "Kindly grace the occasion with your presence and blessings. No boxed gifts, please.",
  hashtag: "#AnanyaWedsVikram",
  events: [
    {
      name: "Mehendi & Haldi",
      date: "11 Dec 2026",
      time: "11:00 AM",
      venue: "Durbar Lawn, Falaknuma",
      attire: "Sunlit Yellows & Florals"
    },
    {
      name: "Sangeet Gala",
      date: "11 Dec 2026",
      time: "7:30 PM",
      venue: "Gol Bungalow Courtyard",
      attire: "Indo-Western Shimmer"
    },
    {
      name: "Baraat & Pheras",
      date: "12 Dec 2026",
      time: "6:30 PM",
      venue: "Royal Palace Pavilion",
      attire: "Traditional Silk & Sherwani"
    },
    {
      name: "Grand Reception",
      date: "12 Dec 2026",
      time: "9:00 PM",
      venue: "Grand Jade Banquet Hall",
      attire: "Formal Ethnic / Black Tie"
    }
  ]
};

window.WEDDING_STORAGE_KEY = "shubh_pdf_wedding_data_v1";

window.loadWeddingData = function () {
  let merged = JSON.parse(JSON.stringify(window.DEFAULT_WEDDING_DATA));

  // 1. Load from localStorage if customized in Studio
  try {
    const saved = localStorage.getItem(window.WEDDING_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      merged = Object.assign(merged, parsed);
      if (Array.isArray(parsed.events) && parsed.events.length > 0) {
        merged.events = parsed.events;
      }
    }
  } catch (e) {
    // Ignore storage errors in sandboxed/file origins
  }

  // 2. Override with URL query parameters (ideal for Puppeteer / SaaS links)
  try {
    const params = new URLSearchParams(window.location.search);
    const simpleKeys = [
      "blessing", "hostLine", "inviteLine", "brideName", "brideSurname",
      "brideParents", "groomName", "groomSurname", "groomParents",
      "weddingDate", "weddingDayNum", "weddingMonthYear", "weddingTime",
      "venueName", "venueAddress", "city", "dressCode", "rsvpTitle",
      "rsvpHosts", "rsvpPhone", "rsvpNote", "hashtag"
    ];
    simpleKeys.forEach((key) => {
      if (params.has(key) && params.get(key).trim() !== "") {
        merged[key] = params.get(key);
      }
    });
    if (params.has("data")) {
      const encoded = JSON.parse(decodeURIComponent(params.get("data")));
      merged = Object.assign(merged, encoded);
    }
  } catch (e) {
    console.warn("Could not parse URL parameters:", e);
  }

  return merged;
};
