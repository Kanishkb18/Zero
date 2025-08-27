# Zero Mail - NextJS

A modern, AI-powered email client built with Next.js, NextAuth.js, Prisma, and tRPC. This project extracts and ports the core mailing functionality from the original Zero Mail project while migrating from Better Auth to NextAuth.js and from Drizzle ORM to Prisma.

## Features

- 🔐 **Authentication**: Google OAuth integration with NextAuth.js
- 📧 **Email Management**: Read, send, compose, reply to emails
- 📁 **Organization**: Archive, delete, star emails and threads
- 🔍 **Search**: Full-text search across emails
- 📱 **Responsive**: Works on desktop and mobile devices
- 🎨 **Modern UI**: Built with Tailwind CSS and Radix UI components
- ⚡ **Type-safe**: Full TypeScript support with tRPC

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Authentication**: NextAuth.js with Google OAuth
- **Database**: PostgreSQL with Prisma ORM
- **API**: tRPC for type-safe APIs
- **UI**: Tailwind CSS + Radix UI components
- **Email API**: Gmail API integration
- **State Management**: TanStack Query (React Query)

## Prerequisites

- Node.js 18+ 
- PostgreSQL database
- Google OAuth credentials (for Gmail integration)

## Setup Instructions

### 1. Clone and Install

```bash
cd zero-mail-nextjs
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/zero_mail"

# NextAuth.js
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# Google OAuth (for Gmail integration)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Optional: Additional AI/Email services
OPENAI_API_KEY="your-openai-api-key"
RESEND_API_KEY="your-resend-api-key"
```

### 3. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Gmail API
4. Create OAuth 2.0 credentials:
   - Application type: Web application
   - Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`
   - Copy the Client ID and Client Secret to your `.env.local`

### 4. Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Optional: Run Prisma Studio to view data
npm run db:studio
```

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
zero-mail-nextjs/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   ├── mail/              # Mail application pages
│   │   └── layout.tsx         # Root layout
│   ├── components/            # React components
│   │   ├── mail/              # Mail-specific components
│   │   ├── providers/         # Context providers
│   │   └── ui/                # Reusable UI components
│   ├── lib/                   # Utility libraries
│   │   ├── auth.ts            # NextAuth configuration
│   │   ├── prisma.ts          # Prisma client
│   │   └── utils.ts           # Utility functions
│   └── server/                # tRPC server code
│       ├── routers/           # API route handlers
│       └── trpc.ts            # tRPC setup
├── prisma/
│   └── schema.prisma          # Database schema
└── public/                    # Static assets
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Run database migrations
- `npm run db:studio` - Open Prisma Studio

## Key Features Implemented

### Authentication
- Google OAuth login with Gmail scope access
- Automatic token refresh handling
- Session management with NextAuth.js

### Email Operations
- List emails by folder (inbox, sent, archive, etc.)
- Read individual email threads
- Send new emails with attachments
- Reply to emails
- Archive, delete, star emails
- Mark as read/unread
- Bulk operations

### User Interface
- Responsive mail client layout
- Email list with threading
- Email composition with rich text
- Sidebar navigation
- Toolbar with bulk actions

## Migration Notes

This project successfully migrates:

1. **Better Auth → NextAuth.js**: Complete authentication system migration
2. **Drizzle ORM → Prisma**: Database schema and query migration
3. **Monorepo → Standalone**: Extracted as independent Next.js application
4. **React Router → Next.js App Router**: Routing system migration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
- Check the [GitHub Issues](https://github.com/your-repo/issues)
- Review the [Next.js Documentation](https://nextjs.org/docs)
- Check [NextAuth.js Documentation](https://next-auth.js.org/)
- Review [Prisma Documentation](https://www.prisma.io/docs)
