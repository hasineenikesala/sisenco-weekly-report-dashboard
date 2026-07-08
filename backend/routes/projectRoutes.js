const express = require('express');
const { getProjects, createProject, updateProject, deleteProject } = require('../controllers/projectController');
const { authMiddleware, checkRole } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

// GET is accessible by anyone logged in
router.get('/', getProjects);

// Modify endpoints restricted to Manager
router.post('/', checkRole(['Manager']), createProject);
router.put('/:id', checkRole(['Manager']), updateProject);
router.delete('/:id', checkRole(['Manager']), deleteProject);

module.exports = router;
