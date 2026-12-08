
const http = require("http");

const HTML = `
<script
  data-members="
    dd urlhere.com
    thingy here.net
    andspaces-CAPITALTOO justseperatesbywhitespaceiscasesensitive.org
  "
></script>
`;

function getMembers() {
  const match = HTML.match(/data-members=["']([\s\S]*?)["']/i);

  if (!match) return [];

  return match[1]
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

const members = getMembers();

function normalizeDomain(domain) {
  return domain.replace(/^https?:\/\//i, "");
}

function getTarget(query) {
  if (!members.length) return null;

  if (query === "random") {
    return members[Math.floor(Math.random() * members.length)];
  }

  const next = query.match(/^(.+)-next$/);
  const previous = query.match(/^(.+)-previous$/);

  if (next || previous) {
    const slug = (next || previous)[1];
    const index = members.findIndex((_, i) => {
      return getSlug(i) === slug;
    });

    if (index === -1) return null;

    const direction = next ? 1 : -1;
    const newIndex = (index + direction + members.length) % members.length;

    return members[newIndex];
  }

  const index = members.findIndex((_, i) => getSlug(i) === query);

  return index === -1 ? null : members[index];
}

function getSlug(index) {
  // Every pair is slug + domain.
  return members[index * 2] || null;
}

function getDomain(index) {
  return members[index * 2 + 1] || null;
}

// Parse slug/domain pairs.
const entries = [];

for (let i = 0; i + 1 < members.length; i += 2) {
  entries.push({
    slug: members[i],
    domain: members[i + 1]
  });
}

function resolve(query) {
  if (!entries.length) return null;

  if (query === "random") {
    return entries[Math.floor(Math.random() * entries.length)];
  }

  const next = query.match(/^(.+)-next$/);
  const previous = query.match(/^(.+)-previous$/);

  if (next || previous) {
    const slug = (next || previous)[1];
    const index = entries.findIndex(entry => entry.slug === slug);

    if (index === -1) return null;

    const direction = next ? 1 : -1;
    const newIndex =
      (index + direction + entries.length) % entries.length;

    return entries[newIndex];
  }

  return entries.find(entry => entry.slug === query) || null;
}

http.createServer((req, res) => {
  const url = new URL(req.url, "http://localhost");

  // Query is everything after ?
  const query = decodeURIComponent(url.search.slice(1));

  const entry = resolve(query);

  if (!entry) {
    res.writeHead(404, {
      "Content-Type": "text/plain"
    });
    return res.end("Unknown slug or command.");
  }

  res.writeHead(302, {
    Location: "https://" + normalizeDomain(entry.domain)
  });

  res.end();
}).listen(3000, () => {
  console.log("Running at http://localhost:3000");
});
