(function () {
  var KEY = "shiftsage.waitlist.v1";
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  var form = document.getElementById("waitlist-form");
  if (!form) return;
  var error = document.getElementById("wl-error");

  function readList() {
    try {
      var raw = localStorage.getItem(KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var name = form.name.value.trim();
    var email = form.email.value.trim();
    var restaurant = form.restaurant.value.trim();
    var locations = Number(form.locations.value);
    error.hidden = true;
    if (!name || !email || !restaurant || !form.locations.value) {
      error.hidden = false;
      error.textContent = "Add your name, email, restaurant, and how many locations you run.";
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      error.hidden = false;
      error.textContent = "That email does not look complete.";
      form.email.focus();
      return;
    }
    if (!Number.isFinite(locations) || locations < 1 || locations > 99) {
      error.hidden = false;
      error.textContent = "Enter a location count between 1 and 99.";
      form.locations.focus();
      return;
    }
    var entry = {
      name: name,
      email: email,
      restaurant: restaurant,
      locations: locations,
      at: new Date().toISOString()
    };
    var list = readList().filter(function (item) {
      return String(item.email || "").toLowerCase() !== email.toLowerCase();
    });
    list.push(entry);
    try {
      localStorage.setItem(KEY, JSON.stringify(list));
    } catch (err) {
      error.hidden = false;
      error.textContent = "This browser blocked local storage, so the note could not be saved.";
      return;
    }
    var card = document.getElementById("waitlist-card");
    card.innerHTML =
      '<div class="success" role="status">' +
      "<h3>Saved on this browser.</h3>" +
      "<p><strong>" + escapeHtml(name) + "</strong> · " + escapeHtml(email) + "</p>" +
      "<p>" + escapeHtml(restaurant) + " · " + locations + (locations === 1 ? " location" : " locations") + "</p>" +
      "<p>Nothing was emailed or uploaded. This browser now has " + list.length + (list.length === 1 ? " waitlist note." : " waitlist notes.") + "</p>" +
      '<button class="btn btn-secondary" type="button" id="wl-another">Add another</button>' +
      "</div>";
    document.getElementById("wl-another").addEventListener("click", function () {
      window.location.reload();
    });
  });

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
})();
