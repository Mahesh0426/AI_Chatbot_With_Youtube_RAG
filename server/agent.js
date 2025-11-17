import "dotenv/config";
import { ChatAnthropic } from "@langchain/anthropic";
import { createAgent, tool } from "langchain";
import { z } from "zod";
import { MemorySaver } from "@langchain/langgraph";
import { addYTVideoToVectorStore, vectorStore } from "./embeddings.js";

import data from "../data.js";

const video1 = data[0];
// await addYTVideoToVectorStore(video1);

// create tool for agent using langchain
const retrievalTool = tool(
  async ({ query }, { configurable: { video_id } }) => {
    console.log("Retrieving docs for query:--------------------------");
    console.log(query);
    console.log(video_id);

    // retrieve chunks from vector store
    const retrievedDocs = await vectorStore.similaritySearch(query, 3, {
      video_id,
    });

    // merge them together
    const serializedDocs = retrievedDocs
      .map((doc) => doc.pageContent)
      .join("\n\n");

    return serializedDocs;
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

// ChatModel of Anthropic
const llm = new ChatAnthropic({
  //   model: "claude-3.5-sonnet-20240620",
  model: "claude-3-haiku-20240307",
  apiKey: process.env.ANTHROPIC_API_KEY,
  // temperature: 0.7,
  // maxTokens: 100,
});

const systemPrompt = `You are an AI assistant who helps resolving user query based on the 
context available to you from a video transcript with source.
  
Provide the source of the information you are using to answer the question.
  example : [source: https://www.youtube.com/watch?v=1bUy-1hGZpI]

  Only answer based on the available context from file only.
  `;

// The checkpointer is for persisting memory
const checkpointer = new MemorySaver();

// Create an agent using langchain
export const agent = createAgent({
  model: llm,
  tools: [retrievalTool],
  systemPrompt: systemPrompt,
  checkpointer,
});

// const response = await agent.invoke(
//   {
//     messages: [
//       {
//         role: "user",
//         content: "provide short  summary of this transcript",
//       },
//     ],
//   },
//   { configurable: { thread_id: 1, video_id: "1bUy-1hGZpI" } }
// );

// const agentResponse = response.messages.at(-1)?.content;
// console.log(agentResponse);
