# SkillSync Frontend

A modern React application for the SkillSync peer learning platform.

## Features

- **Authentication**: Login/Register with JWT token handling
- **Role-Based Access**: Different views for Learners, Mentors, and Admins
- **Mentor Discovery**: Browse, search, and filter approved mentors
- **Mentor Onboarding**: Apply to become a mentor (pending admin approval)
- **Session Management**: Book sessions with lifecycle states (Requested → Accepted → Completed)
- **Learning Groups**: Create and join peer learning communities
- **Reviews**: Rate and review mentors
- **Admin Panel**: Manage users and approve mentor applications

## Tech Stack

- **Framework**: React 18 with Vite
- **Styling**: Vanilla CSS with utility classes + CSS variables for theming
- **Theme**: Light / Dark mode toggle (persisted in `localStorage`)
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Icons**: Lucide React
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Backend services running (see main project README)

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:5173`

### Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.jsx       # Page layout wrapper
│   ├── Modal.jsx        # Modal dialog component
│   ├── Navbar.jsx       # Navigation bar
│   └── ProtectedRoute.jsx # Route guard
├── context/             # React context providers
│   ├── AuthContext.jsx  # Authentication state
│   └── ModalContext.jsx # Modal state management
├── pages/               # Page components
│   ├── Login.jsx        # Login page
│   ├── Register.jsx     # Registration page
│   ├── Dashboard.jsx    # Main dashboard
│   ├── Mentors.jsx      # Mentor listing
│   ├── MentorApplication.jsx # Apply to be mentor
│   ├── PendingMentors.jsx # Admin mentor approval
│   ├── Sessions.jsx     # Session management
│   ├── BookSession.jsx  # Book new session
│   ├── Groups.jsx       # Learning groups
│   ├── CreateGroup.jsx  # Create new group
│   ├── GroupDetail.jsx  # Group details page
│   ├── Reviews.jsx      # Reviews page
│   ├── Profile.jsx      # User profile
│   └── Users.jsx        # Admin user management
├── utils/               # Utility functions
│   └── api.js           # API client
├── App.jsx              # Main app component
├── main.jsx             # Entry point
└── index.css            # Global styles with Tailwind
```

## Design System

The app uses a consistent design system with:

- **Colors**: Primary (blue), Secondary (purple), with semantic colors for success, warning, error
- **Typography**: Inter font family with consistent weights
- **Components**: Cards, buttons, badges, forms with unified styling
- **Spacing**: Consistent padding and margin using Tailwind's scale

## Modal System

Instead of `window.prompt()`, the app uses a custom modal system:

```javascript
const { confirm, alert, prompt } = useModal()

// Confirmation dialog
const result = await confirm({
  title: 'Delete Item',
  message: 'Are you sure?',
  type: 'confirm'
})

// Alert dialog
await alert({ title: 'Success', message: 'Item saved!', type: 'success' })

// Prompt dialog
const result = await prompt({
  title: 'Enter Value',
  message: 'Please enter a value:',
  inputPlaceholder: 'Type here...'
})
```

## API Configuration

The API client is configured in `src/utils/api.js`. It automatically:
- Adds JWT token to requests
- Handles 401 responses by redirecting to login
- Provides organized API methods for each service

## Environment Variables

Copy `.env.example` to `.env` and configure:

```
VITE_API_BASE_URL=http://localhost:8080
```

## User Flow

1. **Landing**: Login or Register
2. **Dashboard**: View quick actions and stats
3. **Mentors**: Browse and book sessions
4. **Sessions**: Manage bookings (learners) or accept requests (mentors)
5. **Groups**: Join peer learning communities
6. **Profile**: Manage account settings

## Admin Features

Admins have access to:
- User management (view, delete, change roles)
- Mentor approval (review pending applications)
- Group deletion

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
