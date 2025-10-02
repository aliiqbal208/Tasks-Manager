# Task Management App

A full-stack task management application with modern UI, user authentication, and advanced task organization features. Now available in both **React** and **Angular** frontend implementations with identical functionality and polished user experience!

## Project Description

Task Management App is a modern web application designed to help users organize and track their tasks efficiently. The application provides a beautiful, user-friendly interface for creating, updating, and managing tasks with various categorization options, due dates, progress tracking, and real-time collaboration.

### ✨ Key Features

- **🔐 User Authentication**: Secure registration and login system with JWT
- **📝 Task Management**: Create, read, update, and delete tasks with rich UI
- **🎯 Advanced Task Organization**: 
  - Categorize tasks by status, priority, and category
  - Set due dates with custom date picker
  - Track progress with visual progress bars and sliders
  - Search and filter tasks with modern interface
  - Sort by creation date, title, or due date
- **⚡ Real-time Updates**: Instant task updates using WebSocket connections (both React & Angular)
- **👤 Profile Management**: Update user profile and change passwords
- **📱 Responsive Design**: Beautiful UI that works on desktop and mobile devices
- **🎨 Modern UI/UX**: 
  - CSS variables for theming (light/dark mode ready)
  - Gradient backgrounds and modern styling
  - Smooth animations and hover effects
  - Professional shadows and typography
  - Glass-morphism design elements
- **🔒 Security**: API rate limiting and comprehensive input validation
- **📊 Type Safety**: Full TypeScript support throughout the application

## Technologies Used

### Backend

- **Node.js** with **Express.js** framework
- **TypeScript** for type safety
- **PostgreSQL** database
- **Prisma ORM** for database operations
- **Socket.IO** for real-time communication
- **JWT** for authentication
- **Zod** for input validation and response validation
- **Winston** for logging
- **Helmet** for security headers
- **CORS** for cross-origin requests
- **Express Rate Limit** for API protection
- **Morgan** for HTTP request logging

### Frontend Options

#### React Frontend (`react-fe/`)
- **React** (v19) with hooks and modern patterns
- **TypeScript** for complete type safety
- **Vite** as lightning-fast build tool
- **React Router** for seamless navigation
- **Axios** for robust API requests
- **Socket.IO Client** for real-time updates
- **WebSocket Service** for connection management
- **React Hot Toast** for beautiful notifications
- **Custom CSS** with CSS variables for theming
- **Context API** for efficient state management
- **Modern UI Components** with polished styling

#### Angular Frontend (`angular-fe/`)
- **Angular** (v18) with standalone components
- **TypeScript** for enterprise-grade type safety
- **Angular CLI** as comprehensive build tool
- **Angular Router** for advanced navigation
- **HttpClient** for robust API requests
- **Socket.IO Client** for real-time updates
- **WebSocket Service** for connection management
- **Reactive Forms** for advanced form management
- **Custom CSS** with modern design system
- **Services** for clean state management
- **Guards** for route protection
- **Modern UI Components** with professional styling

## Quick Start

### Prerequisites

- Node.js (v16 or later)
- PostgreSQL database
- npm or yarn

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/1ammer/task-management-app.git
   cd task-management-app
   ```

#### Backend Setup

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file with your database credentials:
   ```env
   DATABASE_URL="postgresql://postgres:password@localhost:5432/task_management_db"
   JWT_SECRET="your-super-secret-jwt-key-change-in-production-12345"
   JWT_EXPIRES_IN="7d"
   PORT=4000
   NODE_ENV="development"
   FRONTEND_URL="http://localhost:5173"
   ```

4. Set up the database:
   ```bash
   npm run db:generate
   npm run db:push
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

#### Frontend Setup

Choose your preferred frontend implementation:

##### React Frontend (`react-fe/`)

1. Navigate to React frontend directory:
   ```bash
   cd react-fe
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file:
   ```env
   VITE_API_URL=http://localhost:4000/api/v1
   VITE_API_BASE_URL=http://localhost:4000
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

##### Angular Frontend (`angular-fe/`)

1. Navigate to Angular frontend directory:
   ```bash
   cd angular-fe
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run start
   ```

The application will be available at:
- **React Frontend**: http://localhost:5173
- **Angular Frontend**: http://localhost:4200
- **Backend API**: http://localhost:4000

## Database Setup

### Install PostgreSQL

#### macOS
```bash
# Using Homebrew
brew install postgresql
brew services start postgresql
createdb task_management_db

# Or using PostgreSQL.app
# Download from https://postgresapp.com/
# Start the app and create database via GUI
```

