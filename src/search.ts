import { products } from "./data/products";
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
// Distancia de edición con transposición de dos letras contiguas.
function distance(a: string, b: string) {
  const rows = Array.from({ length: a.length + 1 }, () =>
    Array.from({ length: b.length + 1 }, (_, i) => i),
  );
  for (let i = 1; i <= a.length; i++) {
    rows[i][0] = i;
    for (let j = 1; j <= b.length; j++) {
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]),
      );
      if (i > 1 && j > 1 && a[i - 2] === b[j - 1] && a[i - 1] === b[j - 2])
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
    }
  }
  return rows[a.length][b.length];
}
const index = products.map((product) => ({
  product,
  fields: [
    product.title,
    product.category,
    product.keywords?.join(" ") || "",
    product.platform,
    product.shortDescription,
    product.longDescription
      .flatMap((b) => [b.heading, ...b.paragraphs, ...b.points])
      .join(" "),
  ].map((s) => normalize(s).split(" ")),
}));
function score(token: string, word: string) {
  if (word === token) return 12;
  if (word.startsWith(token)) return 9;
  if (word.includes(token)) return 6;
  const limit = token.length >= 7 ? 2 : token.length >= 4 ? 1 : 0;
  if (
    limit &&
    Math.abs(token.length - word.length) <= limit &&
    distance(token, word) <= limit
  )
    return 4;
  return 0;
}
export function findProducts(raw: string) {
  const query = normalize(raw.slice(0, 100));
  if (!raw.trim()) return products;
  if (!query) return [];
  const tokens = query.split(" ");
  return index
    .map(({ product, fields }) => {
      const ranks = tokens.map((token) =>
        Math.max(
          ...fields.map(
            (words, i) =>
              Math.max(...words.map((word) => score(token, word))) * (6 - i),
          ),
        ),
      );
      return {
        product,
        rank: ranks.includes(0) ? 0 : ranks.reduce((a, b) => a + b, 0),
      };
    })
    .filter((match) => match.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .map((match) => match.product);
}
