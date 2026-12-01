/* Projects, Supporting and Branding tiles.
   Add a tile: add an entry to ENTITIES, then list its key under the page(s)
   in PAGES. The order in PAGES is the order on screen.

   Entity fields:
     name  shown in capitals under the logo
     href  https URL (opens in a new tab) or "/" for the Omun home page
     logo  path under /assets/logos/. Leave it out and the tile shows the
           provisional mark until the logo file is added.
     alt   what the logo shows
     tileClass  optional class for that tile only
     byPage    optional logo and alt for one page, when Supporting
               and Branding show different artwork for the same entity

   Tile labels come from OMUN.copy (js/config.js), so the new-tab note
   follows the chosen language. */
(function () {
  "use strict";

  var ENTITIES = {
    spectrumPatronum: {
      name: "Spectrum Patronum",
      href: "https://spectrumpatronum.es",
      logo: "/assets/logos/spectrum-patronum.svg",
      alt: "Spectrum Patronum logo: a multicoloured line figure"
    },
    archmaje: {
      name: "Archmaje",
      href: "https://archmaje.com",
      logo: "/assets/logos/archmaje.jpg",
      alt: "Archmaje logo: a hooded cat at a DJ mixer, a reflected cat and the word MAJE"
    },
    laCaverne: {
      name: "La Caverne d'Art & Miss",
      href: "https://caverneartemiss.com",
      logo: "/assets/logos/la-caverne.png",
      alt: "La Caverne d'Art & Miss logo: a copper round seal with a bow and arrow",
      tileClass: "is-caverne"
    },
    empsports: {
      name: "EMPsports",
      href: "https://www.instagram.com/empsports/",
      logo: "/assets/logos/empsports.webp",
      alt: "EMPsports logo: a red heartbeat line through a broken circle"
    },
    dspandemonium: {
      name: "dspandemonium",
      href: "https://www.instagram.com/dspandemonium/",
      logo: "/assets/logos/dspandemonium.jpg",
      alt: "dspandemonium profile image: a metallic question mark in flames"
    },
    inframundio: {
      name: "Inframundio",
      href: "https://www.instagram.com/inframundio/",
      logo: "/assets/logos/inframundio.jpg",
      alt: "Inframundio profile image: the word Inframundio in red over a crescent figure"
    },
    oasys: {
      name: "Oasys",
      href: "https://www.instagram.com/oasys.barcelona/"
      /* logo: not found, waiting for the file */
    },
    sentromRetreats: {
      name: "Sentrom Retreats",
      href: "https://www.sentromretreats.com",
      logo: "/assets/logos/sentrom-retreats.webp",
      alt: "Sentrom Retreats logo: a purple circle, a gold tree and a standing figure reflected below, with the words Sentrom Retreats",
      byPage: {
        branding: {
          logo: "/assets/logos/sentrom-retreats-rope.webp",
          alt: "Sentrom Retreats logo: a purple circle, a gold tree and a standing figure wrapped in rope, reflected below, with the words Sentrom Retreats"
        }
      }
    },
    omun: {
      name: "Omun",
      href: "/",
      logo: "/assets/logos/omun.png",
      alt: "Omun logo: the line mark above the Omun wordmark"
    },
    redfine: {
      name: "Redfine",
      href: "https://archmaje.com/redfine/",
      logo: "/assets/logos/redfine.webp",
      alt: "Redfine logo: a red molecule mark"
    },
    bluefoxsounds: {
      name: "Bluefoxsounds",
      href: "https://www.instagram.com/bluefoxsounds/",
      logo: "/assets/logos/bluefoxsounds.webp",
      alt: "Blue Fox Sounds logo: a blue fox head beside a red bass clef, with the words Blue Fox Sounds"
    }
  };

  var PAGES = {
    projects: ["spectrumPatronum", "archmaje"],
    supporting: ["laCaverne", "empsports", "dspandemonium", "inframundio", "oasys", "sentromRetreats"],
    branding: ["archmaje", "empsports", "laCaverne", "omun", "redfine", "bluefoxsounds", "sentromRetreats"]
  };

  var cfg = window.OMUN || { copy: {} };
  var grid = document.getElementById("project-grid");
  var page = document.body.getAttribute("data-page");
  if (!grid || !PAGES[page]) return;

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function langNow() {
    var l = document.documentElement.lang;
    return cfg.copy && cfg.copy[l] ? l : "en";
  }

  function render() {
    var l = langNow();
    var t = (cfg.copy && cfg.copy[l]) || {};
    var prefix = l === "en" ? "" : "/" + l;
    var html = "";
    PAGES[page].forEach(function (key) {
      var e = ENTITIES[key];
      if (!e) return;
      var art = (e.byPage && e.byPage[page]) || e;
      var pending = !art.logo;
      var logo = art.logo || "/assets/logos/placeholder.svg";
      var alt = pending ? (t["tile.placeholderAlt"] || "") : art.alt;
      var img = '<img src="' + esc(logo) + '" alt="' + esc(alt) + '"' +
        (pending ? ' width="80" height="80" class="project-mark"' : "") + ">";
      var body = '<span class="project-logo">' + img + "</span>" +
        '<span class="project-copy"><span class="project-name">' + esc(e.name) + "</span></span>";
      var cls = "project-tile" + (pending ? " is-pending" : "") +
        (e.tileClass ? " " + e.tileClass : "");
      var href = e.href || "";
      if (href.indexOf("https://") === 0) {
        html += '<li><a class="' + cls + '" href="' + esc(href) + '" target="_blank" rel="noopener noreferrer">' +
          body + '<span class="visually-hidden"> (' + esc(t["tile.newTab"] || "") + ")</span></a></li>";
      } else if (href === "/") {
        html += '<li><a class="' + cls + '" href="' + prefix + '/">' + body + "</a></li>";
      } else {
        html += '<li><div class="' + cls + '">' + body + "</div></li>";
      }
    });
    grid.innerHTML = html;
  }

  render();
  new MutationObserver(render).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"]
  });
})();
