import fs from "fs";
import path, { dirname } from "path";
import { fileURLToPath } from "url";

// Determine the cache file path
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const CACHE_PATH = path.join(__dirname, "..", "cache.json");

// In-memory cache structure
let cache = {
  posts: null,
  users: null,
  lastUpdated: null,
};

// Load cache from file if it exists
function loadCacheFromFile() {
  if (fs.existsSync(CACHE_PATH)) {
    try {
      const raw = fs.readFileSync(CACHE_PATH, "utf-8"); // read file content
      const parsed = JSON.parse(raw); // parse JSON content
      cache = parsed; // load into in-memory cache
      console.log("[cache] Loaded cache from file");
    } catch (err) {
      console.error("[cache] Failed to read cache file:", err.message);
    }
  }
}

// Save current cache to file
function saveCacheToFile() {
  try {
    fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 2), "utf-8"); // write JSON to file
    console.log("[cache] Cache saved to file");
  } catch (err) {
    console.error("[cache] Failed to write cache file:", err.message);
  }
}

// Update in-memory cache and persist to file
function setData({ posts, users }) {
  if (posts) cache.posts = posts;
  if (users) cache.users = users;
  cache.lastUpdated = new Date().toISOString();
  saveCacheToFile();
}

// Retrieve current in-memory cache data
function getData() {
  return cache;
}

// Initialize cache by loading from file at startup
loadCacheFromFile();

export { setData, getData };
