# MedAgent Pro - Healthcare Management System

## Overview

MedAgent Pro is a comprehensive AI-powered healthcare management system built as a full-stack web application. The system provides healthcare professionals with tools for patient management, appointment scheduling, secure messaging, prescription management, document handling, and AI-assisted clinical documentation. It features a modern React frontend with a Node.js/Express backend, PostgreSQL database integration, and OpenAI API integration for clinical assistance.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React + TypeScript**: Modern component-based frontend using React 18 with TypeScript for type safety
- **UI Framework**: shadcn/ui components built on Radix UI primitives for consistent, accessible design
- **Styling**: Tailwind CSS with custom medical theme colors and responsive design
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Forms**: React Hook Form with Zod validation for type-safe form handling
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Authentication**: Replit Auth integration with OpenID Connect (OIDC)
- **Session Management**: Express sessions with PostgreSQL storage using connect-pg-simple
- **File Uploads**: Multer middleware for handling medical document uploads
- **API Design**: RESTful endpoints with consistent error handling and logging

### Database Design
- **Primary Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon serverless PostgreSQL
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Session Storage**: Dedicated sessions table for authentication state
- **Data Models**: 
  - Users (with role-based access for doctors, staff, patients)
  - Patients with comprehensive medical information
  - Appointments with scheduling and status tracking
  - Messages for secure communication
  - Prescriptions with medication management
  - Documents for medical file storage
  - Clinical notes for AI-generated documentation

### Authentication & Authorization
- **Provider**: Replit Auth with OIDC integration
- **Session Management**: Server-side sessions stored in PostgreSQL
- **Security**: HTTPS-only cookies, secure session handling
- **Role-based Access**: User roles (doctor, staff, patient) with appropriate permissions
- **Route Protection**: Middleware-based authentication checks on protected routes

### AI Integration
- **Provider**: OpenAI GPT-4o model for clinical assistance
- **Features**:
  - SOAP note generation from consultation transcripts
  - Clinical decision support and diagnostic assistance
  - Prescription recommendations and drug interaction checks
  - Medical query processing with contextual responses
- **Implementation**: Structured API integration with error handling and rate limiting considerations

### File Management
- **Upload Handling**: Multer-based file upload system
- **Supported Formats**: PDF, images (JPEG, PNG, GIF), Word documents
- **Storage**: Local filesystem with 10MB file size limits
- **Security**: File type validation and sanitization

### Development & Deployment
- **Development**: Hot module replacement with Vite dev server
- **Build Process**: Separate client and server builds using Vite and esbuild
- **Environment**: Replit-optimized with development banner integration
- **TypeScript**: Strict type checking across frontend, backend, and shared schemas
- **Code Organization**: Monorepo structure with shared TypeScript schemas

## External Dependencies

### Core Framework Dependencies
- **React Ecosystem**: React 18, React DOM, React Hook Form, TanStack Query
- **Backend Framework**: Express.js with TypeScript support via tsx
- **UI Components**: Radix UI primitives with shadcn/ui component library
- **Styling**: Tailwind CSS with PostCSS processing

### Database & ORM
- **Database**: PostgreSQL via Neon serverless (@neondatabase/serverless)
- **ORM**: Drizzle ORM for type-safe database operations
- **Migrations**: Drizzle Kit for schema management
- **Session Store**: connect-pg-simple for PostgreSQL session storage

### Authentication & Security
- **Auth Provider**: Replit Auth with OpenID Connect integration
- **Session Management**: express-session with PostgreSQL backing
- **Validation**: Zod for runtime type validation and schema definition

### AI & External APIs
- **AI Provider**: OpenAI API for clinical assistance and SOAP note generation
- **Model**: GPT-4o for medical documentation and clinical decision support

### Development Tools
- **Build Tools**: Vite for frontend, esbuild for backend bundling
- **TypeScript**: Full-stack TypeScript with strict type checking
- **Development**: Replit-specific plugins for enhanced development experience
- **File Uploads**: Multer for handling medical document uploads

### Utility Libraries
- **Date Handling**: date-fns for date manipulation and formatting
- **Styling Utilities**: clsx and tailwind-merge for conditional classes
- **Icons**: Lucide React for consistent iconography
- **State Management**: Memoizee for function memoization and caching