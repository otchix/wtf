
// Levenshtein distance function
const levenshtein = (a: string, b: string): number => {
    const an = a ? a.length : 0;
    const bn = b ? b.length : 0;
    if (an === 0) return bn;
    if (bn === 0) return an;
    const matrix = Array(an + 1).fill(null).map(() => Array(bn + 1).fill(null));
    for (let i = 0; i <= an; i += 1) {
        matrix[i][0] = i;
    }
    for (let j = 0; j <= bn; j += 1) {
        matrix[0][j] = j;
    }
    for (let i = 1; i <= an; i += 1) {
        for (let j = 1; j <= bn; j += 1) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,      // deletion
                matrix[i][j - 1] + 1,      // insertion
                matrix[i - 1][j - 1] + cost, // substitution
            );
        }
    }
    return matrix[an][bn];
};

const normalizeString = (str: string): string => {
    if (!str) return '';
    return str
        .trim()
        .toLowerCase()
        // Remove common trailing punctuation
        .replace(/[.!?,\s]+$/, '');
};

export type AnswerCheckResult = 'correct' | 'incorrect' | 'almost-correct';

export const checkAnswer = (userAnswer: string, correctAnswer: string): AnswerCheckResult => {
    const normalizedUser = normalizeString(userAnswer);
    const normalizedCorrect = normalizeString(correctAnswer);

    if (normalizedUser === normalizedCorrect) {
        return 'correct';
    }

    const distance = levenshtein(normalizedUser, normalizedCorrect);

    // Determine threshold for "almost-correct" based on answer length.
    // Allow 1 mistake for short answers (<=6 chars), 2 for longer ones.
    const threshold = normalizedCorrect.length <= 6 ? 1 : 2;

    if (distance <= threshold) {
        return 'almost-correct';
    }

    return 'incorrect';
};
