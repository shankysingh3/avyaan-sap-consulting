const { Client, Project, Invoice } = require('../models');
const { Op } = require('sequelize');

const clientController = {
  async getAllClients(req, res) {
    try {
      const { 
        page = 1, 
        limit = 50, 
        search, 
        is_active, 
        client_type 
      } = req.query;

      const offset = (page - 1) * limit;
      const where = {};

      if (search) {
        where[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { company_name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } }
        ];
      }

      if (is_active !== undefined) where.is_active = is_active === 'true';
      if (client_type) where.client_type = client_type;

      const clients = await Client.findAndCountAll({
        where,
        include: [
          {
            model: Project,
            as: 'projects',
            attributes: ['id', 'name', 'status'],
            separate: true,
            limit: 5,
            order: [['created_at', 'DESC']]
          }
        ],
        order: [['name', 'ASC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      res.json({
        clients: clients.rows,
        total: clients.count,
        page: parseInt(page),
        totalPages: Math.ceil(clients.count / limit)
      });
    } catch (error) {
      console.error('Error fetching clients:', error);
      res.status(500).json({ error: 'Failed to fetch clients' });
    }
  },

  async getClientById(req, res) {
    try {
      const { id } = req.params;
      
      const client = await Client.findByPk(id, {
        include: [
          {
            model: Project,
            as: 'projects',
            order: [['created_at', 'DESC']]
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

      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      res.json(client);
    } catch (error) {
      console.error('Error fetching client:', error);
      res.status(500).json({ error: 'Failed to fetch client' });
    }
  },

  async createClient(req, res) {
    try {
      const {
        name,
        company_name,
        email,
        phone,
        address,
        city,
        postal_code,
        country = 'Netherlands',
        vat_number,
        kvk_number,
        payment_terms = 30,
        default_hourly_rate = 85.00,
        currency = 'EUR',
        notes,
        client_type = 'business'
      } = req.body;

      if (!name) {
        return res.status(400).json({ error: 'Name is required' });
      }

      const existingClient = await Client.findOne({
        where: {
          [Op.or]: [
            { name },
            ...(email ? [{ email }] : []),
            ...(vat_number ? [{ vat_number }] : [])
          ]
        }
      });

      if (existingClient) {
        return res.status(400).json({ 
          error: 'Client with this name, email, or VAT number already exists' 
        });
      }

      const client = await Client.create({
        name,
        company_name,
        email,
        phone,
        address,
        city,
        postal_code,
        country,
        vat_number,
        kvk_number,
        payment_terms: parseInt(payment_terms),
        default_hourly_rate: parseFloat(default_hourly_rate),
        currency,
        notes,
        client_type
      });

      res.status(201).json(client);
    } catch (error) {
      console.error('Error creating client:', error);
      res.status(500).json({ error: 'Failed to create client' });
    }
  },

  async updateClient(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const client = await Client.findByPk(id);
      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      if (updates.email || updates.vat_number) {
        const existingClient = await Client.findOne({
          where: {
            id: { [Op.ne]: id },
            [Op.or]: [
              ...(updates.email ? [{ email: updates.email }] : []),
              ...(updates.vat_number ? [{ vat_number: updates.vat_number }] : [])
            ]
          }
        });

        if (existingClient) {
          return res.status(400).json({ 
            error: 'Client with this email or VAT number already exists' 
          });
        }
      }

      await client.update(updates);
      res.json(client);
    } catch (error) {
      console.error('Error updating client:', error);
      res.status(500).json({ error: 'Failed to update client' });
    }
  },

  async deleteClient(req, res) {
    try {
      const { id } = req.params;
      
      const client = await Client.findByPk(id);
      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      const hasProjects = await Project.count({ where: { client_id: id } });
      if (hasProjects > 0) {
        return res.status(400).json({ 
          error: 'Cannot delete client with existing projects. Set as inactive instead.' 
        });
      }

      await client.destroy();
      res.json({ message: 'Client deleted successfully' });
    } catch (error) {
      console.error('Error deleting client:', error);
      res.status(500).json({ error: 'Failed to delete client' });
    }
  },

  async validateVATNumber(req, res) {
    try {
      const { vat_number } = req.body;

      if (!vat_number) {
        return res.status(400).json({ error: 'VAT number is required' });
      }

      const vatRegex = /^([A-Z]{2})([A-Z0-9]+)$/;
      const match = vat_number.match(vatRegex);

      if (!match) {
        return res.json({ 
          valid: false, 
          message: 'Invalid VAT number format. Should be country code + alphanumeric (e.g., NL123456789B01)' 
        });
      }

      const [, countryCode, number] = match;

      if (countryCode === 'NL') {
        const nlVatRegex = /^[0-9]{9}B[0-9]{2}$/;
        if (!nlVatRegex.test(number)) {
          return res.json({ 
            valid: false, 
            message: 'Invalid Dutch VAT number format. Should be NL + 9 digits + B + 2 digits' 
          });
        }
      }

      const existingClient = await Client.findOne({
        where: { vat_number }
      });

      if (existingClient) {
        return res.json({ 
          valid: false, 
          message: 'VAT number already exists in database',
          existing_client: existingClient.name
        });
      }

      res.json({ 
        valid: true, 
        message: 'VAT number format is valid',
        country: countryCode
      });
    } catch (error) {
      console.error('Error validating VAT number:', error);
      res.status(500).json({ error: 'Failed to validate VAT number' });
    }
  },

  async getClientStats(req, res) {
    try {
      const { id } = req.params;

      const client = await Client.findByPk(id);
      if (!client) {
        return res.status(404).json({ error: 'Client not found' });
      }

      const projects = await Project.findAll({
        where: { client_id: id },
        attributes: ['id', 'status']
      });

      const invoices = await Invoice.findAll({
        where: { client_id: id },
        attributes: ['status', 'total_amount', 'currency']
      });

      const stats = {
        total_projects: projects.length,
        active_projects: projects.filter(p => p.status === 'active').length,
        completed_projects: projects.filter(p => p.status === 'completed').length,
        total_invoices: invoices.length,
        paid_invoices: invoices.filter(i => i.status === 'paid').length,
        overdue_invoices: invoices.filter(i => i.status === 'overdue').length,
        total_revenue: invoices
          .filter(i => i.status === 'paid')
          .reduce((sum, i) => sum + parseFloat(i.total_amount), 0),
        outstanding_amount: invoices
          .filter(i => ['sent', 'overdue'].includes(i.status))
          .reduce((sum, i) => sum + parseFloat(i.total_amount), 0)
      };

      res.json(stats);
    } catch (error) {
      console.error('Error fetching client stats:', error);
      res.status(500).json({ error: 'Failed to fetch client statistics' });
    }
  }
};

module.exports = clientController;