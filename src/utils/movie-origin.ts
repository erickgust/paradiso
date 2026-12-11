const regionNames = new Intl.DisplayNames("pt-BR", { type: "region", fallback: "none" });
const languageNames = new Intl.DisplayNames("pt-BR", { type: "language", fallback: "none" });

function nameOf(names: Intl.DisplayNames, code: string) {
  try {
    return names.of(code) ?? "";
  } catch {
    return "";
  }
}

export function movieOrigin(countryCode: string, languageCode: string) {
  const country = nameOf(regionNames, countryCode);
  const language = nameOf(languageNames, languageCode);
  const capitalized = language.charAt(0).toLocaleUpperCase("pt-BR") + language.slice(1);

  return [country, capitalized].filter((part) => part !== "").join(" · ");
}
