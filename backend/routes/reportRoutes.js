const express = require('express');
const {
  createReport,
  updateReport,
  getReports,
  getReportById,
  deleteReport,
  getAnalytics,
} = require('../controllers/reportController');
const { authMiddleware, checkRole } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

// Analytics must be defined before specific report ID routes
router.get('/analytics', checkRole(['Manager']), getAnalytics);

router.get('/', getReports);
router.get('/:id', getReportById);
router.post('/', createReport);
router.put('/:id', updateReport);
router.delete('/:id', deleteReport);

module.exports = router;
