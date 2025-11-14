import "dotenv/config";
import { ChatAnthropic } from "@langchain/anthropic";
import { createAgent, tool } from "langchain";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Document } from "@langchain/core/documents";
import { OpenAIEmbeddings } from "@langchain/openai";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import * as z from "zod";

import data from "../data.js";

const video1 = data[0];

//1: load data
const docs = [
  new Document({
    pageContent: video1.transcript,
    metadata: { video_id: video1.video_id, source: video1.url },
  }),
];

//2: split the video into chunks
const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 1000,
  chunkOverlap: 200,
});
const chunks = await splitter.splitDocuments(docs);
// console.log("chunks:", chunks);

//3: embeding the chunks in vectors
const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY,
  batchSize: 512, // Default value if omitted is 512. Max is 2048
  model: "text-embedding-3-large",
});

//4:store vector into memmory
const vectorStore = new MemoryVectorStore(embeddings);
await vectorStore.addDocuments(chunks);

// create tool for agent using langchain
const retrievalTool = tool(
  async ({ query }) => {
    console.log("Retrieving docs for query:--------------------------");
    console.log(query);

    // retrieve chunks from vector store
    const retrievedDocs = await vectorStore.similaritySearch(query, 3);

    // merge them together
    const serializedDocs = retrievedDocs
      .map((doc) => doc.pageContent)
      .join("\n\n");

    return serializedDocs;
    //   const serialized = retrievedDocs
    //     .map(
    //       (doc) => `Source: ${doc.metadata.source}\nContent: ${doc.pageContent}`
    //     )
    //     .join("\n");

    //   console.log("serialized:", serialized);
    //   return [serialized, retrievedDocs];
  },

  {
    name: "retrieve",
    description:
      "Retrieve the most relevant chunks of text from the transcript of a youtube video.",
    schema: z.object({
      query: z.string().describe("The query to search for."),
    }),
  }
);

//  ChatAnthropic class from langchain
const llm = new ChatAnthropic({
  //   model: "claude-3.5-sonnet-20240620",
  model: "claude-3-haiku-20240307",
  apiKey: process.env.ANTHROPIC_API_KEY,
  // temperature: 0.7,
  maxTokens: 100,
});

const systemPrompt = `Answer in 1-2 sentences maximum. Extract only the key fact requested.
   Do not provide background information unless specifically asked.`;

// Create an agent using langchain
const agent = createAgent({
  model: llm,
  tools: [retrievalTool],
  systemPrompt: systemPrompt,
});

const response = await agent.invoke({
  messages: [
    {
      role: "user",
      content: "who is the founder of langchain when",
    },
  ],
});
// console.log(response);
console.log(response.messages.at(-1)?.content);
