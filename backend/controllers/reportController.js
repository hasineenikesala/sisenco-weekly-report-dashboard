const prisma = require('../config/db');
const { reportSchema } = require('../validators/schemas');

const createReport = async (req, res, next) => {
  try {
    const validatedData = reportSchema.parse(req.body);

    const weekStart = new Date(validatedData.week_start_date);
    const weekEnd = new Date(validatedData.week_end_date);

    // Prevent duplicate report for the same user, project, and week
    const existing = await prisma.weeklyReport.findFirst({
      where: {
        user_id: req.user.id,
        project_id: validatedData.project_id,
        week_start_date: {
          equals: weekStart,
        },
      },
    });

    if (existing) {
      return res.status(400).json({
        error: 'You have already submitted a report for this project in the selected week. Please edit the existing report.',
      });
    }

    // Determine status (Submitted vs Late)
    let status = validatedData.status;
    if (new Date() > weekEnd) {
      status = 'Late';
    }

    const report = await prisma.weeklyReport.create({
      data: {
        user_id: req.user.id,
        project_id: validatedData.project_id,
        week_start_date: weekStart,
        week_end_date: weekEnd,
        hours_worked: validatedData.hours_worked,
        notes: validatedData.notes,
        status: status,
        tasks: {
          create: validatedData.tasks.map((t) => ({
            task_description: t.task_description,
            task_type: t.task_type,
          })),
        },
      },
      include: {
        tasks: true,
        project: true,
      },
    });

    res.status(201).json({
      message: 'Weekly report submitted successfully',
      report,
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    next(error);
  }
};

const updateReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const validatedData = reportSchema.parse(req.body);

    const reportId = parseInt(id);
    const report = await prisma.weeklyReport.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Enforce that team members can only edit their own reports
    if (req.user.role !== 'Manager' && report.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: You can only edit your own reports' });
    }

    const weekStart = new Date(validatedData.week_start_date);
    const weekEnd = new Date(validatedData.week_end_date);

    // Determine status: update if late or keep original
    let status = report.status;
    if (new Date() > weekEnd) {
      status = 'Late';
    } else if (status === 'Late') {
      status = 'Submitted';
    }

    // Run delete and update in a transaction
    const updated = await prisma.$transaction(async (tx) => {
      await tx.reportTask.deleteMany({
        where: { report_id: reportId },
      });

      return tx.weeklyReport.update({
        where: { id: reportId },
        data: {
          project_id: validatedData.project_id,
          week_start_date: weekStart,
          week_end_date: weekEnd,
          hours_worked: validatedData.hours_worked,
          notes: validatedData.notes,
          status: status,
          tasks: {
            create: validatedData.tasks.map((t) => ({
              task_description: t.task_description,
              task_type: t.task_type,
            })),
          },
        },
        include: {
          tasks: true,
          project: true,
        },
      });
    });

    res.json({
      message: 'Weekly report updated successfully',
      report: updated,
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({ error: error.errors[0].message });
    }
    next(error);
  }
};

const getReports = async (req, res, next) => {
  try {
    const { user_id, project_id, week_start_date, start_date, end_date } = req.query;

    const where = {};

    // For non-managers, restrict to their own reports
    if (req.user.role !== 'Manager') {
      where.user_id = req.user.id;
    } else if (user_id) {
      where.user_id = parseInt(user_id);
    }

    if (project_id) {
      where.project_id = parseInt(project_id);
    }

    if (week_start_date) {
      where.week_start_date = new Date(week_start_date);
    }

    if (start_date || end_date) {
      where.week_start_date = {};
      if (start_date) {
        where.week_start_date.gte = new Date(start_date);
      }
      if (end_date) {
        where.week_start_date.lte = new Date(end_date);
      }
    }

    const reports = await prisma.weeklyReport.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        project: true,
        tasks: true,
      },
      orderBy: {
        week_start_date: 'desc',
      },
    });

    res.json(reports);
  } catch (error) {
    next(error);
  }
};

const getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const report = await prisma.weeklyReport.findUnique({
      where: { id: parseInt(id) },
      include: {
        user: { select: { id: true, name: true, email: true } },
        project: true,
        tasks: true,
      },
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    if (req.user.role !== 'Manager' && report.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: You do not have access to this report' });
    }

    res.json(report);
  } catch (error) {
    next(error);
  }
};

const deleteReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const reportId = parseInt(id);

    const report = await prisma.weeklyReport.findUnique({
      where: { id: reportId },
    });

    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    if (req.user.role !== 'Manager' && report.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden: You can only delete your own reports' });
    }

    await prisma.weeklyReport.delete({
      where: { id: reportId },
    });

    res.json({ message: 'Weekly report deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const getAnalytics = async (req, res, next) => {
  try {
    // Only Managers can view dashboard analytics
    if (req.user.role !== 'Manager') {
      return res.status(403).json({ error: 'Forbidden: Managers only' });
    }

    // Determine target week dates
    let targetWeekStart = req.query.week_start_date
      ? new Date(req.query.week_start_date)
      : null;

    if (!targetWeekStart) {
      // Find the start date of the current week (most recent Monday)
      const now = new Date();
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
      targetWeekStart = new Date(now.setDate(diff));
      targetWeekStart.setHours(0, 0, 0, 0);
    }

    const targetWeekEnd = new Date(targetWeekStart);
    targetWeekEnd.setDate(targetWeekStart.getDate() + 6);
    targetWeekEnd.setHours(23, 59, 59, 999);

    // 1. Fetch all active Team Members
    const teamMembersRole = await prisma.role.findUnique({
      where: { name: 'Team Member' },
    });

    const teamMembers = await prisma.user.findMany({
      where: { role_id: teamMembersRole.id },
      select: { id: true, name: true, email: true },
    });

    // 2. Fetch reports for the selected week
    const weeklyReports = await prisma.weeklyReport.findMany({
      where: {
        week_start_date: {
          equals: targetWeekStart,
        },
      },
      include: {
        user: { select: { id: true, name: true } },
        project: true,
        tasks: true,
      },
    });

    // Calculate metrics
    const totalReports = weeklyReports.length;

    // Compliance Rate: unique users who submitted divided by total team members
    const submittedUserIds = new Set(weeklyReports.map((r) => r.user_id));
    const complianceRate = teamMembers.length > 0
      ? Math.round((submittedUserIds.size / teamMembers.length) * 100)
      : 0;

    // Total Open Blockers this week
    let totalBlockers = 0;
    weeklyReports.forEach((r) => {
      totalBlockers += r.tasks.filter((t) => t.task_type === 'Blocker').length;
    });

    // 3. Report submission status breakdown per team member
    const submissionsBreakdown = teamMembers.map((member) => {
      const reports = weeklyReports.filter((r) => r.user_id === member.id);
      let status = 'Pending';
      if (reports.length > 0) {
        const hasLate = reports.some((r) => r.status === 'Late');
        status = hasLate ? 'Late' : 'Submitted';
      } else {
        // If week has ended and no reports, it's Late
        if (new Date() > targetWeekEnd) {
          status = 'Late';
        }
      }
      return {
        userId: member.id,
        name: member.name,
        email: member.email,
        status,
        reportsSubmitted: reports.length,
      };
    });

    // 4. Completed tasks trend over time (last 6 weeks)
    const completedTasksTrend = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(targetWeekStart);
      d.setDate(targetWeekStart.getDate() - i * 7);
      const start = new Date(d);
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);

      const reportsForPeriod = await prisma.weeklyReport.findMany({
        where: {
          week_start_date: {
            equals: start,
          },
        },
        include: { tasks: true },
      });

      let completedCount = 0;
      reportsForPeriod.forEach((r) => {
        completedCount += r.tasks.filter((t) => t.task_type === 'Completed').length;
      });

      const formattedLabel = `${start.getMonth() + 1}/${start.getDate()}`;
      completedTasksTrend.push({
        weekLabel: formattedLabel,
        weekStart: start.toISOString().split('T')[0],
        completedTasks: completedCount,
      });
    }

    // 5. Workload/task distribution based on projects
    const projectDistMap = {};
    weeklyReports.forEach((r) => {
      const pName = r.project.name;
      const hours = r.hours_worked || 0;
      const taskCount = r.tasks.length;

      if (!projectDistMap[pName]) {
        projectDistMap[pName] = { name: pName, hours: 0, tasks: 0 };
      }
      projectDistMap[pName].hours += hours;
      projectDistMap[pName].tasks += taskCount;
    });
    const projectDistribution = Object.values(projectDistMap);

    // 6. Recent Activity Feed (latest 10 report submissions overall)
    const recentSubmissions = await prisma.weeklyReport.findMany({
      take: 10,
      orderBy: { created_at: 'desc' },
      include: {
        user: { select: { id: true, name: true } },
        project: true,
      },
    });

    const recentActivity = recentSubmissions.map((r) => ({
      id: r.id,
      userName: r.user.name,
      projectName: r.project.name,
      weekStart: r.week_start_date,
      createdAt: r.created_at,
      status: r.status,
    }));

    // 7. Blocker Alerts
    const blockerAlerts = [];
    weeklyReports.forEach((r) => {
      const blockers = r.tasks.filter((t) => t.task_type === 'Blocker');
      blockers.forEach((b) => {
        blockerAlerts.push({
          taskId: b.id,
          reportId: r.id,
          userName: r.user.name,
          projectName: r.project.name,
          blockerDescription: b.task_description,
          createdAt: r.created_at,
        });
      });
    });

    res.json({
      weekStart: targetWeekStart,
      weekEnd: targetWeekEnd,
      summary: {
        totalReports,
        complianceRate,
        totalBlockers,
      },
      submissionsBreakdown,
      completedTasksTrend,
      projectDistribution,
      recentActivity,
      blockerAlerts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReport,
  updateReport,
  getReports,
  getReportById,
  deleteReport,
  getAnalytics,
};
