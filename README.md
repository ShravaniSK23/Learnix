# Learnix

Learnix is a learning platform built with Next.js 14. It uses the App Router, TypeScript, Tailwind CSS, and MongoDB (via Mongoose) to deliver a modern, type-safe full-stack experience.

## Prerequisites

- [Node.js](https://nodejs.org/) 18.17 or later
- [npm](https://www.npmjs.com/) (included with Node.js)
- A [MongoDB](https://www.mongodb.com/) database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

## Installation and Local Setup

Follow these step-by-step instructions to get Learnix running locally:

### 1. Clone the Repository
Clone the repository and navigate into the project directory:
```bash
git clone <repository-url>
cd Learnix
```

### 2. Install Dependencies
Run the install command to set up all project dependencies:
```bash
npm install
```

### 3. Environment Variables Setup
Copy the example environment file to create your local configuration:
```bash
# On Linux/macOS
cp .env.local.example .env.local

# On Windows (PowerShell)
Copy-Item .env.local.example .env.local
```

Now, open `.env.local` and configure the following required environment variables:

| Variable | Description / How to Obtain |
| :--- | :--- |
| `MONGODB_URI` | The connection string for your MongoDB database. You can host it locally by installing MongoDB Community Server, or in the cloud using a free cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas). |
| `GROQ_API_KEY` | The API key for Groq AI inference. You can generate one from the [Groq Console API Keys](https://console.groq.com/keys) after signing up. |
| `YOUTUBE_API_KEY` | Google YouTube Data API v3 key. Create a project in the [Google Cloud Console](https://console.cloud.google.com/), enable the **YouTube Data API v3**, and create an API Key under the **Credentials** page. |
| `NEXTAUTH_SECRET` | A random, secure string used by NextAuth to sign and encrypt session tokens. You can generate one in your terminal by running `openssl rand -base64 32`. |
| `NEXTAUTH_URL` | The canonical base URL of your website/application. For local development, set this to `http://localhost:3000`. |

*Note: `.env.local` is gitignored and should never be committed to source control.*

### 4. Run the Development Server
Start the Next.js local development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your web browser to access the application.

### Other Commands
- **Production Build:** `npm run build`
- **Run Production Server:** `npm run start`
- **Linter:** `npm run lint`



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
- AI-powered learning assistance with Groq
- Course creation and progress tracking
- Personalized learning recommendations

