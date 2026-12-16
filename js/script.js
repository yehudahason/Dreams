import { searchWord3 } from "./searchWord3.js";
import updateResults from "./updateResults.js";
import fetchBooks from "./fetchBooks.js";
import setupToggle from "./setupToggle.js";

const btn1 = document.querySelector(".btn-1");
const btn2 = document.querySelector(".btn-2");
const btn3 = document.querySelector(".btn-3");
const btn4 = document.querySelector(".btn-4");
const btn5 = document.querySelector(".btn-5");
const text1El = document.querySelector(".text1El");
const text2El = document.querySelector(".text2El");
const text3El = document.querySelector(".text3El");
const text4El = document.querySelector(".text4El");
const text5El = document.querySelector(".text5El");
const form = document.querySelector("#searchForm");
setupToggle(btn1, text1El, "ברכות");
setupToggle(btn2, text2El, "FXP");
setupToggle(btn3, text3El, "כדורינט");
setupToggle(btn4, text4El, "sodot.tv");
setupToggle(btn5, text5El, "האי גאון");

let query;
const searchDiv = document.querySelector(".main-container-search");

const baseUrl = "https://yehudahason.github.io/Dreams";
form.addEventListener("submit", (e) => {
  e.preventDefault();

  query = document.querySelector("#search").value.trim();

  if (query.length < 2) return;

  const url = new URL(window.location.href);
  url.searchParams.set("q", query);

  window.history.pushState({}, "", url);

  handleSearch();
});
// get qeury param from url
const params = new URLSearchParams(window.location.search);
query = params.get("q");

const booksArray = await fetchBooks();

const handleSearch = () => {
  query = query.trim();

  if (query.length < 2) return;

  [text1El, text2El, text3El, text4El, text5El].forEach((el) => {
    el?.replaceChildren();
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
  if (commonWords.includes(query)) {
    const warning = ["ביטוי שכיח מדי חפש משהו אחר"];
    updateResults(text1El, btn1, warning, "ברכות");
    searchDiv.style.visibility = "visible";
    return;
  }

  //For qeury longer that 9 letters split to array
  if (query.length >= 2) {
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
          default:
            return [word];
        }
      })
      .filter(Boolean)
      .filter((el) => !commonWords.includes(el));

    const searchBook = (book) => [
      ...new Set(searchArray.flatMap((word) => searchWord3(book, word))),
    ];
    const matches1 = searchBook(booksArray[0]);
    const matches2 = searchBook(booksArray[1]);
    const matches3 = searchBook(booksArray[2]);
    const matches4 = searchBook(booksArray[3]);
    const matches5 = searchBook(booksArray[4]);

    searchDiv.style.visibility = "visible";
    //If No results
    if (
      matches1.length === 0 &&
      matches2.length === 0 &&
      matches3.length === 0 &&
      matches4.length === 0 &&
      matches5.length === 0
    ) {
      updateResults(text1El, btn1, ["אין תוצאות חפש משהו אחר"], "ברכות");
      return;
    }
    updateResults(text1El, btn1, matches1, "ברכות");
    updateResults(text2El, btn2, matches2, "FXP");
    updateResults(text3El, btn3, matches3, "כדורינט");
    updateResults(text4El, btn4, matches4, "sodot.tv");
    updateResults(text5El, btn5, matches5, "האי גאון");
  }
  //Already done search so return
  if (query.length >= 2) return;
  const matches1 = searchWord3(booksArray[0], query);
  const matches2 = searchWord3(booksArray[1], query);
  const matches3 = searchWord3(booksArray[2], query);
  const matches4 = searchWord3(booksArray[3], query);
  const matches5 = searchWord3(booksArray[4], query);

  searchDiv.style.visibility = "visible";
  //No results return
  if (
    matches1.length === 0 &&
    matches2.length === 0 &&
    matches3.length === 0 &&
    matches4.length === 0 &&
    matches5.length === 0
  ) {
    updateResults(text1El, btn1, ["אין תוצאות חפש משהו אחר"], "ברכות");
    return;
  }

  updateResults(text1El, btn1, matches1, "ברכות");
  updateResults(text2El, btn2, matches2, "FXP");
  updateResults(text3El, btn3, matches3, "כדורינט");
  updateResults(text4El, btn4, matches4, "sodot.tv");
  updateResults(text5El, btn5, matches5, "האי גאון");
};

// Automatically search when URL contains ?q=
if (query?.trim()) {
  document.querySelector("#search").value = query;
  handleSearch();
}

window.addEventListener("popstate", () => {
  const params = new URLSearchParams(window.location.search);

  query = params.get("q") ?? "";

  document.querySelector("#search").value = query;

  if (query.length >= 2) {
    handleSearch();
  } else {
    [text1El, text2El, text3El, text4El, text5El].forEach((el) => {
      el.replaceChildren();
    });

    searchDiv.style.visibility = "hidden";
  }
});
