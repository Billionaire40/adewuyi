# Form Approval System

A full-stack web application for automating form submissions and approval workflows. Users can submit forms that are automatically routed to their assigned supervisors for approval or rejection.

## Features

- **User Authentication**: Secure registration and login system with JWT tokens
- **Role-Based Access**: Support for regular users and supervisors
- **Form Submission**: Users can submit forms with custom fields
- **Approval Workflow**: Supervisors can review, approve, or reject forms
- **Real-time Status Tracking**: Users can track the status of their submissions
- **Supervisor Dashboard**: Dedicated interface for supervisors to manage pending requests

## Tech Stack

### Backend
- **Node.js** with Express.js
- **SQLite** database
- **JWT** for authentication
- **bcryptjs** for password hashing

### Frontend
- **React** 18
- **React Router** for navigation
- **Axios** for API calls
- **Inline CSS** for styling

## Project Structure

```
├── server/
│   ├── config/
│   │   └── database.js          # Database configuration and schema
│   ├── middleware/
│   │   └── auth.js               # Authentication middleware
│   ├── routes/
│   │   ├── auth.js               # Authentication routes
│   │   └── forms.js              # Form management routes
│   └── index.js                  # Server entry point
├── client/
│   ├── public/
│   │   └── index.html
│   └── src/
│       ├── components/
│       │   └── Navbar.js
│       ├── pages/
│       │   ├── Login.js
│       │   ├── Register.js
│       │   ├── SubmitForm.js
│       │   ├── MyForms.js
│       │   └── SupervisorDashboard.js
│       ├── services/
│       │   └── api.js            # API service layer
│       ├── App.js
│       ├── App.css
│       └── index.js
└── package.json
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd adewuyi
   ```

2. **Install dependencies**
   ```bash
   npm run install-all
   ```
   This will install dependencies for both the server and client.

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and update the values:
   ```
   PORT=5000
   JWT_SECRET=your-strong-secret-key-here
   NODE_ENV=development
   ```

4. **Start the application**

   **Development mode** (runs both server and client):
   ```bash
   npm run dev
   ```

   Or run separately:

   **Backend only**:
   ```bash
   npm run server
   ```

   **Frontend only**:
   ```bash
   npm run client
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Usage

### First-Time Setup

1. **Create a Supervisor Account**
   - Go to http://localhost:3000/register
   - Fill in the registration form
   - Select "Supervisor" as the role
   - Click Register

2. **Create a User Account**
   - Register another account
   - Select "User" as the role
   - Choose your supervisor from the dropdown
   - Click Register

3. **Login**
   - Use your credentials to login
   - You'll be redirected based on your role

### For Users

1. **Submit a Form**
   - Click "Submit Form" in the navigation
   - Fill in the form title and description
   - Optionally add custom fields
   - Click "Submit Form"

2. **Track Your Forms**
   - Click "My Forms" to see all your submissions
   - View status (Pending, Approved, or Rejected)
   - Click "View Details" to see full information

### For Supervisors

1. **Review Pending Forms**
   - Access the "Supervisor Dashboard"
   - See all forms assigned to you
   - Use filters to view Pending, Approved, or Rejected forms

2. **Approve or Reject**
   - Click "View & Review" on any form
   - Review the details
   - Click "Approve" to accept the request
   - Or provide a reason and click "Reject"

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/supervisors` - Get all supervisors

### Forms
- `POST /api/forms` - Submit a new form (requires auth)
- `GET /api/forms/my-forms` - Get user's forms (requires auth)
- `GET /api/forms/pending` - Get pending forms for supervisor (requires auth + supervisor role)
- `GET /api/forms/supervised` - Get all supervised forms with filter (requires auth + supervisor role)
- `GET /api/forms/:id` - Get form details (requires auth)
- `POST /api/forms/:id/approve` - Approve a form (requires auth + supervisor role)
- `POST /api/forms/:id/reject` - Reject a form (requires auth + supervisor role)

## Database Schema

### Users Table
- `id` - Primary key
- `username` - Unique username
- `email` - Unique email
- `password` - Hashed password
- `role` - User role (user, supervisor, admin)
- `supervisor_id` - Foreign key to supervisor
- `created_at` - Timestamp

### Forms Table
- `id` - Primary key
- `title` - Form title
- `description` - Form description
- `user_id` - Foreign key to user
- `supervisor_id` - Foreign key to supervisor
- `status` - Status (pending, approved, rejected)
- `rejection_reason` - Reason if rejected
- `submitted_at` - Submission timestamp
- `reviewed_at` - Review timestamp

### Form Fields Table
- `id` - Primary key
- `form_id` - Foreign key to form
- `field_name` - Custom field name
- `field_value` - Custom field value

## Deployment

### Production Build

1. **Build the React frontend**
   ```bash
   npm run build
   ```

2. **Set environment to production**
   ```
   NODE_ENV=production
   ```

3. **Start the server**
   ```bash
   npm run server
   ```

The server will serve the built React app from the `client/build` directory.

### Deployment Platforms

#### Heroku
```bash
heroku create your-app-name
git push heroku main
```

#### Railway
1. Connect your GitHub repository
2. Set environment variables in Railway dashboard
3. Deploy automatically on push

#### DigitalOcean / AWS / Azure
1. Set up a Node.js server
2. Clone the repository
3. Run `npm run install-all`
4. Build the frontend with `npm run build`
5. Start with `NODE_ENV=production npm run server`
6. Use PM2 or similar for process management

### Environment Variables for Production

```
PORT=5000
JWT_SECRET=use-a-very-strong-random-secret-key
NODE_ENV=production
```

## Security Considerations

- Change the `JWT_SECRET` to a strong, random value in production
- Use HTTPS in production
- Consider using PostgreSQL or MySQL instead of SQLite for production
- Implement rate limiting for API endpoints
- Add input validation and sanitization
- Consider adding email verification for new accounts
- Implement password reset functionality
- Add CORS configuration for production domains

## Future Enhancements

- Email notifications when forms are reviewed
- File attachments for forms
- Form templates
- Advanced search and filtering
- Audit logs
- Multi-level approval workflows
- Dashboard analytics
- Mobile app version

## License

MIT

## Support

For issues and questions, please create an issue in the repository.
