// lantern-mango-47
// book search: queries the open library search api and displays the top 10 results
(function () {
  "use strict";

  // the api url and the fields we want back from open library
  var API = "https://openlibrary.org/search.json";
  var FIELDS = "key,title,author_name,first_publish_year,cover_i,ebook_access";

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

  // keeps the last 10 results in memory so the filters can work
  // without having to send another request to the api
  var currentBooks = [];

  // converts the api's availability values into something easier for users to understand
  function availability(access) {
    switch (access) {
      case "public": return "Free to read online";
      case "borrowable": return "Can be borrowed digitally";
      case "printdisabled": return "Available for print-disabled readers";
      default: return "No digital copy available";
    }
  }

  // keeps all the status messages in one function
  // this also lets us add the error styling when needed
  function setStatus(text, isError) {
    status.textContent = text;
    status.classList.toggle("is-error", Boolean(isError));
  }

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

    // display the cover if available, otherwise use a placeholder
    if (doc.cover_i) {
      var img = document.createElement("img");

      img.src = "https://covers.openlibrary.org/b/id/" +
        encodeURIComponent(doc.cover_i) + "-M.jpg";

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

    // helper function for author, publication year and availability
    function line(label, text) {
      var p = document.createElement("p");
      var strong = document.createElement("strong");

      strong.textContent = label + ": ";
      p.appendChild(strong);
      p.appendChild(document.createTextNode(text));
      info.appendChild(p);
    }

    line(
      "Author(s)",
      doc.author_name ? doc.author_name.join(", ") : "Unknown"
    );

    line(
      "First published",
      doc.first_publish_year ? String(doc.first_publish_year) : "Unknown"
    );

    line(
      "Availability",
      availability(doc.ebook_access)
    );

    var linkP = document.createElement("p");
    var a = document.createElement("a");

    a.href = "https://openlibrary.org" + doc.key;
    a.target = "_blank";

    a.rel = "noopener noreferrer";

    a.textContent = "View on Open Library";

    linkP.appendChild(a);
    info.appendChild(linkP);
    panel.appendChild(info);

    // toggle the book details when the title is clicked
    toggle.addEventListener("click", function () {
      var open = toggle.getAttribute("aria-expanded") === "true";

      toggle.setAttribute("aria-expanded", String(!open));

      panel.hidden = open;
    });

    li.appendChild(toggle);
    li.appendChild(panel);

    return li;
  }

  // applies the filters to the books we already downloaded
  // this means changing a filter does not make another api request
  function render() {
    var from = yearFrom.value === "" ? null : Number(yearFrom.value);
    var to = yearTo.value === "" ? null : Number(yearTo.value);

    var shown = currentBooks.filter(function (doc) {
      if (coversOnly.checked && !doc.cover_i) return false;

      if (
        from !== null &&
        (!doc.first_publish_year || doc.first_publish_year < from)
      ) {
        return false;
      }

      if (
        to !== null &&
        (!doc.first_publish_year || doc.first_publish_year > to)
      ) {
        return false;
      }

      return true;
    });

    list.replaceChildren();

    shown.forEach(function (doc, i) {
      list.appendChild(buildBook(doc, i));
    });

    if (currentBooks.length > 0 && shown.length === 0) {
      setStatus("No books match your filters. Try widening them.");
    } else if (shown.length > 0) {
      setStatus(
        "Showing " + shown.length + " of " + currentBooks.length +
        " results. Select a title for details."
      );
    }
  }

  // the search only happens when the form is submitted
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var query = input.value.trim();

    if (query === "") {
      queryError.textContent =
        "Enter a title, author or subject to search for.";

      input.classList.add("invalid");
      return;
    }

    if (query.length > 100) {
      queryError.textContent =
        "Please keep your search under 100 characters.";

      input.classList.add("invalid");
      return;
    }

    queryError.textContent = "";
    input.classList.remove("invalid");

    button.disabled = true;
    list.replaceChildren();
    filters.hidden = true;
    setStatus("Searching…");

    var url = API + "?q=" + encodeURIComponent(query) +
      "&limit=10&fields=" + FIELDS;

    fetch(url)
      .then(function (response) {
        // fetch does not automatically treat http errors as errors,
        // so we check the response ourselves
        if (!response.ok) {
          throw new Error("HTTP " + response.status);
        }

        return response.json();
      })

      .then(function (json) {
        // only keep the first 10 books from the api response
        currentBooks = json.docs.slice(0, 10);

        if (currentBooks.length === 0) {
          setStatus(
            "No results found for “" + query +
            "”. Check the spelling or try a different keyword."
          );
          return;
        }

        filters.hidden = false;
        render();
      })

      .catch(function () {
        setStatus(
          "Something went wrong while searching. Check your connection and try again.",
          true
        );
      })

      .finally(function () {
        setTimeout(function () {
          button.disabled = false;
        }, 1000);
      });
  });

  input.addEventListener("input", function () {
    queryError.textContent = "";
    input.classList.remove("invalid");
  });

  // these filters work with the results already stored in currentBooks,
  // so changing them does not make another api request
  coversOnly.addEventListener("change", render);
  yearFrom.addEventListener("input", render);
  yearTo.addEventListener("input", render);
})();