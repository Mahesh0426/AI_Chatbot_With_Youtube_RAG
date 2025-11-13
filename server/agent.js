import "dotenv/config";
import { ChatAnthropic } from "@langchain/anthropic";
import { createAgent } from "langchain";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Document } from "@langchain/core/documents";
import { OpenAIEmbeddings } from "@langchain/openai";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";

import data from "../data.js";

const video1 = data[0];

//get the transrict from video
const docs = [
  new Document({
    pageContent: video1.transcript,
    metadata: { video_id: video1.video_id },
  }),
];

//1: split the video into chunks
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200,
});
const chunks = await splitter.splitDocuments(docs);
// console.log("chunks:", chunks);

//2: embeding the chunks in vectors
const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY,
  batchSize: 512, // Default value if omitted is 512. Max is 2048
  model: "text-embedding-3-large",
});

//store vector into memmory
const vectorStore = new MemoryVectorStore(embeddings);
await vectorStore.addDocuments(chunks);

//retriev the relevant chunks
const retriever = await vectorStore.similaritySearch(
  "who launch the langchain and When ?",
  3
);
console.log("retriever:", retriever);

//  ChatAnthropic class from langchain
const llm = new ChatAnthropic({
  //   model: "claude-3.5-sonnet-20240620",
  model: "claude-3-haiku-20240307",
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// Create an agent using langchain
const agent = createAgent({
  model: llm,
  tools: [],
});

const response = await agent.invoke({
  messages: [
    {
      role: "user",
      content: "Write a haiku about the color red.",
    },
  ],
});

// console.log(response.messages[1].content);
// console.log(response.messages.at(-1)?.content);
