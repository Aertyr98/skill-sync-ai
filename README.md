# SkillSync AI 🚀

An AI-driven Candidate Matching Dashboard MVP built with **Next.js**, **Tailwind CSS**, and the modern **Vercel AI SDK
**.

<img src="public/docs/dashboard.png" alt="SkillSync AI Dashboard" width="1000" />

This application demonstrates how Large Language Models (LLMs) and Vector Databases can be integrated into enterprise
workflows to automate complex analytical tasks—such as matching software engineering candidates against job descriptions
using **Retrieval-Augmented Generation (RAG)** and strict, structured JSON outputs.

## 🧠 Core Architecture & Patterns

The project is structured using Domain-Driven Design (DDD) principles to ensure scalability and separation of concerns:

* **`src/core/` (Domain Layer)**: Contains domain interfaces (`ICandidate`, `IJobDescription`) and Mock Databases.
* **`src/infrastructure/` (Infrastructure Layer)**: Contains the AI Connector and Vector DB implementations. It uses the
  **Strategy Pattern** (`IAIService`), allowing the backend to hot-swap between `GeminiService` and `OpenAIService`
  without breaking business logic.
* **`src/app/api/` (Application Layer)**: The Next.js App Router endpoints. A secure backend environment that prevents
  API keys from leaking to the client.
* **`src/hooks/` & `src/app/page.tsx` (Presentation Layer)**: Custom React hooks manage state, LocalStorage hydration,
  and API communication, keeping the UI components clean and focused on rendering. Features a seamless Splash Screen to
  prevent hydration mismatches.

## 🛠️ Tech Stack

* **Framework:** Next.js 16 (App Router, Serverless API)
* **Styling:** Tailwind CSS (Dark Mode, Custom Scrollbars)
* **AI Integration:** Vercel AI SDK v6 (`generateText` with `zod` for strictly typed JSON schemas)
* **LLM Provider:** Google Gemini (`gemini-2.5-flash` for analysis, `gemini-embedding-001` for vectorization)
* **Vector Database:** Pinecone (Serverless)

## 🔍 RAG Implementation & Synchronization

The application features a fully functional **Retrieval-Augmented Generation** pipeline:

1. **State Management**: You can toggle between Standard (Mock) Matching and RAG Auto-Match in the UI. State is
   preserved in `localStorage`.
2. **Dynamic Seeding**: If you want to add new candidates or jobs locally, simply update the `database.mock.ts` file and
   click the **"Sync Vector DB"** button in the dashboard. This triggers the `/api/seed` endpoint, which generates
   embeddings for the new data and upserts them into Pinecone.
3. *(Note: In the live demo, the candidate list remains standard to prevent public overwrite conflicts).*

## 🚀 Future Roadmap

* **PDF Parsing Pipeline**: Integrate `pdf-parse` or similar libraries to dynamically extract, chunk, and embed uploaded
  resume files directly into the Vector DB, replacing the need for mocked JSON data.
* **Event-Driven Sync**: Shift from manual UI-triggered synchronization to webhook-based syncing (e.g., automatically
  updating Pinecone when an ATS database record changes).

## ⚙️ Running Locally

1. Clone the repository.
2. Install dependencies: `npm install`
3. Create a `.env.local` file in the root directory and add your API keys:
   ```env
   GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key_here
   PINECONE_API_KEY=your_pinecone_api_key_here
   PINECONE_INDEX_NAME=skillsync