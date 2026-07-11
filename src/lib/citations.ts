const citationPattern = /\[(\d+)\]/g;

export function extractCitationNumbers(answer: string) {
  return Array.from(answer.matchAll(citationPattern), (match) => Number(match[1]))
    .filter((citation) => Number.isSafeInteger(citation) && citation > 0);
}

export function hasOnlyAvailableCitations(
  citationNumbers: number[],
  sourceCount: number
) {
  return citationNumbers.every(
    (citation) => citation >= 1 && citation <= sourceCount
  );
}

export function getUniqueValidCitationNumbers(
  citationNumbers: number[],
  sourceCount: number
) {
  const uniqueCitations = new Set<number>();

  for (const citation of citationNumbers) {
    if (citation >= 1 && citation <= sourceCount) {
      uniqueCitations.add(citation);
    }
  }

  return [...uniqueCitations];
}
