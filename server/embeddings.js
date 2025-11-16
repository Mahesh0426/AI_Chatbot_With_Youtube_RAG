import "dotenv/config";
import { OpenAIEmbeddings } from "@langchain/openai";
import { Document } from "@langchain/core/documents";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PGVectorStore } from "@langchain/community/vectorstores/pgvector";

// STEP 1: CONFIGURE EMBEDDING MODEL
const embeddings = new OpenAIEmbeddings({
  apiKey: process.env.OPENAI_API_KEY,
  batchSize: 512, // Default value if omitted is 512. Max is 2048
  model: "text-embedding-3-large",
});

// STEP 2: INITIALIZE VECTOR STORE
export const vectorStore = await PGVectorStore.initialize(embeddings, {
  postgresConnectionOptions: {
    connectionString: process.env.DB_URL,
  },
  tableName: "transcript",
  columns: {
    idColumnName: "id",
    vectorColumnName: "vector",
    contentColumnName: "content",
    metadataColumnName: "metadata",
  },
  distanceStrategy: "cosine",
});

//RAG ingestion pipeline
export const addYTVideoToVectorStore = async (videoData) => {
  // STEP 3: LOAD DATA
  const docs = [
    new Document({
      pageContent: videoData.transcript,
      metadata: { video_id: videoData.video_id, source: videoData.url },
    }),
  ];

  // STEP 4: SPLIT DOCUMENT INTO CHUNKS
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 1000,
    chunkOverlap: 200,
  });
  const chunks = await splitter.splitDocuments(docs);

  // STEP 5: EMBED AND STORE CHUNKS
  await vectorStore.addDocuments(chunks);
};