#### Ubuntu/Debian
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo -u postgres createdb task_management_db
```

#### Windows
1. Download from https://www.postgresql.org/download/windows/
2. Install with default settings
3. Create database using pgAdmin or psql command line

## Environment Variables

### Backend

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | - |
| `PORT` | Server port | 4000 |
| `NODE_ENV` | Environment (development/production) | development |
| `JWT_SECRET` | Secret for JWT signing | - |
| `JWT_EXPIRES_IN` | JWT token expiration time | 7d |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:5173 |

### Frontend

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL (React only) | http://localhost:4000/api/v1 |
| `VITE_API_BASE_URL` | Backend base URL (React only) | http://localhost:4000 |

## API Endpoints Documentation

### Authentication

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|-------------|----------|
| `POST` | `/api/v1/auth/register` | Register a new user | `{ email, password, name }` | User data with tokens |
| `POST` | `/api/v1/auth/login` | Login a user | `{ email, password }` | User data with tokens |
| `POST` | `/api/v1/auth/refresh-token` | Refresh access token | `{ refreshToken }` | New access and refresh tokens |
| `GET` | `/api/v1/auth/me` | Get current user info | - | User data |

### Tasks

| Method | Endpoint | Description | Request Body/Params | Response |
|--------|----------|-------------|-------------|----------|
| `GET` | `/api/v1/tasks` | Get all tasks | Query params: `search`, `category`, `sortBy`, `sortOrder` | Array of tasks |
| `GET` | `/api/v1/tasks/:id` | Get a specific task | Task ID in URL | Task data |
| `POST` | `/api/v1/tasks` | Create a new task | `{ title, description?, category, status?, priority?, dueDate?, progress? }` | Created task |
| `PATCH` | `/api/v1/tasks/:id` | Update a task | `{ title?, description?, category?, status?, priority?, completed?, dueDate?, progress? }` | Updated task |
| `DELETE` | `/api/v1/tasks/:id` | Delete a task | Task ID in URL | Success message |

### Profile Management

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|-------------|----------|
| `GET` | `/api/v1/profile` | Get user profile | - | User profile data |
| `PUT` | `/api/v1/profile` | Update user profile | `{ name? }` | Updated user data |
| `POST` | `/api/v1/profile/change-password` | Change password | `{ currentPassword, newPassword }` | Success message |

### Task Categories

Tasks can be categorized by:
- **Category**: WORK, PERSONAL, STUDY, HEALTH, OTHER
- **Status**: TODO, IN_PROGRESS, DONE
- **Priority**: LOW, MEDIUM, HIGH

### Task Features

- **Due Dates**: Set due dates with custom date picker (date-only)
- **Progress Tracking**: Visual progress bars (0-100%)
- **Search & Filter**: Search by title/description, filter by category
- **Sorting**: Sort by creation date, title, or due date (ascending/descending)
- **Real-time Updates**: Live updates via WebSocket when tasks are modified

### Health Check

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| `GET` | `/health` | Check API health | `{ status: "ok" }` |

## Frontend Comparison

### React Frontend (`react-fe/`)
- **✨ Pros**: 
  - Rich ecosystem and community
  - Excellent developer experience with Vite
  - Context API for state management
  - Hot reload and fast development
  - Modern hooks and functional components
  - Beautiful UI with CSS variables theming
- **🎯 Best for**: Developers familiar with React, rapid prototyping, modern web development

### Angular Frontend (`angular-fe/`)
- **✨ Pros**: 
  - Enterprise-grade framework
  - Built-in dependency injection
  - Strong typing and tooling
  - Comprehensive CLI tools
  - Standalone components architecture
  - Guards and services for clean architecture
  - Professional UI with modern design system
- **🎯 Best for**: Enterprise applications, teams preferring opinionated frameworks, large-scale projects

### 🎨 UI/UX Features (Both Frontends)
- **Modern Design System**: CSS variables for consistent theming
- **Responsive Layout**: Mobile-first design approach
- **Smooth Animations**: Hover effects and transitions
- **Professional Styling**: Gradients, shadows, and typography
- **Interactive Elements**: Progress bars, status badges, action buttons
- **Form Validation**: Real-time validation with error states
- **Loading States**: Beautiful loading spinners and empty states

Both frontends provide **identical functionality and user experience** with the same polished, professional UI. Choose based on your team's preferences and requirements!

## Development

### Available Scripts

#### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run db:push` - Push database schema changes
- `npm run db:studio` - Open Prisma Studio

#### React Frontend (`react-fe/`)
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

#### Angular Frontend (`angular-fe/`)
- `npm run start` - Start development server
- `npm run build` - Build for production
- `npm run start:open` - Start development server and open browser
- `ng test` - Run unit tests
- `ng lint` - Run ESLint

## Running Both Frontends

To run both frontends simultaneously:

1. **Terminal 1 - Backend:**
   ```bash
   cd backend && npm run dev
   ```

2. **Terminal 2 - React Frontend:**
   ```bash
   cd react-fe && npm run dev
   ```

3. **Terminal 3 - Angular Frontend:**
   ```bash
   cd angular-fe && npm run start
   ```

Access the applications:
- **React Frontend**: http://localhost:5173 (Modern UI with Vite)
- **Angular Frontend**: http://localhost:4200 (Professional UI with Angular CLI)
- **Backend API**: http://localhost:4000 (Express.js with TypeScript)

## 🎨 UI/UX Highlights

### Modern Design Features
- **CSS Variables Theming**: Light/dark mode ready with consistent color system
- **Gradient Backgrounds**: Beautiful gradient buttons and backgrounds
- **Glass-morphism Effects**: Modern card designs with subtle transparency
- **Smooth Animations**: Hover effects, transitions, and micro-interactions
- **Professional Typography**: Clean, readable fonts with proper hierarchy
- **Responsive Grid**: Mobile-first design that works on all devices
- **Interactive Elements**: 
  - Status badges with color coding
  - Progress bars with dynamic colors
  - Action buttons with hover states
  - Form inputs with focus animations

### Task Management UI
- **Dashboard**: Clean grid layout with task cards and statistics
- **Task Cards**: Modern cards with status badges, priority indicators, and action buttons
- **Forms**: Beautiful forms with validation states and loading indicators
- **Navigation**: Intuitive navigation with active states
- **Profile Management**: Clean profile forms with password validation

## License

This project is licensed under the ISC License.