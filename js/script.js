import { searchWord3 } from "./searchWord3.js";
import updateResults from "./updateResults.js";
import fetchBooks from "./fetchBooks.js";
import setupToggle, { setExpanded } from "./setupToggle.js";

const form = document.querySelector("#searchForm");
const input = document.querySelector("#search");
const error = document.querySelector("#searchError");
const status = document.querySelector("#searchStatus");
const results = document.querySelector(".main-container-search");
const notice = document.querySelector("#searchNotice");
const matchesPanel = document.querySelector("#searchMatches");
const sources = [
  { title: "ברכות" },
  { title: "FXP", language: "en" },
  { title: "כדורינט" },
  { title: "sodot.tv", language: "en" },
  { title: "האי גאון" },
].map(({ title, language }, index) => {
  const id = index + 1;
  const element = document.querySelector(`#results-${id}`);
  const button = document.querySelector(`.btn-${id}`);
  const setVisibility = setupToggle(button, element);
  return { element, title, language, setVisibility };
});

const hint = document.querySelector("#searchHint");
const hintButton = document.querySelector(".hint-button");
const hintContainer = document.querySelector(".hover-con");
let openedOnHover = false;

hintButton.addEventListener("click", () => {
  openedOnHover = false;
  setExpanded(hintButton, hint, hint.hidden);
});
hintButton.addEventListener("blur", () => {
  if (!openedOnHover) setExpanded(hintButton, hint, false);
});
hintContainer.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "touch" && hint.hidden) {
    openedOnHover = true;
    setExpanded(hintButton, hint, true);
  }
});
hintContainer.addEventListener("pointerleave", () => {
  if (openedOnHover) {
    openedOnHover = false;
    setExpanded(hintButton, hint, false);
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !hint.hidden) {
    openedOnHover = false;
    setExpanded(hintButton, hint, false);
  }
});

const commonWords = [
  "הרואה",
  "רואה",
  "בחלום",
  "חלום",
  "של",
  "לי",
  "יש",
  "אחר",
  "אומר",
  "על",
  "מתוך",
  "מקום",
  "רבים",
  "טובים",
  "ימים",
  "עם",
  "עים",
];

let booksRequest;
let searchVersion = 0;

function showNotice(message) {
  results.hidden = false;
  matchesPanel.hidden = true;
  notice.hidden = false;
  notice.textContent = message;
  status.textContent = message;
}

function findMatches(books, query) {
  const searchArray = query
    //replace all query
    .replace(/יום (הכיפורים|כיפורים|הכפורים|כפורים)/g, "תענית")
    .replace(/["']/g, "")
    .split(/\s+/)
    //replace split words
    .flatMap((word) => {
      switch (word) {
        case "אגם":
        case "מקווה":
        case "בים":
        case "מעיין":
        case "מעין":
        case "ים":
          return ["אגם", "מקווה", "בים", "מעיין", "מעין"];
        case "ברכה":
        case "בריכה":
        case "בבריכה":
          return ["בברכה", "בריכה", "מעין"];
        case "הר":
        case "להר":
        case "עולה":
          return ["נאוו", "עולה", "להר"];

        case "סיר":
        case "קדירה":
        case "קדרה":
          return ["קדירה", "קדרה", "סיר"];
        case "נחל":
        case "נהר":
          return ["נחל", "נהר"];
        case "צפור":
        case "ציפור":
          return ["צפור", "ציפור"];
        case "מים":
          return ["מים", "במים"];

        case "תענית":
        case "כפורים":
        case "הכיפורים":
        case "הכפורים":
        case "כיפורים":
        case "מתענה":
        case "נעילה":
          return ["תענית", "מתענה", "כפורים", "כיפורים", "נעילה"];
        case "מרחץ":
        case "מקלחת":
        case "במקלחת":
        case "למקלחת":
        case "רוחץ":
        case "הרוחץ":
        case "מתקלח":
          return ["מרחץ", "מקלחת", "רוחץ", "הרוחץ"];

        case "ספינה":
        case "עריבה":
          return ["ספינה", "עריבה", "ששט"];
        case "פרה":
        case "פרות":
        case "שורים":
        case "שור":
          return ["פרות", "פרה", "שור", "שורים"];
        case "בירה":
        case "ברה":
        case "שכר":
        case "שיכר":
          return ["חטין", "שכר", "שיכר", "חיטים", "חטים", "חיטין"];
        case "חיטים":
        case "חיטה":
        case "חטים":
        case "חיטין":
        case "חיטן":
          return ["חטים", "חיטים", "חיטה", "חטין", "חיטין"];
        default:
          return [word];
      }
    })
    .filter(Boolean)
    .filter((el) => !commonWords.includes(el));

  const searchBook = (book) => [
    ...new Set(searchArray.flatMap((word) => searchWord3(book, word))),
  ];
  return books.map(searchBook);
}

async function showSearch(query) {
  const version = ++searchVersion;
  status.textContent = "";
  if (query.length < 2) {
    results.hidden = true;
    return;
  }

  if (commonWords.includes(query)) {
    showNotice("ביטוי שכיח מדי חפש משהו אחר");
    return;
  }

  status.textContent = "מחפש פירושים…";

  let books;
  try {
    booksRequest ??= fetchBooks();
    books = await booksRequest;
  } catch {
    booksRequest = undefined;
    if (version === searchVersion) {
      showNotice("לא ניתן לטעון את תוצאות החיפוש. נסו שוב.");
    }
    return;
  }
  if (version !== searchVersion) return;

  const matches = findMatches(books, query);
  const count = matches.reduce((total, list) => total + list.length, 0);
  if (count === 0) {
    showNotice("אין תוצאות חפש משהו אחר");
    return;
  }

  sources.forEach(({ element, title, language, setVisibility }, index) => {
    updateResults(element, matches[index], title, language);
    setVisibility(matches[index].length !== 0);
  });
  notice.hidden = true;
  matchesPanel.hidden = false;
  results.hidden = false;
  status.textContent = `מספר תוצאות עבור „${query}”: ${count}`;
}

function clearError() {
  error.hidden = true;
  input.removeAttribute("aria-invalid");
  input.setAttribute("aria-describedby", "searchHint");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const query = input.value.trim();

  if (query.length < 2) {
    error.hidden = false;
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", "searchError searchHint");
    if (document.activeElement === input)
      status.textContent = error.textContent;
    else input.focus();
    return;
  }

  clearError();
  const url = new URL(window.location.href);
  url.searchParams.set("q", query);
  window.history.pushState({}, "", url);
  showSearch(query);
});

input.addEventListener("input", () => {
  if (input.value.trim().length >= 2 && !error.hidden) {
    clearError();
    status.textContent = "";
  }
});

function restoreSearch() {
  const query = new URLSearchParams(window.location.search).get("q") ?? "";
  input.value = query;
  clearError();
  showSearch(query.trim());
}

window.addEventListener("popstate", restoreSearch);
restoreSearch();
