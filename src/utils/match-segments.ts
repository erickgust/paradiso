type Segment = { text: string; match: boolean };

function fold(character: string) {
  const [first = ""] = character.normalize("NFD");
  return first.toLocaleLowerCase("pt-BR");
}

export function matchSegments(text: string, query: string): Array<Segment> {
  const characters = Array.from(text);
  const needle = Array.from(query.trim(), fold);
  const folded = characters.map(fold);
  const start = needle.length === 0 ? -1 : findSequence(folded, needle);

  if (start === -1) {
    return [{ text, match: false }];
  }

  const end = start + needle.length;
  return [
    { text: characters.slice(0, start).join(""), match: false },
    { text: characters.slice(start, end).join(""), match: true },
    { text: characters.slice(end).join(""), match: false },
  ].filter((segment) => segment.text !== "");
}

function findSequence(haystack: Array<string>, needle: Array<string>) {
  for (let start = 0; start + needle.length <= haystack.length; start += 1) {
    if (needle.every((character, offset) => haystack[start + offset] === character)) {
      return start;
    }
  }
  return -1;
}
