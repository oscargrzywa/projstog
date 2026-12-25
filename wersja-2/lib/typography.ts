/** Skleja jednoliterowe słówka („i", „w", „z"…) z następnym wyrazem, żeby
    nie wisiały na końcu wiersza. Dla nagłówków i krótkich zdań. */
export const tidy = (text: string) => text.replace(/(?<=^|[\s\u00a0(„])([aiouwz]) /gi, "$1\u00a0");
