# SkillSync AI 🚀 (Agentic Workflow Update)

A Candidate Matching Dashboard MVP built to demonstrate the integration of Large Language Models (LLMs) and Vector Databases using modern architectural patterns.

This project focuses on applying **Domain-Driven Design (DDD)** and strict **SOLID** principles to AI-assisted features, showcasing how Retrieval-Augmented Generation (RAG) and Agentic Tool Calling can be structured in a maintainable, scalable way.

### 🎯 Manual RAG Dashboard
<img src="public/docs/dashboard.png" alt="SkillSync AI Dashboard" width="1000" />

### 🤖 Autonomous AI Agent Workspace
<img src="public/docs/ai-agent-chat.png" alt="SkillSync AI Agent" width="1000" />

---

## 🌟 Latest Features

* **Autonomous Agent Workspace:** Integrated a ReAct-based AI assistant using the Vercel AI SDK. The agent is capable of reasoning and executing a chain of strictly typed tools to independently find and evaluate candidates.
* **Interactive E2E Testing UI:** Embedded a visual test runner directly into the chat interface. Users can trigger predefined Edge Case and Validation prompts to observe the agent's reasoning, vector search fallbacks, and guardrail protections in real-time.
* **Prompt Registry (AI SDLC):** Decoupled system prompts from business logic via an O(1) Hash Table registry, allowing for independent versioning and testing of LLM instructions.
* **Safe Concurrency:** Implemented non-blocking batch evaluations using `Promise.allSettled` to protect the Node.js Event Loop during heavy LLM scoring tasks.
* **Resilient Observability:** Replaced standard console logs with asynchronous `pino` logging and added graceful degradation fallbacks for Vector DB network drops.
* 
---

## 🧠 Core Architecture & Patterns

The project intentionally avoids tightly coupling the application to specific AI or Database providers.

* **`src/core/` (Domain Layer)**: Contains abstract domain interfaces (`ICandidate`, `IJobRepository`, `IAgentSkill`) and custom strongly-typed exceptions.
* **`src/infrastructure/` (Infrastructure Layer)**: Utilizes the **Strategy Pattern** via a Dependency Injection (DI) container. The backend can hot-swap between `GeminiModelProvider` and `OpenAIModelProvider`, or switch from Mock JSON data to a real database without altering core business logic.
* **`src/app/api/` (Application Layer)**: Next.js App Router endpoints act as Anti-Corruption Layers, mapping raw external requests into strict domain contracts.
* **`src/features/` (Presentation Layer)**: Feature-sliced UI components and custom React hooks managing state, LocalStorage hydration, and API communication.

## 🛠️ Tech Stack

* **Framework:** Next.js 16 (App Router, Serverless API)
* **Styling:** Tailwind CSS, `lucide-react`
* **AI Integration:** Vercel AI SDK (`streamText`, `generateText` with `zod` for strictly typed schemas)
* **LLM Provider:** Google Gemini (`gemini-2.5-flash` for reasoning, `gemini-embedding-001` for vectorization)
* **Vector Database:** Pinecone (Serverless)
* **Observability:** Pino Logger

## 🔍 RAG Implementation & Synchronization

The application features a fully functional **Retrieval-Augmented Generation** pipeline:

1. **State Management**: You can toggle between Standard (Mock) Matching and RAG Auto-Match in the UI. State is preserved in `localStorage`.
2. **Dynamic Seeding**: If you want to add new candidates or jobs locally, simply update the `database.mock.ts` file and click the **"Sync Vector DB"** button in the dashboard. This triggers the `/api/seed` endpoint, which generates embeddings for the new data and upserts them into Pinecone sequentially.
3. *(Note: In the live demo, the candidate list remains standard to prevent public overwrite conflicts).*

## 🚀 Future Roadmap

* **PDF Parsing Pipeline**: Integrate `pdf-parse` or similar libraries to dynamically extract, chunk, and embed uploaded resume files directly into the Vector DB, replacing the need for mocked JSON data.
* **Message Broker (Kafka/BullMQ)**: Transition the concurrent batch evaluation to a background queue system to handle massive loads without risking API timeouts.

## ⚙️ Running Locally

1. Clone the repository.
2. Install dependencies: `npm install`
3. Create a `.env.local` file in the root directory and add your API keys:
   ```env
   GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key_here
   PINECONE_API_KEY=your_pinecone_api_key_here
   PINECONE_INDEX_NAME=skillsync