const express = require("express");
const router = express.Router();
const { getDb } = require("../db");
const { generateSummaryAndAction } = require("../services/ai");
const { computeEscalationFlag } = require("../services/escalation");

const validPriorities = ["low", "medium", "high"];
const validCategories = ["technical", "billing", "general", "feature request", "bug"];
const validStatuses = ["open", "in_progress", "resolved", "closed"];

router.post("/", async (req, res) => {
  try {
    const { title, description, priority, category, status = "open", due_date } = req.body;

    if (!title || !description || !priority || !category) {
      return res.status(400).json({
        error: "Missing required fields: title, description, priority, category",
      });
    }
    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "Title is required" });
    }
    if (typeof description !== "string" || !description.trim()) {
      return res.status(400).json({ error: "Description is required" });
    }
    if (!validPriorities.includes(priority)) {
      return res.status(400).json({ error: `Priority must be one of: ${validPriorities.join(", ")}` });
    }
    if (!validCategories.includes(category)) {
      return res.status(400).json({ error: `Category must be one of: ${validCategories.join(", ")}` });
    }
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${validStatuses.join(", ")}` });
    }

    const { summary, suggestedNextAction } = generateSummaryAndAction(
      title.trim(),
      description.trim(),
      priority,
      category
    );
    const escalationFlag = computeEscalationFlag(priority, due_date || null, status);

    const db = getDb();
    const result = await db.run(
      `INSERT INTO issues (title, description, priority, category, status, summary, suggested_next_action, due_date, escalation_flag)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        title.trim(),
        description.trim(),
        priority,
        category,
        status,
        summary,
        suggestedNextAction,
        due_date || null,
        escalationFlag,
      ]
    );

    const newIssue = await db.get("SELECT * FROM issues WHERE id = ?", result.lastID);
    res.status(201).json(newIssue);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { status, category, priority } = req.query;
    let sql = "SELECT * FROM issues WHERE 1=1";
    const params = [];

    if (status && validStatuses.includes(status)) {
      sql += " AND status = ?";
      params.push(status);
    }
    if (category && validCategories.includes(category)) {
      sql += " AND category = ?";
      params.push(category);
    }
    if (priority && validPriorities.includes(priority)) {
      sql += " AND priority = ?";
      params.push(priority);
    }

    sql += " ORDER BY created_at DESC";
    const db = getDb();
    const issues = await db.all(sql, params);
    res.json(issues);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const db = getDb();
    const issue = await db.get("SELECT * FROM issues WHERE id = ?", req.params.id);
    if (!issue) return res.status(404).json({ error: "Issue not found" });
    res.json(issue);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const { title, description, priority, category, status, due_date } = req.body;
    const db = getDb();

    const existing = await db.get("SELECT * FROM issues WHERE id = ?", req.params.id);
    if (!existing) return res.status(404).json({ error: "Issue not found" });

    const updates = {};
    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({ error: "Title cannot be empty" });
      }
      updates.title = title.trim();
    }
    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({ error: "Description cannot be empty" });
      }
      updates.description = description.trim();
    }
    if (priority !== undefined) {
      if (!validPriorities.includes(priority)) return res.status(400).json({ error: "Invalid priority" });
      updates.priority = priority;
    }
    if (category !== undefined) {
      if (!validCategories.includes(category)) return res.status(400).json({ error: "Invalid category" });
      updates.category = category;
    }
    if (status !== undefined) {
      if (!validStatuses.includes(status)) return res.status(400).json({ error: "Invalid status" });
      updates.status = status;
    }
    if (due_date !== undefined) updates.due_date = due_date;

    let newSummary = existing.summary;
    let newAction = existing.suggested_next_action;
    if (updates.description !== undefined || updates.title !== undefined) {
      const finalTitle = updates.title !== undefined ? updates.title : existing.title;
      const finalDesc = updates.description !== undefined ? updates.description : existing.description;
      const finalPriority = updates.priority !== undefined ? updates.priority : existing.priority;
      const finalCategory = updates.category !== undefined ? updates.category : existing.category;
      const generated = generateSummaryAndAction(finalTitle, finalDesc, finalPriority, finalCategory);
      newSummary = generated.summary;
      newAction = generated.suggestedNextAction;
    }

    const finalPriority = updates.priority !== undefined ? updates.priority : existing.priority;
    const finalDueDate = updates.due_date !== undefined ? updates.due_date : existing.due_date;
    const finalStatus = updates.status !== undefined ? updates.status : existing.status;
    const newEscalationFlag = computeEscalationFlag(finalPriority, finalDueDate, finalStatus);

    const setClauses = [];
    const values = [];
    for (const [key, value] of Object.entries(updates)) {
      setClauses.push(`${key} = ?`);
      values.push(value);
    }
    setClauses.push("summary = ?");
    values.push(newSummary);
    setClauses.push("suggested_next_action = ?");
    values.push(newAction);
    setClauses.push("escalation_flag = ?");
    values.push(newEscalationFlag);
    setClauses.push("updated_at = CURRENT_TIMESTAMP");

    values.push(req.params.id);
    await db.run(`UPDATE issues SET ${setClauses.join(", ")} WHERE id = ?`, values);

    const updated = await db.get("SELECT * FROM issues WHERE id = ?", req.params.id);
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;
