# ArtCraft Studio - E-commerce Platform

## Overview

ArtCraft Studio is a full-stack e-commerce platform built for selling handmade art and craft products. The application features a React frontend with TypeScript, an Express.js backend, and PostgreSQL database with Drizzle ORM. The platform supports both physical and digital products, includes shopping cart functionality, Stripe payment integration, and an admin interface for product management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite as the build tool
- **UI Components**: Radix UI primitives with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **State Management**: TanStack Query for server state management and React hooks for local state
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod schema validation

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL session store
- **File Upload**: Multer middleware for handling product image uploads
- **API Design**: RESTful API endpoints for products, categories, cart, and orders
- **Error Handling**: Centralized error handling middleware

### Database Schema Design
- **Products**: Support for both physical and digital products with images, stock tracking, and artist attribution
- **Categories**: Product categorization system
- **Cart**: Session-based shopping cart with quantity management
- **Orders**: Order tracking with payment integration and status management
- **Order Items**: Junction table for order-product relationships

### Authentication & Authorization
- **Session-based Authentication**: Uses express-session with PostgreSQL store
- **Admin Interface**: Toggle-based admin view for product management
- **Session Persistence**: Cart items persist across sessions using session IDs

### Development & Build Setup
- **Development**: Vite dev server with HMR and Express backend
- **Production Build**: Vite builds static assets, esbuild bundles server code
- **Database Migrations**: Drizzle Kit for schema management and migrations
- **Type Safety**: Shared TypeScript schemas between frontend and backend

## External Dependencies

### Payment Processing
- **Stripe**: Complete payment processing with Stripe Elements for secure checkout
- **Payment Methods**: Supports card payments with payment intent workflow
- **Webhooks**: Payment success handling and order confirmation

### Database & Storage
- **Neon Database**: Serverless PostgreSQL hosting (@neondatabase/serverless)
- **File Storage**: Local file system for product images with multer upload handling
- **Session Store**: PostgreSQL-backed session storage (connect-pg-simple)

### UI & Styling
- **Radix UI**: Comprehensive primitive components for accessible UI
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide Icons**: Consistent icon set throughout the application
- **Google Fonts**: Custom typography with font loading optimization

### Development Tools
- **Replit Integration**: Development banner, cartographer, and error overlay plugins
- **TypeScript**: Full type safety across frontend, backend, and shared schemas
- **ESBuild**: Fast production bundling for server-side code
- **PostCSS**: CSS processing with Tailwind and Autoprefixer