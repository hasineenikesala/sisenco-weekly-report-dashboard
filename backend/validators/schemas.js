const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role_id: z.number().int('Role ID must be an integer'),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

const projectSchema = z.object({
  name: z.string().min(2, 'Project name must be at least 2 characters'),
  description: z.string().optional().nullable(),
});

const reportTaskSchema = z.object({
  task_description: z.string().min(1, 'Task description cannot be empty'),
  task_type: z.enum(['Completed', 'Planned', 'Blocker']),
});

const reportSchema = z.object({
  project_id: z.number().int('Project ID must be an integer'),
  week_start_date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid week start date',
  }),
  week_end_date: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: 'Invalid week end date',
  }),
  hours_worked: z.number().int().nonnegative().optional().nullable(),
  notes: z.string().optional().nullable(),
  status: z.enum(['Submitted', 'Pending', 'Late']).default('Submitted'),
  tasks: z.array(reportTaskSchema).min(1, 'At least one task must be specified'),
});

module.exports = {
  registerSchema,
  loginSchema,
  projectSchema,
  reportSchema,
};
