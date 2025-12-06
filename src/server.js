// Import necessary modules and routers
import express from "express";
import postsRouter from "./postsRouter.js";
import usersRouter from "./usersRouter.js";
import { refreshCache } from "./apiClient.js";
import { getData } from "./cache.js";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Health check endpoint
app.get("/health", (req, res) => {
  // Return basic health status and cache timestamp
  const { lastUpdated } = getData();
  res.json({
    status: "ok",
    lastUpdated: lastUpdated || null,
  });
});

// Refresh cache from external API
app.post("/api/refresh", async (req, res, next) => {
  try {
    const result = await refreshCache();
    res.json({
      message: "Cache refreshed successfully",
      ...result,
    });
  } catch (err) {
    next(err);
  }
});

// Mount routers for posts and users
app.use("/api/posts", postsRouter);
app.use("/api/users", usersRouter);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("[error]", err.stack || err.message);
  const payload = { error: "Internal server error" };

  // Include error details in non-production environments
  if (process.env.NODE_ENV !== "production") {
    payload.details = err.message;
  }
  res.status(500).json(payload);
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
