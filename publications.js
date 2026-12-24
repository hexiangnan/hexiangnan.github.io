"use strict";

const filters = document.querySelector("#publication-filters");
const search = document.querySelector("#search");
const topic = document.querySelector("#topic");
const year = document.querySelector("#year");
const venue = document.querySelector("#venue");
const status = document.querySelector("#filter-status");
const years = Array.from(document.querySelectorAll(".publication-year"), (section) => ({
  section,
  year: section.dataset.year,
  papers: Array.from(section.querySelectorAll("[data-venue]"), (item) => {
    const topics = Array.from(item.querySelectorAll(".entry-topics span"), (tag) => tag.textContent.trim());
    const fields = Array.from(item.querySelectorAll("h3, .authors, .entry-meta"), (field) => field.textContent);
    return {
      item,
      venue: item.dataset.venue,
      topics,
      text: normalize([...fields, item.dataset.venue, ...topics].join(" ")),
    };
  }),
}));

function normalize(text) {
  return text.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "");
}

for (const group of years) {
  year.add(new Option(group.year, group.year));
}

const papers = years.flatMap((group) => group.papers);
for (const [select, labels] of [
  [topic, papers.flatMap((paper) => paper.topics)],
  [venue, papers.map((paper) => paper.venue)],
]) {
  for (const label of Array.from(new Set(labels)).sort((a, b) => a.localeCompare(b))) {
    select.add(new Option(label, label));
  }
}

function applyFilters() {
  const terms = normalize(search.value).trim().split(/\s+/).filter(Boolean);
  let count = 0;

  for (const group of years) {
    let matchesInYear = 0;
    for (const paper of group.papers) {
      const matches = (!year.value || year.value === group.year)
        && (!venue.value || venue.value === paper.venue)
        && (!topic.value || paper.topics.includes(topic.value))
        && terms.every((term) => paper.text.includes(term));
      paper.item.hidden = !matches;
      matchesInYear += Number(matches);
    }
    group.section.hidden = matchesInYear === 0;
    count += matchesInYear;
  }

  status.textContent = count === 0 ? "No publications match these filters."
    : `${count} ${count === 1 ? "publication" : "publications"}`;
}

search.addEventListener("input", applyFilters);
filters.addEventListener("change", applyFilters);
filters.addEventListener("submit", (event) => {
  event.preventDefault();
  applyFilters();
});
filters.addEventListener("reset", () => requestAnimationFrame(applyFilters));
window.addEventListener("pageshow", applyFilters);
applyFilters();
filters.hidden = false;
