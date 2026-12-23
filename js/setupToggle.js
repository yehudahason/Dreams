export function setExpanded(button, element, expanded) {
  element.hidden = !expanded;
  button.setAttribute("aria-expanded", String(expanded));
}

export default function setupToggle(button, element) {
  const action = button.querySelector(".toggle-action");

  function setVisibility(expanded) {
    setExpanded(button, element, expanded);
    action.textContent = expanded ? "הסתר" : "הצג";
  }

  button.addEventListener("click", () => setVisibility(element.hidden));
  return setVisibility;
}
