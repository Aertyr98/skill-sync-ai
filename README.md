# SkillSync AI 🚀

An AI-driven Candidate Matching Dashboard MVP built with **Next.js**, **Tailwind CSS**, and the **Vercel AI SDK**.

This application demonstrates how Large Language Models (LLMs) can be integrated into enterprise workflows to automate complex analytical tasks—such as matching software engineering candidates against job descriptions using strict, structured JSON outputs.

## 🧠 Core Architecture & Patterns

The project is structured using Domain-Driven Design (DDD) principles to ensure scalability and separation of concerns:

* **`src/core/`**: Contains domain interfaces (`ICandidate`, `IJobDescription`) and Mock Databases.
* **`src/infrastructure/`**: Contains the AI Connector layer. It uses the **Strategy Pattern** (`IAIService`), allowing the backend to hot-swap between `GeminiService` and `OpenAIService` without breaking business logic.
* **`src/app/api/`**: The Application layer (Next.js App Router). A secure backend endpoint that prevents API keys from leaking to the client.
* **`src/hooks/`**: Custom React hooks (`useMatchAnalysis.ts`) to keep the Presentation Layer (UI) clean and stateless.

## 🛠️ Tech Stack

* **Framework:** Next.js 16 (App Router, Serverless API)
* **Styling:** Tailwind CSS (with Dark Mode support)
* **AI Integration:** Vercel AI SDK (`generateObject` with `zod` for strictly typed JSON schemas)
* **LLM Provider:** Google Gemini (`gemini-2.5-flash`)

## 🚀 Roadmap & Future Scaling (RAG Integration)

Currently, the application uses a mocked JSON dataset (`database.mock.ts`).
Because the architecture relies on abstraction interfaces, migrating to a **Retrieval-Augmented Generation (RAG)** pipeline is straightforward:

1.  Replace the Mock DB with a Vector Database (e.g., **Pinecone**).
2.  Implement a PDF parsing service (`pdf-parse`) to chunk and embed uploaded resumes.
3.  Implement a `VectorService` that performs semantic similarity search before passing the context to the LLM.

## ⚙️ Running Locally

1. Clone the repository.
2. Install dependencies: `npm install`
3. Create a `.env.local` file in the root directory and add your Google Gemini API key:
   ```env
   GOOGLE_GENERATIVE_AI_API_KEY=your_api_key_here