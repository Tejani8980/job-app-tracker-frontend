# Job Application Tracker - Frontend

A modern React TypeScript frontend for tracking job applications with features like authentication, job management, file uploads, and notes.

## Features

- **User Authentication**: Secure login and registration
- **Job Application Management**: Create, read, update, and delete job applications
- **Status Tracking**: Track application status (Applied, Interview, Offer, Rejected)
- **File Management**: Upload and manage resumes, cover letters, and other documents
- **Notes System**: Add and manage notes for each job application
- **Responsive Design**: Mobile-friendly interface
- **Real-time Statistics**: Dashboard with application statistics

## Tech Stack

- **React 18** with TypeScript
- **Vite** for fast development and building
- **React Router** for navigation
- **Axios** for API communication
- **CSS Modules** for styling
- **Context API** for state management

## Project Structure

```
src/
├── api/                  # API service functions
│   ├── auth.ts          # Authentication API calls
│   ├── config.ts        # Axios configuration
│   └── jobs.ts          # Job-related API calls
├── components/          # React components
│   ├── auth/           # Authentication components
│   ├── dashboard/      # Dashboard components
│   └── jobs/           # Job-related components
├── contexts/           # React contexts
│   └── AuthContext.tsx # Authentication context
├── hooks/              # Custom hooks
│   └── useAuth.ts      # Authentication hook
├── types/              # TypeScript type definitions
│   └── index.ts        # Main types
├── App.tsx             # Main App component
├── main.tsx            # Entry point
└── index.css           # Global styles
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Backend server running on http://localhost:5000

### Installation

1. Clone the repository and navigate to the frontend directory
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

### Backend Setup

Make sure your backend server is running on `http://localhost:5000`. The frontend expects the following API endpoints:

- `POST /auth/register` - User registration
- `POST /auth/login` - User login
- `GET /jobs` - Get all job applications
- `POST /jobs` - Create new job application
- `PUT /jobs/:id` - Update job application
- `DELETE /jobs/:id` - Delete job application
- `POST /jobs/:id/upload` - Upload files for job
- `GET /jobs/:id/files` - Get files for job
- `DELETE /files/:id` - Delete file
- `POST /jobs/:id/notes` - Add note to job
- `GET /jobs/:id/notes` - Get notes for job
- `PUT /notes/:id` - Update note
- `DELETE /notes/:id` - Delete note

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Environment Configuration

The application connects to the backend at `http://localhost:5000` by default. You can modify this in `src/api/config.ts`.

## Features Overview

### Authentication
- Login and registration forms
- JWT token management
- Protected routes
- Auto-redirect for authenticated users

### Dashboard
- Application statistics cards
- Quick access to add new applications
- Overview of all applications

### Job Management
- Create, edit, and delete job applications
- Filter and sort functionality
- Status tracking with visual indicators
- Detailed job cards with company info, salary, and application date

### File Management
- Upload files for each job application
- View and download uploaded files
- Delete unwanted files

### Notes System
- Add personal notes to job applications
- Edit and delete notes
- Timestamped entries

## Development

### Code Organization
- Components are organized by feature
- Shared types in dedicated files
- API calls centralized in service files
- Responsive CSS with mobile-first approach

### Best Practices
- TypeScript for type safety
- Error handling for API calls
- Loading states and user feedback
- Responsive design principles
- Proper form validation

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers
- Responsive design for all screen sizes

## Contributing

1. Follow the existing code style
2. Add TypeScript types for all new features
3. Include error handling for API calls
4. Test responsive design on different screen sizes
5. Update documentation for new features

      // Remove tseslint.configs.recommended and replace with this
      ...tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      ...tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      ...tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default tseslint.config([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
