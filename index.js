
(() => {
  "use strict";

  const script = document.getElementById("thingyformyring");

  if (!script) return;

  // Read whitespace-separated ring ID / domain pairs.
  const values = (script.dataset.members || "").trim().split(/\s+/);

  if (values.length < 2) {
    console.error("Webring: Invalid data-members format.");
    return;
  }

  const ringID = values[0];
  const domain = values[1].replace(/^https?:\/\//, "").replace(/\/+$/, "");
  const base = "https://" + domain + "/";

  // Find the image map links.
  const links = document.querySelectorAll("map area");

  const destinations = {
    prev: base + "?" + encodeURIComponent(ringID) + "-previous",
    rand: base + "?random",
    next: base + "?" + encodeURIComponent(ringID) + "-next",
    index: base
  };

  links.forEach(area => {
    const destination = destinations[area.alt];

    if (!destination) return;

    area.href = destination;
    area.target = "_blank";
    area.rel = "noopener noreferrer";
  });

})();
