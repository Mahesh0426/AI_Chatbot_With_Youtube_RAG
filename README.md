# 🤖 AI Chatbot with YouTube RAG Agent

## 📌 Project Overview

This project is an AI chatbot powered by a YouTube video Retrieval-Augmented Generation (RAG) agent. It leverages multiple technologies, libraries, and SDKs to deliver intelligent conversational capabilities based on video content.

## 🛠️ Technologies Used

- **Node.js**: JavaScript runtime environment for building scalable server-side applications.
- **Express.js**: Web framework for handling routing and middleware.
- **Nodemon**: Development utility that auto-restarts the server on file changes.
- **dotenv**: Loads environment variables from a `.env` file.
- **langchain**: Framework for building chatbots and agents.
  - `@langchain/anthropic`: Integrates Anthropic API for generating human-like responses.
  - `@langchain/classic`: Provides classic tools for agent construction.
  - `@langchain/openai`: Enables OpenAI model and embedding support.
  - `@langchain/textsplitters`: Splits text into manageable chunks.
  - `@langchain/core`: Core utilities for documents, embeddings, and vector operations.
- **MemoryVectorStore**: In-memory vector store for fast retrieval.
- **OpenAIEmbeddings**: Embedding generator using OpenAI's API.

## 📁 Project Structure

```
AI_CHAT_WITH_YOUTUBE
server
├── agent.js
├── .node_modules
├── .gitignore
├── package-lock.json
├── package.json
├── README.md
├── .env.sample
└── .env

```

## 🚀 How to Clone and Run the Project

### 1. Clone the repository

```bash
git clone https://github.com/Mahesh0426/AI_Chatbot_With_Youtube_RAG.git
```

2. Install dependencies

```bash
cd server
npm install
```

3. Set up environment variables
   Create a .env file in the root directory and add:

```env
ANTHROPIC_API_KEY=YOUR_ANTHROPIC_API_KEY
OPENAI_API_KEY=YOUR_OPENAI_API_KEY
```

4. Start the server

```bash
npm run dev
```
