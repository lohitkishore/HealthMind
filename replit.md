# HealthAI Assistant - Medical Risk Analysis Platform

## Overview

HealthAI Assistant is a comprehensive healthcare AI platform that analyzes medical data to assess patient risk levels for chronic diseases. The application provides dual interfaces - a detailed Doctor View for clinical analysis and a simplified Patient View for accessible health summaries. It processes lab data (CSV) and clinical notes (TXT) using AI-powered analysis to generate risk assessments for chronic kidney disease (CKD), diabetes, and liver conditions.

## User Preferences

Preferred communication style: Simple, everyday language.
UI preferences: Single view toggle (not duplicate), collapsible alerts to avoid interference when reviewing patient data.
Risk trend arrows: Red for increasing risk (↗), green for decreasing risk (↘) - correctly implemented.
Professional formatting: Proper grammar for time displays (1 month vs 1 months), contained chart grid lines.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Tailwind CSS with shadcn/ui component library for consistent design
- **State Management**: TanStack Query for server state management and data fetching
- **Routing**: Wouter for lightweight client-side routing
- **Charts**: Chart.js with react-chartjs-2 for data visualization including radar charts, trend lines, and bar charts

### Backend Architecture
- **Runtime**: Node.js with Express.js web framework
- **Language**: TypeScript with ES modules
- **File Processing**: Multer for multipart form data handling with CSV parsing via csv-parse
- **API Design**: RESTful endpoints with centralized error handling middleware
- **Development**: Hot module replacement via Vite integration for seamless development experience

### Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Provider**: Neon Database (serverless PostgreSQL)
- **Schema**: Structured tables for users, analysis results with JSONB fields for flexible data storage
- **Development Storage**: In-memory storage implementation for development/testing
- **Migrations**: Drizzle Kit for database schema management

### Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **User Model**: Simple username/password authentication with hashed credentials
- **Authorization**: Role-based access control distinguishing between doctor and patient views

### Medical Analysis Engine
- **AI Analysis**: Mock GPT-4 analyzer service for extracting symptoms, risk indicators, and clinical reasoning
- **Risk Detection**: Logistic regression-based risk scoring for CKD, diabetes, and liver conditions with age-adjusted calculations
- **Predictive Modeling**: Time-to-event calculations for disease progression (Stage 4 CKD, dialysis need, HbA1c targets)
- **Correlation Analysis**: Statistical correlation matrix for biomarker relationships
- **Intervention Modeling**: Risk reduction calculations for blood pressure, diabetes control, weight loss, and medication compliance
- **File Processing**: Robust CSV parser with data validation for lab results and clinical notes preprocessing
- **Feature Importance**: Statistical analysis providing insights into which factors contribute most to risk assessment

### Data Visualization Components
- **Risk Cards**: Color-coded risk level indicators (LOW/MODERATE/HIGH) with progress bars
- **Radar Chart**: Multi-dimensional risk visualization across different health conditions
- **Annotated Trend Analysis**: Time-series charts with clinical threshold markers and risk change indicators
- **Lab Value Correlation Matrix**: Visual heatmap showing relationships between key biomarkers
- **Predictive Timeline**: Time-to-event predictions for disease progression
- **Intervention Impact Calculator**: Interactive "What-If" scenarios for treatment planning
- **Metabolic Syndrome Score**: Comprehensive metabolic health assessment
- **Feature Importance**: Bar charts displaying which medical factors most influence risk predictions

### UI/UX Design Patterns
- **Responsive Design**: Mobile-first approach with breakpoint-based layouts
- **Component Architecture**: Modular UI components with consistent design tokens
- **Navigation**: Horizontal top navbar with view switching between Doctor and Patient interfaces
- **Theme System**: CSS custom properties with light/dark mode support and medical-specific color palette
- **Accessibility**: WCAG-compliant components with proper ARIA labels and keyboard navigation

## External Dependencies

### Third-Party Services
- **Neon Database**: Serverless PostgreSQL hosting for production data storage
- **Replit Platform**: Development environment with integrated deployment and runtime error handling

### Key Libraries and Frameworks
- **UI Components**: Radix UI primitives for accessible, unstyled components
- **Data Visualization**: Chart.js ecosystem for medical data charts and graphs
- **Form Handling**: React Hook Form with Zod validation for type-safe form processing
- **Styling**: Tailwind CSS with class-variance-authority for component variants
- **Database**: Drizzle ORM with PostgreSQL driver for type-safe database operations
- **File Processing**: csv-parse for lab data parsing and multer for file upload handling
- **Development Tools**: Vite with TypeScript, ESLint configuration, and hot reload capabilities