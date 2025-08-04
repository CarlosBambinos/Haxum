# InvestFlow - Real Estate Investment Pipeline Platform

## Overview

InvestFlow is a comprehensive real estate investment management platform built as a full-stack application with a React frontend and Express.js backend. The application guides users through a structured investment pipeline with multiple steps including borrowing capacity analysis, project definition, and bank pre-approval processes. It features a modern dark-themed UI with copper accents, integrated authentication through Replit's OIDC system, file management capabilities, and comprehensive project tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Framework**: Shadcn/ui components built on Radix UI primitives
- **Styling**: TailwindCSS with custom copper-themed design system
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with structured error handling
- **Session Management**: Express sessions with PostgreSQL storage
- **File Handling**: Multer middleware for document uploads with type validation
- **Authentication**: Passport.js with OpenID Connect strategy

### Database Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless connection
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Connection Pooling**: Neon serverless pool for optimized connections

### Project Structure
- **Monorepo Layout**: Shared schema and types between client and server
- **Client Directory**: React application with component-based architecture
- **Server Directory**: Express API with modular route handlers
- **Shared Directory**: Common TypeScript interfaces and Zod schemas

### Key Features Implementation
- **Multi-Step Pipeline**: Structured investment process with step validation
- **Document Management**: File upload system with PDF/image support
- **Real-time Calculations**: Dynamic borrowing capacity and budget calculations
- **Progress Tracking**: Visual progress indicators across the investment pipeline
- **Bank Integration**: Multi-bank tracking for pre-approval processes

## External Dependencies

### Authentication & Identity
- **Replit Authentication**: OpenID Connect integration for user authentication
- **Passport.js**: Authentication middleware with OIDC strategy
- **Express Session**: Session management with PostgreSQL store

### Database & Storage
- **Neon Database**: Serverless PostgreSQL database hosting
- **Drizzle ORM**: TypeScript-first ORM for database operations
- **Connect PG Simple**: PostgreSQL session store for Express

### UI & Styling
- **Shadcn/ui**: Pre-built component library based on Radix UI
- **Radix UI**: Headless UI primitives for accessibility
- **TailwindCSS**: Utility-first CSS framework
- **Lucide React**: Icon library for UI elements

### Development & Build Tools
- **Vite**: Frontend build tool and development server
- **TypeScript**: Type safety across the entire application
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Autoprefixer

### File Management
- **Multer**: Middleware for handling multipart/form-data file uploads
- **React Dropzone**: Drag-and-drop file upload interface

### Data Fetching & Validation
- **TanStack Query**: Server state management and caching
- **Zod**: Runtime type validation and schema definition
- **React Hook Form**: Form state management and validation