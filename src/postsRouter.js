import express from "express";
import { getData } from "./cache.js";

const router = express.Router();

// GET /api/posts  -> supports ?userId=<id>&search=<term>
router.get("/", (req, res, next) => {
  try {
    const { userId, search } = req.query; // extract query params
    const { posts } = getData(); // get posts from cache

    // If cache is empty
    if (!posts) {
      return res
        .status(503)
        .json({ error: "Cache is empty. Please refresh first." });
    }

    let result = posts;

    // Filter by userId if provided
    if (userId) {
      const uid = Number(userId); // convert to number

      // validate userId
      if (Number.isNaN(uid)) {
        return res.status(400).json({ error: "userId must be a number" });
      }
      result = result.filter((p) => p.userId === uid); // filter posts by userId
    }

    // Filter by search term if provided
    if (search) {
      const s = String(search).toLowerCase(); // convert to lowercase for case-insensitive search

      // filter posts where title or body includes the search term
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(s) || p.body.toLowerCase().includes(s)
      );
    }

    // Return filtered posts and count
    res.json({
      count: result.length,
      items: result,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/posts/:id  -> includes author info
router.get("/:id", (req, res, next) => {
  try {
    const postId = Number(req.params.id); // extract and convert post ID to number

    // validate postId
    if (Number.isNaN(postId)) {
      return res.status(400).json({ error: "Post ID must be a number" });
    }

    const { posts, users } = getData(); // get posts and users from cache

    // If cache is empty
    if (!posts || !users) {
      return res
        .status(503)
        .json({ error: "Cache is empty. Please refresh first." });
    }

    const post = posts.find((p) => p.id === postId); // find post by ID

    // If post not found
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    // Find author of the post
    const author = users.find((u) => u.id === post.userId) || null;

    // Return post along with author info
    res.json({
      post,
      author,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
