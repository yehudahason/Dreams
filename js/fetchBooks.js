export default async function fetchBooks() {
  const paths = [
    "roe-text.txt",
    "fxp.txt",
    "kaduri.txt",
    "sodot.txt",
    "hai-text.txt",
  ];
  const responses = await Promise.all(
    paths.map((path) => fetch(new URL(`../txt/${path}`, import.meta.url))),
  );

  if (responses.some((response) => !response.ok)) {
    throw new Error("Failed to fetch one or more books");
  }

  return Promise.all(responses.map((response) => response.text()));
}
