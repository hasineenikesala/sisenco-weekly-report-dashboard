const prisma = require('../config/db');
const { generateResponse, generateBlockerSummary } = require('../services/aiService');

// ─── Helper: fetch and shape a compact report context (max 8 records) ─────────
const TASK_MAX_LEN = 80;
const NOTE_MAX_LEN = 120;

const trim = (str, max) =>
  str && str.length > max ? str.slice(0, max) + '…' : str;

const fetchReportContext = async (weekStartDate) => {
  const where = {};

  if (weekStartDate) {
    where.week_start_date = new Date(weekStartDate);
  } else {
    const rangeLimit = new Date();
    rangeLimit.setDate(rangeLimit.getDate() - 14);
    where.week_start_date = { gte: rangeLimit };
  }

  const reports = await prisma.weeklyReport.findMany({
    where,
    take: 8,
    include: {
      user: { select: { name: true } },
      project: { select: { name: true } },
      tasks: { select: { task_description: true, task_type: true } },
    },
    orderBy: { week_start_date: 'desc' },
  });

  return reports.map((r) => {
    const entry = {
      by: r.user.name,
      project: r.project.name,
      week: r.week_start_date.toISOString().split('T')[0],
      status: r.status,
      hrs: r.hours_worked ?? null,
      done: r.tasks
        .filter((t) => t.task_type === 'Completed')
        .map((t) => trim(t.task_description, TASK_MAX_LEN)),
      planned: r.tasks
        .filter((t) => t.task_type === 'Planned')
        .map((t) => trim(t.task_description, TASK_MAX_LEN)),
      blockers: r.tasks
        .filter((t) => t.task_type === 'Blocker')
        .map((t) => trim(t.task_description, TASK_MAX_LEN)),
    };
    if (r.notes) entry.notes = trim(r.notes, NOTE_MAX_LEN);
    return entry;
  });
};

// ─── POST /api/ai/chat ────────────────────────────────────────────────────────
const chatWithAi = async (req, res, next) => {
  try {
    res.setHeader('Content-Type', 'application/json');

    // Accept prompt, message, or userMessage from any frontend integration
    const incomingMessage =
      req.body.prompt || req.body.message || req.body.userMessage;
    const { week_start_date } = req.body;

    if (!incomingMessage || incomingMessage.trim() === '') {
      return res.status(400).json({ error: 'Prompt is required.' });
    }

    const contextData = await fetchReportContext(week_start_date);
    const responseText = await generateResponse(contextData, incomingMessage);

    return res.status(200).json({ response: responseText });
  } catch (error) {
    console.error('[aiController.chatWithAi]', error);
    return res.status(500).json({
      error: error.message || 'Internal server error from AI service.',
    });
  }
};

// ─── POST /api/ai/query  (legacy alias) ───────────────────────────────────────
const queryAi = async (req, res, next) => {
  try {
    res.setHeader('Content-Type', 'application/json');

    const { prompt, week_start_date } = req.body;

    if (!prompt || prompt.trim() === '') {
      return res.status(400).json({ error: 'Prompt is required.' });
    }

    const contextData = await fetchReportContext(week_start_date);
    const responseText = await generateResponse(contextData, prompt);

    return res.status(200).json({ response: responseText });
  } catch (error) {
    console.error('[aiController.queryAi]', error);
    return res.status(500).json({
      error: error.message || 'Internal server error from AI service.',
    });
  }
};

// ─── GET /api/ai/summary ──────────────────────────────────────────────────────
const getAutomatedSummary = async (req, res, next) => {
  try {
    res.setHeader('Content-Type', 'application/json');

    const { week_start_date } = req.query;

    let targetDate = week_start_date;
    if (!targetDate) {
      const now = new Date();
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      const monday = new Date(now);
      monday.setDate(diff);
      monday.setHours(0, 0, 0, 0);
      targetDate = monday.toISOString().split('T')[0];
    }

    const contextData = await fetchReportContext(targetDate);

    const prompt = `Generate a comprehensive executive summary of the team's weekly performance.

Structure your report as follows:

## 📊 WorkPulse Weekly Executive Summary

### 🏆 High-Level Highlights
Key milestones, achievements, and project wins this week.

### ✅ Completed Work
A consolidated list of all completed tasks grouped by project.

### 📅 Planned for Next Week
What the team intends to accomplish next week, grouped by project.

### ⚠️ Blockers & Risk Alerts
All reported blockers with the team member name, project, and description. Rate each blocker's severity.

### ⏱️ Workload Distribution
Total hours logged per team member. Flag anyone who logged 0 hours or did not submit.

### 📈 Overall Team Health Score
Rate the team's overall execution health this week on a scale of 1–10 and provide a short justification.`;

    let responseText;
    try {
      responseText = await generateResponse(contextData, prompt);
    } catch (aiError) {
      console.error('[aiController.getAutomatedSummary] AI generation failed:', aiError.message);
      // Return a structured fallback so the frontend never receives a 500 crash
      responseText = `## 📊 WorkPulse Weekly Executive Summary

> ⚠️ **AI Unavailable** — The AI service returned an error: *${aiError.message}*

### Data Available
${contextData.length > 0
  ? `${contextData.length} report(s) found for the selected week.`
  : 'No reports found for the selected week.'}

Please retry in a moment or check your OpenRouter API key in \`/backend/.env\`.`;
    }

    return res.status(200).json({ response: responseText });
  } catch (error) {
    console.error('[aiController.getAutomatedSummary]', error);
    return res.status(500).json({
      error: error.message || 'Internal server error from AI service.',
    });
  }
};

// ─── GET /api/ai/blockers ─────────────────────────────────────────────────────
const getBlockerSummary = async (req, res, next) => {
  try {
    res.setHeader('Content-Type', 'application/json');

    const { week_start_date } = req.query;
    const contextData = await fetchReportContext(week_start_date);
    const responseText = await generateBlockerSummary(contextData);

    return res.status(200).json({ response: responseText });
  } catch (error) {
    console.error('[aiController.getBlockerSummary]', error);
    return res.status(500).json({
      error: error.message || 'Internal server error from AI service.',
    });
  }
};

module.exports = {
  chatWithAi,
  queryAi,
  getAutomatedSummary,
  getBlockerSummary,
};
