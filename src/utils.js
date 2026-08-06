/**
 * Utility to extract clean, smart option names from the main decision question
 * when options are left generic (e.g. Option A/B).
 */
export function getSmartOptionNames(decision, optionA, optionB) {
  let cleanA = optionA || "Option A";
  let cleanB = optionB || "Option B";

  // Check if optionA/optionB are generic placeholders
  const isGenericA = !optionA || 
    /^option\s*a/i.test(optionA.trim()) || 
    /^path\s*a/i.test(optionA.trim()) || 
    optionA === "Proceed / Alternative A" ||
    optionA === "Option A";

  const isGenericB = !optionB || 
    /^option\s*b/i.test(optionB.trim()) || 
    /^path\s*b/i.test(optionB.trim()) || 
    optionB === "Decline / Alternative B" ||
    optionB === "Option B";

  if (isGenericA && isGenericB && decision) {
    // Try to find " or " / " vs " / " vs. " / " versus "
    const orRegex = /\s+(or|vs|vs\.|versus)\s+/i;
    const match = decision.match(orRegex);
    if (match && match.index !== undefined) {
      const splitWord = match[0];
      const parts = decision.split(splitWord);
      if (parts.length >= 2) {
        let partA = parts[0].trim();
        let partB = parts[1].trim();

        // Clean up common prefixes like "Should I buy", "Should I choose", etc.
        const cleanPrefixes = [
          /^should\s+i\s+(buy|choose|get|do|go|accept|quit|study|pursue|rent|sell|stay|live\s+in|move\s+to|hire|eat|have)\s+/i,
          /^should\s+i\s+/i,
          /^whether\s+i\s+should\s+/i,
          /^whether\s+to\s+/i,
          /^whether\s+/i,
          /^would\s+you\s+rather\s+/i,
          /^to\s+/i,
          /^choose\s+between\s+/i,
          /^decide\s+between\s+/i
        ];

        for (const prefix of cleanPrefixes) {
          if (prefix.test(partA)) {
            partA = partA.replace(prefix, "");
            break;
          }
        }

        // Clean up trailing punctuation in partB
        partB = partB.replace(/[?.:!]+$/, "").trim();

        if (partA && partB) {
          // Capitalize first letter
          partA = partA.charAt(0).toUpperCase() + partA.slice(1);
          partB = partB.charAt(0).toUpperCase() + partB.slice(1);
          return { a: partA, b: partB };
        }
      }
    }
  }

  return { a: cleanA, b: cleanB };
}
