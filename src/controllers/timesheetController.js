const { Timesheet, Project, Client } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');

const timesheetController = {
  async getAllTimesheets(req, res) {
    try {
      const { 
        page = 1, 
        limit = 50, 
        project_id, 
        start_date, 
        end_date, 
        billable, 
        invoiced 
      } = req.query;

      const offset = (page - 1) * limit;
      const where = {};

      if (project_id) where.project_id = project_id;
      if (billable !== undefined) where.billable = billable === 'true';
      if (invoiced !== undefined) where.invoiced = invoiced === 'true';
      
      if (start_date && end_date) {
        where.date = {
          [Op.between]: [start_date, end_date]
        };
      } else if (start_date) {
        where.date = { [Op.gte]: start_date };
      } else if (end_date) {
        where.date = { [Op.lte]: end_date };
      }

      const timesheets = await Timesheet.findAndCountAll({
        where,
        include: [
          {
            model: Project,
            as: 'project',
            include: [
              {
                model: Client,
                as: 'client',
                attributes: ['id', 'name', 'company_name']
              }
            ]
          }
        ],
        order: [['date', 'DESC'], ['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        timesheets: timesheets.rows,
        total: timesheets.count,
        page: parseInt(page),
        totalPages: Math.ceil(timesheets.count / limit)
      });
    } catch (error) {
      console.error('Error fetching timesheets:', error);
      res.status(500).json({ error: 'Failed to fetch timesheets' });
    }
  },

  async getTimesheetById(req, res) {
    try {
      const { id } = req.params;
      
      const timesheet = await Timesheet.findByPk(id, {
        include: [
          {
            model: Project,
            as: 'project',
            include: [
              {
                model: Client,
                as: 'client'
              }
            ]
          }
        ]
      });

      if (!timesheet) {
        return res.status(404).json({ error: 'Timesheet not found' });
      }

      res.json(timesheet);
    } catch (error) {
      console.error('Error fetching timesheet:', error);
      res.status(500).json({ error: 'Failed to fetch timesheet' });
    }
  },

  async createTimesheet(req, res) {
    try {
      const {
        project_id,
        date,
        start_time,
        end_time,
        hours,
        task_description,
        work_type,
        location_type,
        hourly_rate,
        billable = true,
        notes
      } = req.body;

      if (!project_id || !date || !hours || !task_description || !hourly_rate) {
        return res.status(400).json({ 
          error: 'Missing required fields: project_id, date, hours, task_description, hourly_rate' 
        });
      }

      const project = await Project.findByPk(project_id);
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      const existingTimesheet = await Timesheet.findOne({
        where: {
          project_id,
          date,
          start_time: start_time || null,
          end_time: end_time || null
        }
      });

      if (existingTimesheet) {
        return res.status(400).json({ 
          error: 'Timesheet entry already exists for this project and time period' 
        });
      }

      const timesheet = await Timesheet.create({
        project_id,
        date,
        start_time,
        end_time,
        hours: parseFloat(hours),
        task_description,
        work_type: work_type || 'consulting',
        location_type: location_type || 'remote',
        hourly_rate: parseFloat(hourly_rate),
        billable,
        notes
      });

      const timesheetWithProject = await Timesheet.findByPk(timesheet.id, {
        include: [
          {
            model: Project,
            as: 'project',
            include: [
              {
                model: Client,
                as: 'client'
              }
            ]
          }
        ]
      });

      res.status(201).json(timesheetWithProject);
    } catch (error) {
      console.error('Error creating timesheet:', error);
      res.status(500).json({ error: 'Failed to create timesheet' });
    }
  },

  async updateTimesheet(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      if (updates.invoiced === true) {
        return res.status(400).json({ 
          error: 'Cannot update timesheet that has been invoiced' 
        });
      }

      const timesheet = await Timesheet.findByPk(id);
      if (!timesheet) {
        return res.status(404).json({ error: 'Timesheet not found' });
      }

      if (timesheet.invoiced) {
        return res.status(400).json({ 
          error: 'Cannot update timesheet that has been invoiced' 
        });
      }

      await timesheet.update(updates);

      const updatedTimesheet = await Timesheet.findByPk(id, {
        include: [
          {
            model: Project,
            as: 'project',
            include: [
              {
                model: Client,
                as: 'client'
              }
            ]
          }
        ]
      });

      res.json(updatedTimesheet);
    } catch (error) {
      console.error('Error updating timesheet:', error);
      res.status(500).json({ error: 'Failed to update timesheet' });
    }
  },

  async deleteTimesheet(req, res) {
    try {
      const { id } = req.params;
      
      const timesheet = await Timesheet.findByPk(id);
      if (!timesheet) {
        return res.status(404).json({ error: 'Timesheet not found' });
      }

      if (timesheet.invoiced) {
        return res.status(400).json({ 
          error: 'Cannot delete timesheet that has been invoiced' 
        });
      }

      await timesheet.destroy();
      res.json({ message: 'Timesheet deleted successfully' });
    } catch (error) {
      console.error('Error deleting timesheet:', error);
      res.status(500).json({ error: 'Failed to delete timesheet' });
    }
  },

  async getTimesheetSummary(req, res) {
    try {
      const { 
        start_date = moment().startOf('month').format('YYYY-MM-DD'),
        end_date = moment().endOf('month').format('YYYY-MM-DD'),
        project_id
      } = req.query;

      const where = {
        date: {
          [Op.between]: [start_date, end_date]
        }
      };

      if (project_id) where.project_id = project_id;

      const timesheets = await Timesheet.findAll({
        where,
        include: [
          {
            model: Project,
            as: 'project',
            include: [
              {
                model: Client,
                as: 'client',
                attributes: ['id', 'name', 'company_name']
              }
            ]
          }
        ]
      });

      const summary = {
        total_hours: 0,
        billable_hours: 0,
        total_amount: 0,
        billable_amount: 0,
        invoiced_hours: 0,
        invoiced_amount: 0,
        by_project: {},
        by_work_type: {},
        by_location: {}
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

        const projectKey = timesheet.project.name;
        if (!summary.by_project[projectKey]) {
          summary.by_project[projectKey] = {
            hours: 0,
            amount: 0,
            client: timesheet.project.client.name
          };
        }
        summary.by_project[projectKey].hours += hours;
        summary.by_project[projectKey].amount += amount;

        if (!summary.by_work_type[timesheet.work_type]) {
          summary.by_work_type[timesheet.work_type] = { hours: 0, amount: 0 };
        }
        summary.by_work_type[timesheet.work_type].hours += hours;
        summary.by_work_type[timesheet.work_type].amount += amount;

        if (!summary.by_location[timesheet.location_type]) {
          summary.by_location[timesheet.location_type] = { hours: 0, amount: 0 };
        }
        summary.by_location[timesheet.location_type].hours += hours;
        summary.by_location[timesheet.location_type].amount += amount;
      });

      res.json(summary);
    } catch (error) {
      console.error('Error generating timesheet summary:', error);
      res.status(500).json({ error: 'Failed to generate timesheet summary' });
    }
  },

  async approveTimesheet(req, res) {
    try {
      const { id } = req.params;
      const { approved_by } = req.body;

      const timesheet = await Timesheet.findByPk(id);
      if (!timesheet) {
        return res.status(404).json({ error: 'Timesheet not found' });
      }

      if (timesheet.invoiced) {
        return res.status(400).json({ 
          error: 'Cannot approve timesheet that has been invoiced' 
        });
      }

      await timesheet.update({
        approved: true,
        approved_by: approved_by || 'System',
        approved_at: new Date()
      });

      res.json({ message: 'Timesheet approved successfully' });
    } catch (error) {
      console.error('Error approving timesheet:', error);
      res.status(500).json({ error: 'Failed to approve timesheet' });
    }
  },

  async startTimer(req, res) {
    try {
      const { project_id, task_description, work_type, location_type } = req.body;

      if (!project_id || !task_description) {
        return res.status(400).json({ 
          error: 'Missing required fields: project_id, task_description' 
        });
      }

      const project = await Project.findByPk(project_id);
      if (!project) {
        return res.status(404).json({ error: 'Project not found' });
      }

      const activeTimer = await Timesheet.findOne({
        where: {
          project_id,
          date: moment().format('YYYY-MM-DD'),
          end_time: null,
          hours: 0
        }
      });

      if (activeTimer) {
        return res.status(400).json({ 
          error: 'Timer already running for this project today' 
        });
      }

      const timesheet = await Timesheet.create({
        project_id,
        date: moment().format('YYYY-MM-DD'),
        start_time: moment().format('HH:mm:ss'),
        task_description,
        work_type: work_type || 'consulting',
        location_type: location_type || 'remote',
        hourly_rate: project.hourly_rate,
        hours: 0,
        amount: 0
      });

      res.status(201).json({ 
        message: 'Timer started successfully',
        timesheet_id: timesheet.id
      });
    } catch (error) {
      console.error('Error starting timer:', error);
      res.status(500).json({ error: 'Failed to start timer' });
    }
  },

  async stopTimer(req, res) {
    try {
      const { id } = req.params;

      const timesheet = await Timesheet.findByPk(id);
      if (!timesheet) {
        return res.status(404).json({ error: 'Timesheet not found' });
      }

      if (timesheet.end_time) {
        return res.status(400).json({ error: 'Timer already stopped' });
      }

      const endTime = moment();
      const startTime = moment(`${timesheet.date} ${timesheet.start_time}`);
      const hours = endTime.diff(startTime, 'hours', true);

      await timesheet.update({
        end_time: endTime.format('HH:mm:ss'),
        hours: Math.round(hours * 4) / 4 // Round to nearest 15 minutes
      });

      res.json({ 
        message: 'Timer stopped successfully',
        hours: timesheet.hours
      });
    } catch (error) {
      console.error('Error stopping timer:', error);
      res.status(500).json({ error: 'Failed to stop timer' });
    }
  }
};

module.exports = timesheetController;