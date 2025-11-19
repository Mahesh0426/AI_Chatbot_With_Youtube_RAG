import express from "express";
import cors from "cors";
import "dotenv/config";
import morgan from "morgan";
import { agent } from "./agent.js";
import { addYTVideoToVectorStore } from "./embeddings.js";

const app = express();
const PORT = process.env.PORT || 8000;

// CORS configuration - UPDATED
const corsOptions = {
  origin: [
    "http://localhost:5173",
    "http://localhost:5174",
    "https://purple-coloured-alpaca.app.genez.io",
  ],
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: false,
};

//middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: "200mb" }));
app.use(morgan("dev"));

// Routes
app.get("/", (req, res) => {
  res.send("Hello  node backend server");
});

app.post("/generate", async (req, res) => {
  const { query, video_id, thread_id } = req.body;

  if (!query || !video_id || !thread_id) {
    return res.status(400).json({
      error:
        "Missing required fields: query, video_id, and thread_id are required",
    });
  }
  // console.log("log", query);
  try {
    const response = await agent.invoke(
      {
        messages: [
          {
            role: "user",
            content: query,
          },
        ],
      },
      { configurable: { thread_id, video_id } }
    );

    const agentResponse = response.messages.at(-1)?.content;
    console.log("Agent Response:", agentResponse);

    if (!agentResponse) {
      return res.status(500).json({ error: "No response from agent" });
    }
    res.json({
      response: agentResponse,
      thread_id,
      video_id,
    });
    // res.send(agentResponse);
  } catch (error) {
    console.error("Error invoking agent:", error);
    res.status(500).send("An error occurred while processing your request.");
  }
});

//webhook
app.post("/webhook", async (req, res) => {
  console.log("req:", req.body);

  await Promise.all(
    req.body.map(async (video) => {
      addYTVideoToVectorStore(video);
    })
  );
  res.send("ok");
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// Only start server if not in serverless environment
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, (error) => {
    return !error
      ? console.log(`server is running at http://localhost:${PORT}`)
      : console.log(error);
  });
}

export default app;
//server listen
// app.listen(PORT, (error) => {
//   return !error
//     ? console.log(`server is running at http://localhost:${PORT}`)
//     : console.log(error);
// });

//test this qpi endpoints

// curl -X POST http://localhost:8000/generate \
// -H "Content-Type: application/json" \
// -d '{
//   "query": "provide short  summary of this transcript",
//   "video_id": "1bUy-1hGZpI",
//  "thread_id": 1
// }'
