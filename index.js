/**
 * Checks whether a given value is a palindrome.
 *
 * The check is case-insensitive and ignores any non-alphanumeric
 * characters (spaces, punctuation, etc.), so inputs like
 * "A man, a plan, a canal: Panama" are recognized as palindromes.
 *
 * @param {string} input - The value to test.
 * @returns {boolean} True if `input` is a palindrome, otherwise false.
 */
function isPalindrome(input) {
  if (typeof input !== 'string') {
    return false;
  }

  const normalized = input.toLowerCase().replace(/[^a-z0-9]/g, '');

  // An empty string (after normalization) is trivially a palindrome.
  for (let i = 0, j = normalized.length - 1; i < j; i++, j--) {
    if (normalized[i] !== normalized[j]) {
      return false;
    }
  }

  return true;
}

module.exports = { isPalindrome };
