/** True when issue should surface as escalated (high priority or overdue and still open). */
function computeEscalationFlag(priority, dueDate, status) {
  const isHighPriority = priority === "high";
  const due = dueDate ? new Date(dueDate) : null;
  const now = new Date();
  const overdue =
    due !== null &&
    !Number.isNaN(due.getTime()) &&
    due < now &&
    status !== "resolved" &&
    status !== "closed";

  return isHighPriority || overdue ? 1 : 0;
}

module.exports = { computeEscalationFlag };
