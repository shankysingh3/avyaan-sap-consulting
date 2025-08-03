# Avyaan SAP Consulting - Business Management System

A comprehensive business management system for Avyaan SAP Consulting, combining a public-facing website showcasing SAP consulting services with a private business management dashboard.

## 🌟 Features

### ✅ Public Website (COMPLETED)
- **Homepage** - Professional SAP consulting services overview
- **Services** - Detailed SAP/ABAP/HANA/Fiori expertise showcase  
- **About** - Professional background and certifications
- **Contact** - Contact form and business information
- **Responsive Design** - Mobile-first approach with modern UI
- **SEO Optimized** - Meta tags and structured data

### ✅ Private Business Management (COMPLETED)
- **Dashboard** - Business KPIs and metrics overview
- **Timesheet Management** - Timer functionality and timesheet tracking
- **Client Management** - Complete client database with Dutch VAT compliance
- **Project Management** - Project tracking and profitability analysis
- **Invoice Generation** - Automated invoice creation from timesheets
- **Expense Management** - Receipt upload and expense tracking
- **Dutch VAT Compliance** - VAT calculations and SBR export
- **Tax Reporting** - Comprehensive tax management
- **Authentication** - Secure JWT-based authentication with role-based access
- **Dual Navigation** - Public header/footer vs private sidebar/header

### 📋 Future Enhancements
- Bank integration via PSD2 APIs
- PEPPOL e-invoicing for government clients
- Email notifications and reminders
- Mobile app for time tracking
- Advanced reporting and analytics

## Technology Stack

- **Backend**: Node.js, Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Authentication**: JWT with bcrypt
- **PDF Generation**: Puppeteer with Handlebars templates
- **Validation**: Express-validator
- **Security**: Helmet, CORS, rate limiting

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd avyaan-business-management
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Setup PostgreSQL database**
   ```bash
   createdb avyaan_business
   ```

5. **Run the application**
   ```bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

### Clients
- `GET /api/clients` - List all clients
- `POST /api/clients` - Create new client
- `GET /api/clients/:id` - Get client details
- `PUT /api/clients/:id` - Update client
- `DELETE /api/clients/:id` - Delete client
- `POST /api/clients/validate-vat` - Validate VAT number

### Projects
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `GET /api/projects/:id/timesheets` - Get project timesheets
- `GET /api/projects/:id/profitability` - Get project profitability

### Timesheets
- `GET /api/timesheets` - List all timesheets
- `POST /api/timesheets` - Create new timesheet
- `GET /api/timesheets/:id` - Get timesheet details
- `PUT /api/timesheets/:id` - Update timesheet
- `DELETE /api/timesheets/:id` - Delete timesheet
- `GET /api/timesheets/summary` - Get timesheet summary
- `POST /api/timesheets/timer/start` - Start timer
- `PUT /api/timesheets/timer/:id/stop` - Stop timer

### Invoices
- `GET /api/invoices` - List all invoices
- `POST /api/invoices/from-timesheets` - Create invoice from timesheets
- `GET /api/invoices/:id` - Get invoice details
- `PUT /api/invoices/:id` - Update invoice
- `DELETE /api/invoices/:id` - Delete invoice
- `GET /api/invoices/:id/pdf` - Generate invoice PDF
- `POST /api/invoices/:id/send` - Send invoice via email
- `GET /api/invoices/stats` - Get invoice statistics

### Expenses
- `GET /api/expenses` - List all expenses
- `POST /api/expenses` - Create new expense
- `GET /api/expenses/:id` - Get expense details
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/expenses/summary` - Get expense summary
- `GET /api/expenses/categories` - Get expense categories
- `POST /api/expenses/:id/receipt` - Upload receipt
- `GET /api/expenses/:id/receipt` - Get receipt image

### VAT & Tax
- `GET /api/vat/returns` - List VAT returns
- `POST /api/vat/calculate` - Calculate quarterly VAT return
- `GET /api/vat/returns/:id` - Get VAT return details
- `PUT /api/vat/returns/:id` - Update VAT return
- `GET /api/vat/returns/:id/sbr-xml` - Export SBR XML for Digipoort
- `GET /api/vat/overview` - Get VAT overview
- `GET /api/vat/kor-status` - Check KOR eligibility

### Dashboard
- `GET /api/dashboard/overview` - Business overview metrics
- `GET /api/dashboard/recent-activity` - Recent activity
- `GET /api/dashboard/revenue-chart` - Revenue chart data

## Database Schema

### Core Entities
- **Users**: System users with authentication
- **Clients**: Customer information with VAT validation
- **Projects**: Project management with rates and budgets
- **Timesheets**: Time tracking with billable hours
- **Invoices**: Invoice generation with Dutch compliance
- **InvoiceItems**: Detailed invoice line items
- **Expenses**: Business expense tracking
- **VATReturns**: Quarterly VAT return management
- **Settings**: System configuration

### Key Features
- Sequential invoice numbering
- Automatic VAT calculations (0%, 9%, 21%)
- Dutch VAT ID validation
- Project profitability tracking
- Time-based billing with multiple rates
- PDF invoice generation
- 7-year record retention compliance

## Dutch Compliance Features

### VAT Requirements
- ✅ Sequential invoice numbering
- ✅ KVK number inclusion
- ✅ VAT ID validation (NL format)
- ✅ Multiple VAT rates (0%, 9%, 21%)
- 🚧 KOR small business scheme support
- 🚧 SBR format export for Digipoort

### Record Keeping
- ✅ 7-year digital archiving
- ✅ Audit trails for all transactions
- ✅ Invoice modification tracking
- 🚧 Receipt storage and categorization

## Development

### Running Tests
```bash
npm test
```

### Code Quality
```bash
npm run lint
npm run typecheck
```

### Building for Production
```bash
npm run build
```

## Deployment

### Environment Setup
1. Setup PostgreSQL database
2. Configure environment variables
3. Setup SSL certificates
4. Configure reverse proxy (nginx)

### Hetzner Cloud Deployment
```bash
# Create cloud server
# Setup Docker or direct Node.js deployment
# Configure domain and SSL
# Setup automated backups
```

## Security

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- CORS configuration
- Helmet security headers
- Input validation and sanitization
- SQL injection prevention via Sequelize ORM

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For support and questions, contact Avyaan SAP Consulting.

---

Built with ❤️ for efficient business management and Dutch tax compliance.