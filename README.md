# Learnix

Learnix is a learning platform built with Next.js 14. It uses the App Router, TypeScript, Tailwind CSS, and MongoDB (via Mongoose) to deliver a modern, type-safe full-stack experience.

## Prerequisites

- [Node.js](https://nodejs.org/) 18.17 or later
- [npm](https://www.npmjs.com/) (included with Node.js)
- A [MongoDB](https://www.mongodb.com/) database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

## Installation

1. Clone the repository and navigate into the project directory:

   ```bash
   git clone <repository-url>
   cd Learnix
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

## Environment Variable Setup

1. Copy the example environment file:

   ```bash
   cp .env.local.example .env.local
   ```

   On Windows (PowerShell):

   ```powershell
   Copy-Item .env.local.example .env.local
   ```

2. Fill in the values in `.env.local`:

   | Variable           | Description                                      |
   | ------------------ | ------------------------------------------------ |
   | `MONGODB_URI`      | MongoDB connection string                        |
   | `YOUTUBE_API_KEY`  | YouTube Data API key for video content           |
   | `GEMINI_API_KEY`   | Google Gemini API key for AI features            |
   | `NEXTAUTH_SECRET`  | Secret used to sign NextAuth.js session tokens   |

   `.env.local` is gitignored and should never be committed.

## Running the Development Server

Start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

Other useful commands:

```bash
npm run build   # Production build
npm run start   # Run production server
npm run lint    # Run ESLint
```

## Project Structure

```
/app          # Next.js App Router pages and layouts
/components   # Reusable React components
/lib          # Shared utilities (e.g. database connection)
/models       # Mongoose schemas and models
/types        # Shared TypeScript type definitions
```

## Planned Features

- User authentication and session management
- YouTube video integration for course content
- AI-powered learning assistance with Gemini
- Course creation and progress tracking
- Personalized learning recommendations
