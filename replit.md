# CRM Spotlight - Comprehensive CRM Industry Platform

## Overview

CRM Spotlight is a full-stack web application designed as a comprehensive industry platform for CRM professionals. The platform serves as a hub for industry news, thought leadership blogs, job opportunities, professional networking, and resources. The application features multiple navigation sections including News, Blogs, Jobs, Resumes & Profiles, Companies, Resources, Community, and Events, with social engagement features like bookmarking, following, and sharing.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Updates (January 2025)

### UI/UX Enhancements
- **Updated Logo Design**: Implemented modern gradient logo with blue-to-purple gradient and "CS" monogram
- **Comprehensive Footer**: Added professional footer component to all pages with:
  - Company information and contact details
  - Newsletter signup functionality
  - Organized navigation links (Platform, Resources, Company)
  - Social media links and legal information
  - Professional CRM industry branding

### Platform Features Completed
- ✅ Contact Us page with professional contact form and FAQ section
- ✅ User profile system with complete edit/save functionality
- ✅ Enhanced Jobs page with detailed job posting form for recruiters
- ✅ Updated navigation with Contact link in main menu and mobile dropdown
- ✅ Backend API routes for profile management
- ✅ Loading states implemented to prevent 404 errors
- ✅ Footer integration across all platform pages
- ✅ **Public Home Page**: Restructured to show all published blogs without login requirement
- ✅ **Dashboard for Authenticated Users**: Platform overview moved to dedicated dashboard
- ✅ **Enhanced Admin Panel**: Added tabs for pending, all posts, and published content with approval workflow
- ✅ **User Profile Viewing**: Public user profile pages showing basic info and user's published posts
- ✅ **Improved Routing**: Public vs authenticated route handling with proper access control
- ✅ **Complete News Management System**: Full CRUD operations with admin approval workflow
- ✅ **News Submission for All Users**: Regular users can submit news requiring super admin approval
- ✅ **Industry News Page**: Public display of approved and published news articles
- ✅ **News Admin Panel**: Dedicated tabs for pending news approval and published news management

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Routing**: Wouter for client-side routing with a simple Switch/Route pattern
- **State Management**: TanStack Query (React Query) for server state management and API data fetching
- **Form Handling**: React Hook Form with Zod validation for type-safe form validation

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Authentication**: Replit Auth with OpenID Connect (OIDC) integration
- **Session Management**: Express sessions with PostgreSQL session store using connect-pg-simple

### Database Design
- **Users Table**: Stores user profiles with admin flags, required for Replit Auth
- **Posts Table**: Main content with title, slug, content, metadata, and relationships
- **Categories Table**: Organizes posts into topic-based categories
- **Comments Table**: Threaded comments system with parent-child relationships
- **Ratings Table**: User ratings for posts with composite primary keys
- **Sessions Table**: Required session storage for Replit Auth
- **News Table**: Industry news articles with approval workflow status, featured flags, and external source tracking
- **Jobs Table**: Job listings for CRM positions with recruiter relationships
- **Job Applications Table**: Application tracking with status management
- **User Profiles Table**: Extended profile information for job seekers and recruiters
- **Saved Jobs Table**: User bookmarking system for job opportunities

### Authentication & Authorization
- **Provider**: Replit Auth using OpenID Connect protocol
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **Access Control**: Role-based access with admin privileges for category management
- **Security**: HTTPS-only cookies, session-based authentication

### API Architecture
- **Pattern**: RESTful API with Express.js routes
- **Validation**: Zod schemas for request validation and type safety
- **Error Handling**: Centralized error middleware with structured error responses
- **Middleware**: Request logging, JSON parsing, authentication guards

### Development Environment
- **Build System**: Vite for frontend development with React plugin
- **Development Server**: Express server with Vite middleware integration
- **Database Migrations**: Drizzle Kit for schema management and migrations
- **Type Safety**: Shared TypeScript types between frontend and backend

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Database Driver**: @neondatabase/serverless for optimized connections

### Authentication Services
- **Replit Auth**: OAuth 2.0 / OpenID Connect authentication provider
- **Session Store**: PostgreSQL session persistence with connect-pg-simple

### UI Component Libraries
- **Radix UI**: Headless UI primitives for accessibility and behavior
- **Shadcn/ui**: Pre-built component library with consistent design system
- **Tailwind CSS**: Utility-first CSS framework for styling
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **TypeScript**: Type safety across the full stack
- **Vite**: Fast development server and build tool
- **ESBuild**: Production bundling for server-side code
- **Drizzle Kit**: Database schema management and migration tools

### Runtime Dependencies
- **TanStack Query**: Data fetching and caching for React applications
- **Date-fns**: Date manipulation and formatting utilities
- **Class Variance Authority**: Type-safe CSS class variants
- **CLSX**: Conditional CSS class composition utility