// lantern-mango-47
// Book search: queries the Open Library Search API and renders the top 10 results.
(function () {
  "use strict";

  var API = "https://openlibrary.org/search.json";
  var FIELDS = "key,title,author_name,first_publish_year,cover_i,ebook_access";

  // ----- DOM references -----
  var form = document.getElementById("search-form");
  var input = document.getElementById("query");
  var button = document.getElementById("search-btn");
  var queryError = document.getElementById("query-error");
  var status = document.getElementById("status");
  var list = document.getElementById("results");
  var filters = document.getElementById("filters");
  var coversOnly = document.getElementById("covers-only");
  var yearFrom = document.getElementById("year-from");
  var yearTo = document.getElementById("year-to");

  var currentBooks = [];   // the ten results from the last successful search

  // Human-readable availability from Open Library's ebook_access field
  function availability(access) {
    switch (access) {
      case "public": return "Free to read online";
      case "borrowable": return "Can be borrowed digitally";
      case "printdisabled": return "Available for print-disabled readers";
      default: return "No digital copy available";
    }
  }

  function setStatus(text, isError) {
    status.textContent = text;
    status.classList.toggle("is-error", Boolean(isError));
  }

  // Build one result: a toggle button (title) and a hidden details panel
  function buildBook(doc, index) {
    var li = document.createElement("li");
    li.className = "book";

    var panelId = "details-" + index;
    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "book-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", panelId);
    toggle.textContent = doc.title || "Untitled";

    var panel = document.createElement("div");
    panel.className = "book-details";
    panel.id = panelId;
    panel.hidden = true;

    // Cover image if one exists, otherwise a placeholder box
    if (doc.cover_i) {
      var img = document.createElement("img");
      img.src = "https://covers.openlibrary.org/b/id/" + encodeURIComponent(doc.cover_i) + "-M.jpg";
      img.alt = "Cover of " + doc.title;
      img.width = 120;
      img.loading = "lazy";
      panel.appendChild(img);
    } else {
      var none = document.createElement("div");
      none.className = "no-cover";
      none.textContent = "No cover available";
      panel.appendChild(none);
    }

    var info = document.createElement("div");
    function line(label, text) {
      var p = document.createElement("p");
      var strong = document.createElement("strong");
      strong.textContent = label + ": ";
      p.appendChild(strong);
      p.appendChild(document.createTextNode(text));
      info.appendChild(p);
    }
    line("Author(s)", doc.author_name ? doc.author_name.join(", ") : "Unknown");
    line("First published", doc.first_publish_year ? String(doc.first_publish_year) : "Unknown");
    line("Availability", availability(doc.ebook_access));

    var linkP = document.createElement("p");
    var a = document.createElement("a");
    a.href = "https://openlibrary.org" + doc.key;      // e.g. /works/OL82548W
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = "View on Open Library";
    linkP.appendChild(a);
    info.appendChild(linkP);
    panel.appendChild(info);

    // Expand / collapse on click
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
    });

    li.appendChild(toggle);
    li.appendChild(panel);
    return li;
  }

  // Apply the interactive filters to the stored results and redraw
  function render() {
    var from = yearFrom.value === "" ? null : Number(yearFrom.value);
    var to = yearTo.value === "" ? null : Number(yearTo.value);

    var shown = currentBooks.filter(function (doc) {
      if (coversOnly.checked && !doc.cover_i) { return false; }
      if (from !== null && (!doc.first_publish_year || doc.first_publish_year < from)) { return false; }
      if (to !== null && (!doc.first_publish_year || doc.first_publish_year > to)) { return false; }
      return true;
    });

    list.replaceChildren();
    shown.forEach(function (doc, i) { list.appendChild(buildBook(doc, i)); });

    if (currentBooks.length > 0 && shown.length === 0) {
      setStatus("No books match your filters. Try widening them.");
    } else if (shown.length > 0) {
      setStatus("Showing " + shown.length + " of " + currentBooks.length + " results. Select a title for details.");
    }
  }

  // Search only runs on submit, never while typing (respects the 1 request/second limit)
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var query = input.value.trim();

    if (query === "") {
      queryError.textContent = "Enter a title, author or subject to search for.";
      input.classList.add("invalid");
      return;
    }
    if (query.length > 100) {
      queryError.textContent = "Please keep your search under 100 characters.";
      input.classList.add("invalid");
      return;
    }
    queryError.textContent = "";
    input.classList.remove("invalid");

    // Feedback: loading state, and block repeat clicks while waiting
    button.disabled = true;
    list.replaceChildren();
    filters.hidden = true;
    setStatus("Searching\u2026");

    var url = API + "?q=" + encodeURIComponent(query) + "&limit=10&fields=" + FIELDS;

    fetch(url)
      .then(function (response) {
        if (!response.ok) { throw new Error("HTTP " + response.status); }
        return response.json();
      })
      .then(function (json) {
        currentBooks = json.docs.slice(0, 10);      // top 10 only
        if (currentBooks.length === 0) {
          setStatus("No results found for \u201C" + query + "\u201D. Check the spelling or try a different keyword.");
          return;
        }
        filters.hidden = false;
        render();
      })
      .catch(function () {
        setStatus("Something went wrong while searching. Check your connection and try again.", true);
      })
      .finally(function () {
        // Wait one second before re-enabling to stay inside the rate limit
        setTimeout(function () { button.disabled = false; }, 1000);
      });
  });

  input.addEventListener("input", function () {
    queryError.textContent = "";
    input.classList.remove("invalid");
  });

  // Filters work on results already fetched, so they make no extra API calls
  coversOnly.addEventListener("change", render);
  yearFrom.addEventListener("input", render);
  yearTo.addEventListener("input", render);
})();
