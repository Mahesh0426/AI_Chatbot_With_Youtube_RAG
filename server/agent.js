import "dotenv/config";
import { ChatAnthropic } from "@langchain/anthropic";
import { createAgent, tool } from "langchain";
import { z } from "zod";
import { MemorySaver } from "@langchain/langgraph";
import { addYTVideoToVectorStore, vectorStore } from "./embeddings.js";
import data from "./data.js";
import { triggerYoutubeVideoScrape } from "./brightdata.js";

const video1 = data[0];
// await addYTVideoToVectorStore(video1);

//youtube scrape tool
const youtubeScrapeTool = tool(
  async ({ url }) => {
    console.log(`🛠️Triggering YT video scrape Tool , url: ${url}`);

    const snapshotId = await triggerYoutubeVideoScrape(url);
    return snapshotId;
  },
  {
    name: "triggerYoutubeVideoScrape",
    description: `
    Trigger the scraping of a youtube video using the url.
    The tool start a scraping job, that usually takes around 7 seconds
    The tool will return a snapshot/job id, that can be used to check the status of the scraping job
    Before calling this tool, make sure that it is not already in the vector store
  `,
    schema: z.object({
      url: z.string().describe("The url of the youtube video to scrape."),
    }),
  }
);

// retrieve transcript tool
const retrievalTool = tool(
  async ({ query, video_id }, { configurable: {} }) => {
    console.log("🛠️Retrive tool:-------------------------");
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
      video_id: z.string().describe("The id of the video to retrieve from."),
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
  tools: [retrievalTool, youtubeScrapeTool],
  // systemPrompt: systemPrompt,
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
