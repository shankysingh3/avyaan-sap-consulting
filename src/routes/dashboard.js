const express = require('express');
const { Invoice, Timesheet, Client, Project, Expense } = require('../models');
const { Op } = require('sequelize');
const moment = require('moment');

const router = express.Router();

router.get('/overview', async (req, res) => {
  try {
    const currentYear = moment().year();
    const currentMonth = moment().month() + 1;
    const lastMonth = moment().subtract(1, 'month');

    const [
      totalClients,
      activeProjects,
      thisMonthRevenue,
      lastMonthRevenue,
      unpaidInvoices,
      overdueInvoices,
      thisMonthHours,
      uninvoicedHours
    ] = await Promise.all([
      Client.count({ where: { is_active: true } }),
      
      Project.count({ where: { status: 'active' } }),
      
      Invoice.sum('total_amount', {
        where: {
          status: 'paid',
          invoice_date: {
            [Op.gte]: `${currentYear}-${currentMonth.toString().padStart(2, '0')}-01`
          }
        }
      }),
      
      Invoice.sum('total_amount', {
        where: {
          status: 'paid',
          invoice_date: {
            [Op.between]: [
              lastMonth.startOf('month').format('YYYY-MM-DD'),
              lastMonth.endOf('month').format('YYYY-MM-DD')
            ]
          }
        }
      }),
      
      Invoice.findAndCountAll({
        where: { status: { [Op.in]: ['sent', 'overdue'] } },
        attributes: ['total_amount']
      }),
      
      Invoice.count({ where: { status: 'overdue' } }),
      
      Timesheet.sum('hours', {
        where: {
          date: {
            [Op.gte]: `${currentYear}-${currentMonth.toString().padStart(2, '0')}-01`
          }
        }
      }),
      
      Timesheet.sum('hours', {
        where: {
          billable: true,
          invoiced: false
        }
      })
    ]);

    const unpaidAmount = unpaidInvoices.rows.reduce(
      (sum, invoice) => sum + parseFloat(invoice.total_amount), 
      0
    );

    const revenueGrowth = lastMonthRevenue > 0 
      ? ((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100 
      : 0;

    res.json({
      metrics: {
        total_clients: totalClients || 0,
        active_projects: activeProjects || 0,
        this_month_revenue: thisMonthRevenue || 0,
        last_month_revenue: lastMonthRevenue || 0,
        revenue_growth: Math.round(revenueGrowth * 100) / 100,
        unpaid_amount: unpaidAmount,
        unpaid_count: unpaidInvoices.count,
        overdue_count: overdueInvoices || 0,
        this_month_hours: thisMonthHours || 0,
        uninvoiced_hours: uninvoicedHours || 0
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard overview:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

router.get('/recent-activity', async (req, res) => {
  try {
    const recentInvoices = await Invoice.findAll({
      include: [
        {
          model: Client,
          as: 'client',
          attributes: ['name', 'company_name']
        }
      ],
      order: [['created_at', 'DESC']],
      limit: 5
    });

    const recentTimesheets = await Timesheet.findAll({
      include: [
        {
          model: Project,
          as: 'project',
          attributes: ['name'],
          include: [
            {
              model: Client,
              as: 'client',
              attributes: ['name']
            }
          ]
        }
      ],
      order: [['created_at', 'DESC']],
      limit: 5
    });

    res.json({
      recent_invoices: recentInvoices,
      recent_timesheets: recentTimesheets
    });
  } catch (error) {
    console.error('Error fetching recent activity:', error);
    res.status(500).json({ error: 'Failed to fetch recent activity' });
  }
});

router.get('/revenue-chart', async (req, res) => {
  try {
    const { period = 'year' } = req.query;
    let startDate, groupBy;

    if (period === 'year') {
      startDate = moment().subtract(12, 'months').startOf('month');
      groupBy = 'month';
    } else {
      startDate = moment().subtract(30, 'days');
      groupBy = 'day';
    }

    const invoices = await Invoice.findAll({
      where: {
        status: 'paid',
        invoice_date: { [Op.gte]: startDate.format('YYYY-MM-DD') }
      },
      attributes: ['invoice_date', 'total_amount'],
      order: [['invoice_date', 'ASC']]
    });

    const chartData = [];
    const current = moment(startDate);
    const end = moment();

    while (current.isSameOrBefore(end)) {
      const periodKey = groupBy === 'month' 
        ? current.format('YYYY-MM')
        : current.format('YYYY-MM-DD');

      const periodRevenue = invoices
        .filter(invoice => {
          const invoiceDate = moment(invoice.invoice_date);
          return groupBy === 'month'
            ? invoiceDate.format('YYYY-MM') === periodKey
            : invoiceDate.format('YYYY-MM-DD') === periodKey;
        })
        .reduce((sum, invoice) => sum + parseFloat(invoice.total_amount), 0);

      chartData.push({
        period: groupBy === 'month' 
          ? current.format('MMM YYYY')
          : current.format('DD MMM'),
        revenue: periodRevenue
      });

      current.add(1, groupBy);
    }

    res.json(chartData);
  } catch (error) {
    console.error('Error generating revenue chart:', error);
    res.status(500).json({ error: 'Failed to generate revenue chart' });
  }
});

// Additional routes for reports
router.get('/report-summary', async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    // Return dummy data for now - in production this would calculate real metrics
    const summary = {
      revenue: {
        thisMonth: 12750.00,
        lastMonth: 11200.00,
        growth: 13.8,
        ytd: 125000.00
      },
      hours: {
        thisMonth: 150,
        lastMonth: 132,
        billable: 142,
        utilization: 94.7
      },
      clients: {
        active: 8,
        new: 2,
        retention: 87.5
      },
      projects: {
        active: 5,
        completed: 12,
        avgDuration: 45
      }
    };
    
    res.json({ data: summary });
  } catch (error) {
    console.error('Error fetching report summary:', error);
    res.status(500).json({ error: 'Failed to fetch report summary' });
  }
});

router.get('/revenue-report', async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    // Return dummy data for now
    const revenueData = [
      { month: 'Jan', revenue: 8500, hours: 100, projects: 3 },
      { month: 'Feb', revenue: 11200, hours: 132, projects: 4 },
      { month: 'Mar', revenue: 12750, hours: 150, projects: 5 },
      { month: 'Apr', revenue: 9800, hours: 115, projects: 3 },
      { month: 'May', revenue: 13500, hours: 159, projects: 6 },
      { month: 'Jun', revenue: 11900, hours: 140, projects: 4 }
    ];
    
    res.json({ data: revenueData });
  } catch (error) {
    console.error('Error fetching revenue report:', error);
    res.status(500).json({ error: 'Failed to fetch revenue report' });
  }
});

router.get('/client-reports', async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    // Return dummy data for now
    const clientReports = [
      {
        id: '1',
        name: 'TechCorp Solutions',
        totalRevenue: 45000,
        totalHours: 529,
        projectCount: 3,
        lastActivity: '2024-03-15',
        avgHourlyRate: 85
      },
      {
        id: '2',
        name: 'Global Manufacturing',
        companyName: 'GM Industries',
        totalRevenue: 32000,
        totalHours: 376,
        projectCount: 2,
        lastActivity: '2024-03-10',
        avgHourlyRate: 85
      }
    ];
    
    res.json({ data: clientReports });
  } catch (error) {
    console.error('Error fetching client reports:', error);
    res.status(500).json({ error: 'Failed to fetch client reports' });
  }
});

router.get('/project-reports', async (req, res) => {
  try {
    const { period = 'month' } = req.query;
    
    // Return empty data for now - to be implemented
    res.json({ data: [] });
  } catch (error) {
    console.error('Error fetching project reports:', error);
    res.status(500).json({ error: 'Failed to fetch project reports' });
  }
});

router.post('/export-report', async (req, res) => {
  try {
    const { type, period, reportType } = req.body;
    
    // Return placeholder response
    res.status(501).json({ error: 'Report export functionality will be implemented in a future update' });
  } catch (error) {
    console.error('Error exporting report:', error);
    res.status(500).json({ error: 'Failed to export report' });
  }
});

module.exports = router;