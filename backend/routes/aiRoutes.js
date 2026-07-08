const express = require('express');
const { chatWithAi, queryAi, getAutomatedSummary, getBlockerSummary } = require('../controllers/aiController');
const { authMiddleware, checkRole } = require('../middlewares/authMiddleware');

const router = express.Router();

// All AI routes require a valid Manager session
router.use(authMiddleware);
router.use(checkRole(['Manager']));

// POST /api/ai/chat  — primary endpoint (used by frontend AiAssistantDrawer)
router.post('/chat', chatWithAi);

// POST /api/ai/query  — backward-compatible alias
router.post('/query', queryAi);

// GET /api/ai/summary  — automated full executive weekly summary
router.get('/summary', getAutomatedSummary);

// GET /api/ai/blockers  — dedicated blocker intelligence report
router.get('/blockers', getBlockerSummary);

module.exports = router;
