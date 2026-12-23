export default function updateResults(element, matches, title, language) {
  const heading = document.createElement("h3");
  heading.id = element.getAttribute("aria-labelledby");
  heading.className = "result-heading";
  heading.textContent = title;
  if (language) heading.lang = language;

  if (matches.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-results";
    message.textContent = "אין תוצאות";
    element.replaceChildren(heading, message);
    return;
  }

  const contents = document.createDocumentFragment();
  for (const [index, match] of matches.entries()) {
    if (index > 0) {
      const separator = document.createElement("p");
      separator.setAttribute("aria-hidden", "true");
      separator.textContent = "*";
      contents.append(separator);
    }

    const excerpt = document.createElement("p");
    excerpt.className = "result-excerpt";
    excerpt.textContent = match;
    contents.append(excerpt);
  }
  element.replaceChildren(heading, contents);
}
