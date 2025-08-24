# Fashion Search Frontend

A polished, Gumroad-style React frontend for the Fashion Search application. Built with React + Vite, TypeScript, and Tailwind CSS.

## Features

- **Modern UI**: Clean, minimal design with generous spacing, rounded corners, and a neutral purple color palette
- **Authentication**: Email/password and Google Sign-In support
- **Search Functionality**: Text, image upload, and image URL search across multiple platforms
- **Product Discovery**: Trending products and personalized recommendations
- **Wishlist Management**: Save and manage favorite items
- **OOTD (Outfit of the Day)**: Share outfit photos and find similar items
- **Responsive Design**: Mobile-first approach with responsive layouts
- **Real-time Feedback**: Toast notifications and loading states

## Tech Stack

- **Framework**: React 18 + Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Notifications**: React Hot Toast
- **State Management**: React Context + Local State

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn
- Backend server running (see main project README)

### Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create environment variables (optional):
   ```bash
   # Create .env file
   VITE_API_BASE=http://localhost:5001
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:3000`

### Environment Variables

- `VITE_API_BASE`: API base URL (defaults to `window.location.origin`)

## Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Header.tsx      # Navigation header
│   │   ├── ProductCard.tsx # Product display card
│   │   ├── ProductGrid.tsx # Product grid layout
│   │   └── ProtectedRoute.tsx # Auth guard
│   ├── contexts/           # React contexts
│   │   └── AuthContext.tsx # Authentication state
│   ├── pages/              # Page components
│   │   ├── Login.tsx       # Authentication page
│   │   ├── Home.tsx        # Main search page
│   │   ├── Result.tsx      # Search results page
│   │   └── Ootd.tsx        # OOTD feed page
│   ├── types/              # TypeScript type definitions
│   │   └── index.ts        # Shared types
│   ├── utils/              # Utility functions
│   │   ├── api.ts          # API client
│   │   └── auth.ts         # Authentication utilities
│   ├── styles/             # Global styles
│   │   └── index.css       # Tailwind imports + custom styles
│   ├── App.tsx             # Main app component
│   └── main.tsx            # App entry point
├── public/                 # Static assets
├── index.html              # HTML template
├── package.json            # Dependencies and scripts
├── tailwind.config.js      # Tailwind configuration
├── tsconfig.json           # TypeScript configuration
└── vite.config.ts          # Vite configuration
```

## Pages & Features

### 1. Login (`/login`)
- Email/password authentication
- Google Sign-In integration
- Account creation and login flows
- Automatic redirect if already authenticated

### 2. Home (`/`)
- **Search Interface**: Text input, image upload, image URL input
- **Platform Selection**: Google Shopping, Myntra, Amazon, Flipkart
- **Trending Products**: Grid of popular items
- **Wishlist Preview**: Quick access to saved items

### 3. Results (`/result`)
- **Search Results**: Product grid with filtering and sorting
- **Search Details**: Shows generated query and platform used
- **Client-side Filters**: Price range, colors, sizes, brands
- **Sorting Options**: Price and date (ascending/descending)

### 4. OOTD (`/ootd`)
- **Upload Interface**: Image upload with captions
- **OOTD Feed**: Grid of user uploads
- **Shop Similar**: Find similar items from OOTD photos
- **Wishlist Management**: View and manage saved items

## API Integration

The frontend integrates with the backend API using the following endpoints:

### Authentication
- `POST /auth/signup` - User registration
- `POST /auth/login` - User login
- `POST /auth/google` - Google authentication
- `POST /auth/logout` - User logout

### Search & Products
- `POST /search` - Product search (JSON or multipart)
- `GET /trending` - Trending products
- `GET /config` - Configuration (Google Client ID)

### User Data
- `GET /wishlist` - User's wishlist
- `POST /wishlist` - Add item to wishlist
- `DELETE /wishlist/:id` - Remove item from wishlist
- `GET /ootd` - User's OOTD posts
- `POST /ootd` - Create OOTD post
- `DELETE /ootd/:id` - Delete OOTD post

## Design System

### Color Palette
Based on the provided purple color scheme:
- **Primary**: Deep purple gradient (`#1C0239` to `#A093AE`)
- **Neutral**: Gray scale for text and backgrounds
- **Accent**: Red for wishlist actions

### Components
- **Cards**: Rounded corners, subtle shadows, generous padding
- **Buttons**: Primary (solid dark), secondary (neutral gray)
- **Inputs**: Large, full-width with clear labels
- **Grids**: Responsive auto-fit with minimum 180px items

### Typography
- **Font**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700
- **Sizes**: Responsive text scaling

## Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### Code Style

- TypeScript strict mode enabled
- ESLint configuration for React best practices
- Prettier formatting (via Tailwind CSS classes)

### State Management

- **Local State**: React hooks for component state
- **Context**: Authentication state across the app
- **Session Storage**: Search results caching
- **Local Storage**: Authentication tokens

## Deployment

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for deployment to any static hosting service.

### Environment Configuration

For production deployment, set the `VITE_API_BASE` environment variable to your backend API URL.

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing

1. Follow the existing code style and patterns
2. Use TypeScript for all new code
3. Add proper error handling and loading states
4. Test on mobile devices
5. Ensure accessibility standards are met

## License

This project is part of the Fashion Search Engine application.
