const { Project, Client, Timesheet, Invoice, Expense } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');

const projectController = {
  async getAllProjects(req, res) {
    try {
      const { 
        page = 1, 
        limit = 50, 
        search, 
        client_id, 
        status, 
        project_type,
        is_active 
      } = req.query;

      const offset = (page - 1) * limit;
      const where = {};

      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ];
      }

      if (client_id) where.client_id = client_id;
      if (status) where.status = status;
      if (project_type) where.project_type = project_type;
      if (is_active !== undefined) where.is_active = is_active === 'true';

      const projects = await Project.findAndCountAll({
        where,
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'company_name']
          }
        ],
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      const projectsWithStats = await Promise.all(
        projects.rows.map(async (project) => {
          const timesheetStats = await Timesheet.aggregate('hours', 'sum', {
            where: { project_id: project.id }
          });
          
          const totalHours = timesheetStats || 0;
          const budgetProgress = project.budget_hours 
            ? (totalHours / parseFloat(project.budget_hours)) * 100 
            : 0;

          return {
            ...project.toJSON(),
            total_hours: totalHours,
            budget_progress: Math.round(budgetProgress * 100) / 100
          };
        })
      );

      res.json({
        projects: projectsWithStats,
        total: projects.count,
        page: parseInt(page),
        totalPages: Math.ceil(projects.count / limit)
      });
    } catch (error) {
      console.error('Error fetching projects:', error);
      res.status(500).json({ error: 'Failed to fetch projects' });
    }
  },

  async getProjectById(req, res) {
    try {
      const { id } = req.params;
      
      const project = await Project.findByPk(id, {
        include: [
          {
            model: Client,
            as: 'client'
          },
          {
            model: Timesheet,
            as: 'timesheets',
            order: [['date', 'DESC']],
            limit: 20
          },
          {
            model: Expense,
            as: 'expenses',
            order: [['date', 'DESC']],
            limit: 10
          },
          {
            model: Invoice,
            as: 'invoices',
            attributes: ['id', 'invoice_number', 'status', 'total_amount', 'due_date'],
            order: [['created_at', 'DESC']],
            limit: 10
          }
        ]
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      const totalHours = await Timesheet.sum('hours', {
        where: { project_id: id }
      }) || 0;

      const totalAmount = await Timesheet.sum('amount', {
        where: { project_id: id, billable: true }
      }) || 0;

      const invoicedAmount = await Timesheet.sum('amount', {
        where: { project_id: id, invoiced: true }
      }) || 0;

      const totalExpenses = await Expense.sum('total_amount', {
        where: { project_id: id }
      }) || 0;

      const projectWithStats = {
        ...project.toJSON(),
        stats: {
          total_hours: totalHours,
          total_amount: totalAmount,
          invoiced_amount: invoicedAmount,
          uninvoiced_amount: totalAmount - invoicedAmount,
          total_expenses: totalExpenses,
          budget_progress: project.budget_hours 
            ? (totalHours / parseFloat(project.budget_hours)) * 100 
            : 0,
          amount_progress: project.budget_amount 
            ? (totalAmount / parseFloat(project.budget_amount)) * 100 
            : 0
        }
      };

      res.json(projectWithStats);
    } catch (error) {
      console.error('Error fetching project:', error);
      res.status(500).json({ error: 'Failed to fetch project' });
    }
  },

  async createProject(req, res) {
    try {
      const {
        client_id,
        name,
        description,
        project_type = 'hourly',
        status = 'planning',
        start_date,
        end_date,
        budget_hours,
        budget_amount,
        hourly_rate,
        travel_rate,
        remote_rate,
        onsite_rate,
        billing_cycle = 'monthly',
        currency = 'EUR',
        vat_rate = 21.00,
        requires_approval = false,
        notes
      } = req.body;

      if (!client_id || !name) {
        return res.status(400).json({ 
          error: 'Missing required fields: client_id, name' 
        });
      }

      const client = await Client.findByPk(client_id);
      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      const existingProject = await Project.findOne({
        where: {
          client_id,
          name: { [Op.iLike]: name }
        }
      });

      if (existingProject) {
        return res.status(400).json({ 
          error: 'Project with this name already exists for this client' 
        });
      }

      const defaultHourlyRate = hourly_rate || client.default_hourly_rate || 85.00;

      const project = await Project.create({
        client_id,
        name,
        description,
        project_type,
        status,
        start_date,
        end_date,
        budget_hours: budget_hours ? parseFloat(budget_hours) : null,
        budget_amount: budget_amount ? parseFloat(budget_amount) : null,
        hourly_rate: parseFloat(defaultHourlyRate),
        travel_rate: travel_rate ? parseFloat(travel_rate) : 45.00,
        remote_rate: remote_rate ? parseFloat(remote_rate) : parseFloat(defaultHourlyRate),
        onsite_rate: onsite_rate ? parseFloat(onsite_rate) : parseFloat(defaultHourlyRate),
        billing_cycle,
        currency,
        vat_rate: parseFloat(vat_rate),
        requires_approval,
        notes
      });

      const projectWithClient = await Project.findByPk(project.id, {
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'company_name']
          }
        ]
      });

      res.status(201).json(projectWithClient);
    } catch (error) {
      console.error('Error creating project:', error);
      res.status(500).json({ error: 'Failed to create project' });
    }
  },

  async updateProject(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const project = await Project.findByPk(id);
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      if (updates.name && updates.client_id) {
        const existingProject = await Project.findOne({
          where: {
            id: { [Op.ne]: id },
            client_id: updates.client_id,
            name: { [Op.iLike]: updates.name }
          }
        });

        if (existingProject) {
          return res.status(400).json({ 
            error: 'Project with this name already exists for this client' 
          });
        }
      }

      await project.update(updates);

      const updatedProject = await Project.findByPk(id, {
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['id', 'name', 'company_name']
          }
        ]
      });

      res.json(updatedProject);
    } catch (error) {
      console.error('Error updating project:', error);
      res.status(500).json({ error: 'Failed to update project' });
    }
  },

  async deleteProject(req, res) {
    try {
      const { id } = req.params;
      
      const project = await Project.findByPk(id);
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      const hasTimesheets = await Timesheet.count({ where: { project_id: id } });
      if (hasTimesheets > 0) {
        return res.status(400).json({ 
          error: 'Cannot delete project with existing timesheets. Set as inactive instead.' 
        });
      }

      const hasInvoices = await Invoice.count({ where: { project_id: id } });
      if (hasInvoices > 0) {
        return res.status(400).json({ 
          error: 'Cannot delete project with existing invoices. Set as inactive instead.' 
        });
      }

      await project.destroy();
      res.json({ message: 'Project deleted successfully' });
    } catch (error) {
      console.error('Error deleting project:', error);
      res.status(500).json({ error: 'Failed to delete project' });
    }
  },

  async getProjectTimesheets(req, res) {
    try {
      const { id } = req.params;
      const { 
        start_date = moment().startOf('month').format('YYYY-MM-DD'),
        end_date = moment().endOf('month').format('YYYY-MM-DD'),
        billable,
        invoiced
      } = req.query;

      const project = await Project.findByPk(id);
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      const where = {
        project_id: id,
        date: {
          [Op.between]: [start_date, end_date]
        }
      };

      if (billable !== undefined) where.billable = billable === 'true';
      if (invoiced !== undefined) where.invoiced = invoiced === 'true';

      const timesheets = await Timesheet.findAll({
        where,
        order: [['date', 'DESC'], ['start_time', 'ASC']]
      });

      const summary = {
        total_hours: 0,
        total_amount: 0,
        billable_hours: 0,
        billable_amount: 0,
        invoiced_hours: 0,
        invoiced_amount: 0
      };

      timesheets.forEach(timesheet => {
        const hours = parseFloat(timesheet.hours);
        const amount = parseFloat(timesheet.amount);

        summary.total_hours += hours;
        summary.total_amount += amount;

        if (timesheet.billable) {
          summary.billable_hours += hours;
          summary.billable_amount += amount;
        }

        if (timesheet.invoiced) {
          summary.invoiced_hours += hours;
          summary.invoiced_amount += amount;
        }
      });

      res.json({
        timesheets,
        summary,
        period: { start_date, end_date }
      });
    } catch (error) {
      console.error('Error fetching project timesheets:', error);
      res.status(500).json({ error: 'Failed to fetch project timesheets' });
    }
  },

  async getProjectProfitability(req, res) {
    try {
      const { id } = req.params;

      const project = await Project.findByPk(id, {
        include: [
          {
            model: Client,
            as: 'client',
            attributes: ['name', 'company_name']
          }
        ]
      });

      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      const revenue = await Timesheet.sum('amount', {
        where: { project_id: id, billable: true }
      }) || 0;

      const expenses = await Expense.sum('total_amount', {
        where: { project_id: id }
      }) || 0;

      const totalHours = await Timesheet.sum('hours', {
        where: { project_id: id }
      }) || 0;

      const profit = revenue - expenses;
      const profitMargin = revenue > 0 ? (profit / revenue) * 100 : 0;
      const hourlyRevenue = totalHours > 0 ? revenue / totalHours : 0;

      const profitability = {
        project: {
          id: project.id,
          name: project.name,
          client: project.client.name,
          budget_hours: project.budget_hours,
          budget_amount: project.budget_amount
        },
        financial: {
          revenue,
          expenses,
          profit,
          profit_margin: Math.round(profitMargin * 100) / 100,
          hourly_revenue: Math.round(hourlyRevenue * 100) / 100
        },
        hours: {
          total_hours: totalHours,
          budget_utilization: project.budget_hours 
            ? Math.round((totalHours / parseFloat(project.budget_hours)) * 10000) / 100
            : null
        },
        budget: {
          revenue_vs_budget: project.budget_amount 
            ? Math.round((revenue / parseFloat(project.budget_amount)) * 10000) / 100
            : null,
          budget_remaining: project.budget_amount 
            ? parseFloat(project.budget_amount) - revenue
            : null
        }
      };

      res.json(profitability);
    } catch (error) {
      console.error('Error calculating project profitability:', error);
      res.status(500).json({ error: 'Failed to calculate project profitability' });
    }
  }
};

module.exports = projectController;