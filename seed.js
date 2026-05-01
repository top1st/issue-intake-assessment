const { initDb, getDb } = require("./db");
const { generateSummaryAndAction } = require("./services/ai");
const { computeEscalationFlag } = require("./services/escalation");

async function seed() {
  await initDb();
  const db = getDb();

  const countRow = await db.get("SELECT COUNT(*) AS c FROM issues");
  if (countRow.c > 0) {
    console.log("Issues table already has rows; skipping seed.");
    process.exit(0);
  }

  const sample = [
    {
      title: "Login timeout",
      description: "Users cannot log in after 2FA. Error code 500.",
      priority: "high",
      category: "technical",
      status: "open",
      due_date: "2025-05-15",
    },
    {
      title: "Invoice missing",
      description: "April invoice not generated for customer #234.",
      priority: "high",
      category: "billing",
      status: "in_progress",
      due_date: "2025-05-10",
    },
    {
      title: "Dark mode request",
      description: "Implement dark theme for dashboard.",
      priority: "low",
      category: "feature request",
      status: "open",
      due_date: null,
    },
    {
      title: "Database slow query",
      description: "Reports page takes 30 seconds to load.",
      priority: "medium",
      category: "technical",
      status: "in_progress",
      due_date: null,
    },
  ];

  for (const row of sample) {
    const { summary, suggestedNextAction } = generateSummaryAndAction(
      row.title,
      row.description,
      row.priority,
      row.category
    );
    const escalationFlag = computeEscalationFlag(row.priority, row.due_date, row.status);
    await db.run(
      `INSERT INTO issues (title, description, priority, category, status, summary, suggested_next_action, due_date, escalation_flag)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        row.title,
        row.description,
        row.priority,
        row.category,
        row.status,
        summary,
        suggestedNextAction,
        row.due_date,
        escalationFlag,
      ]
    );
  }

  console.log("Sample data inserted.");
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
