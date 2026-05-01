/**
 * Rule-based summary and next-action generator (fallback when no LLM is configured).
 * Swap this module for an OpenAI (or other) client while keeping the same return shape.
 */
function generateSummaryAndAction(title, description, priority, category) {
  let summary = title;
  if (description && description.trim()) {
    const firstSentence = description.split(/[.!?]/)[0].trim();
    const snippet =
      firstSentence.length > 100 ? `${firstSentence.substring(0, 97)}...` : firstSentence;
    summary = `${title}: ${snippet}`;
  }

  const lowerPriority = String(priority).toLowerCase();
  const lowerCategory = String(category).toLowerCase();

  let suggestedNextAction = "";

  if (lowerPriority === "high") {
    if (lowerCategory === "technical" || lowerCategory === "bug") {
      suggestedNextAction = "Immediate investigation by engineering lead.";
    } else if (lowerCategory === "billing") {
      suggestedNextAction = "Contact finance team urgently; escalate to manager.";
    } else {
      suggestedNextAction = "Escalate to senior support for immediate handling.";
    }
  } else if (lowerPriority === "medium") {
    if (lowerCategory === "feature request") {
      suggestedNextAction = "Product team evaluation required.";
    } else {
      suggestedNextAction = "Schedule for next sprint review.";
    }
  } else {
    suggestedNextAction = "Add to backlog; reassess in weekly triage.";
  }

  return { summary, suggestedNextAction };
}

module.exports = { generateSummaryAndAction };
