import express from "express";
import { getData } from "./cache.js";

const router = express.Router();

// GET /api/users
router.get("/", (req, res, next) => {
  try {
    const { users } = getData(); // get users from cache

    // If cache is empty
    if (!users) {
      return res
        .status(503)
        .json({ error: "Cache is empty. Please refresh first." });
    }

    // Return users and count
    res.json({
      count: users.length,
      items: users,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:id
router.get("/:id", (req, res, next) => {
  try {
    const userId = Number(req.params.id); // extract and convert user ID to number

    // validate userId
    if (Number.isNaN(userId)) {
      return res.status(400).json({ error: "User ID must be a number" });
    }

    const { users, posts } = getData(); // get users and posts from cache

    // If cache is empty
    if (!users) {
      return res
        .status(503)
        .json({ error: "Cache is empty. Please refresh first." });
    }

    // Find user by ID
    const user = users.find((u) => u.id === userId);

    // If user not found
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Get posts authored by the user
    const userPosts = Array.isArray(posts)
      ? posts.filter((p) => p.userId === userId)
      : [];

    // Return user info along with their posts
    res.json({
      user,
      posts: userPosts,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
