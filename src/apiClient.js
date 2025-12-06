import axios from "axios";
import { setData } from "./cache.js";
import dotenv from "dotenv";

dotenv.config();

// External API URLs and timeout configuration
const POSTS_URL =
  process.env.POSTS_URL || "https://jsonplaceholder.typicode.com/posts";
const USERS_URL =
  process.env.USERS_URL || "https://jsonplaceholder.typicode.com/users";
const REQUEST_TIMEOUT = Number(process.env.REQUEST_TIMEOUT_MS || 5000);

// Fetch data from external API with timeout and error handling
async function fetchFromApi(url) {
  try {
    const response = await axios.get(url, { timeout: REQUEST_TIMEOUT });

    // Validate response structure
    if (!response || !response.data) {
      throw new Error("Invalid response structure from API");
    }

    // Return the data from the response
    return response.data;
  } catch (err) {
    // Handle different error scenarios
    if (err.code === "ECONNABORTED") {
      throw new Error("Request to external API timed out");
    }
    if (err.response) {
      throw new Error(`External API returned status ${err.response.status}`);
    }
    throw new Error("Network error while calling external API");
  }
}

// Refresh cache by fetching posts and users from external APIs
async function refreshCache() {
  // Fetch posts and users concurrently
  const [posts, users] = await Promise.all([
    fetchFromApi(POSTS_URL),
    fetchFromApi(USERS_URL),
  ]);

  // Validate that both posts and users are arrays
  if (!Array.isArray(posts) || !Array.isArray(users)) {
    throw new Error("API did not return expected array data");
  }

  // update cache with fetched data
  setData({ posts, users });

  // Return counts of posts and users
  return { postsCount: posts.length, usersCount: users.length };
}

export { refreshCache };
