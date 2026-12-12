/* ==========================================================================
   Wedding PDF Template Engine
   Hydrates [data-field] elements, builds ceremony timelines, listens to live
   studio postMessage updates, and triggers print-exact PDF export.
   ========================================================================== */

(function () {
  if (window.self !== window.top) {
    document.documentElement.classList.add("is-embedded-root");
    document.addEventListener("DOMContentLoaded", function () {
      document.body.classList.add("is-embedded");
    });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildMonogram(bride, groom) {
    const b = (bride || "A").trim().charAt(0).toUpperCase();
    const g = (groom || "V").trim().charAt(0).toUpperCase();
    return b + " & " + g;
  }

  function renderEvents(events) {
    const container = document.querySelector("[data-events-list]");
    if (!container || !Array.isArray(events)) return;

    const layout = container.getAttribute("data-events-layout") || "cards";
    container.innerHTML = events
      .map(function (ev, idx) {
        if (layout === "timeline") {
          return (
            '<div class="event-row">' +
              '<div class="event-time-col">' +
                '<div class="event-date">' + escapeHtml(ev.date) + '</div>' +
                '<div class="event-time">' + escapeHtml(ev.time) + '</div>' +
              '</div>' +
              '<div class="event-dot-col"><span class="event-dot"></span></div>' +
              '<div class="event-info-col">' +
                '<div class="event-name">' + escapeHtml(ev.name) + '</div>' +
                '<div class="event-venue">' + escapeHtml(ev.venue) + '</div>' +
                (ev.attire ? '<div class="event-attire">Attire: ' + escapeHtml(ev.attire) + '</div>' : '') +
              '</div>' +
            '</div>'
          );
        }
        if (layout === "grid") {
          return (
            '<div class="event-grid-item">' +
              '<div class="event-index">0' + (idx + 1) + '</div>' +
              '<div class="event-name">' + escapeHtml(ev.name) + '</div>' +
              '<div class="event-meta">' + escapeHtml(ev.date) + ' &bull; ' + escapeHtml(ev.time) + '</div>' +
              '<div class="event-venue">' + escapeHtml(ev.venue) + '</div>' +
              (ev.attire ? '<div class="event-attire">' + escapeHtml(ev.attire) + '</div>' : '') +
            '</div>'
          );
        }
        // Default "cards" layout
        return (
          '<div class="event-card">' +
            '<div class="event-card-top">' +
              '<span class="event-name">' + escapeHtml(ev.name) + '</span>' +
              '<span class="event-date-pill">' + escapeHtml(ev.date) + '</span>' +
            '</div>' +
            '<div class="event-card-meta">' +
              '<span>' + escapeHtml(ev.time) + '</span> &nbsp;&bull;&nbsp; <span>' + escapeHtml(ev.venue) + '</span>' +
            '</div>' +
            (ev.attire ? '<div class="event-attire">Dress Code: ' + escapeHtml(ev.attire) + '</div>' : '') +
          '</div>'
        );
      })
      .join("");
  }

  window.applyWeddingData = function (customData) {
    const base = window.loadWeddingData ? window.loadWeddingData() : {};
    const data = Object.assign({}, base, customData || {});

    // Allow template-specific default blessing override unless user changed it
    const templateBlessing = document.body.getAttribute("data-default-blessing");
    if (
      templateBlessing &&
      (!customData || !customData.blessing) &&
      data.blessing === window.DEFAULT_WEDDING_DATA.blessing
    ) {
      data.blessing = templateBlessing;
    }

    document.querySelectorAll("[data-field]").forEach(function (el) {
      const key = el.getAttribute("data-field");
      if (key === "monogram") {
        el.textContent = buildMonogram(data.brideName, data.groomName);
      } else if (key === "coupleFull") {
        el.textContent = data.brideName + " & " + data.groomName;
      } else if (key === "brideFull") {
        el.textContent = (data.brideName + " " + (data.brideSurname || "")).trim();
      } else if (key === "groomFull") {
        el.textContent = (data.groomName + " " + (data.groomSurname || "")).trim();
      } else if (data[key] !== undefined) {
        el.textContent = data[key];
      }
    });

    if (data.events) {
      renderEvents(data.events);
    }

    // Update page title so Save-as-PDF suggests a nice filename
    if (data.brideName && data.groomName) {
      document.title = data.brideName + "-Weds-" + data.groomName + "-Invitation";
    }
  };

  window.exportToPDF = function () {
    window.print();
  };

  // Listen for live updates from parent gallery studio
  window.addEventListener("message", function (event) {
    if (!event.data || typeof event.data !== "object") return;
    if (event.data.type === "UPDATE_WEDDING_DATA") {
      window.applyWeddingData(event.data.payload);
    } else if (event.data.type === "PRINT_PDF") {
      window.print();
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    window.applyWeddingData();
  });
})();
