import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

// Configure base URL and port
const PORT = process.env.PORT || 3000;
const BASE = `http://localhost:${PORT}`;

// Define endpoints to check with their validation logic
const endpoints = [
  {
    name: "health",
    method: "get",
    url: "/health",
    validate: (d) => d.status === "ok",
  },
  {
    name: "refresh",
    method: "post",
    url: "/api/refresh",
    validate: (d) =>
      typeof d.postsCount === "number" && typeof d.usersCount === "number",
  },
  {
    name: "list posts",
    method: "get",
    url: "/api/posts",
    validate: (d) => Array.isArray(d.items) && typeof d.count === "number",
  },
  {
    name: "post by id",
    method: "get",
    url: "/api/posts/1",
    validate: (d) => d.post && typeof d.post.id === "number",
  },
  {
    name: "posts filter",
    method: "get",
    url: "/api/posts?userId=1&search=qui",
    validate: (d) => Array.isArray(d.items),
  },
  {
    name: "list users",
    method: "get",
    url: "/api/users",
    validate: (d) => Array.isArray(d.items),
  },
  {
    name: "user by id",
    method: "get",
    url: "/api/users/1",
    validate: (d) => d.user && typeof d.user.id === "number",
  },
];

// Execute endpoint checks asynchronously
(async () => {
  console.log(`Checking endpoints against ${BASE}`);
  let failed = false; // track if any endpoint check fails

  // Iterate over each endpoint and perform the check
  for (const ep of endpoints) {
    const full = `${BASE}${ep.url}`; // construct full URL
    try {
      // make HTTP request
      const res = await axios.request({
        url: full,
        method: ep.method,
        timeout: 7000,
      });
      const okStatus = res.status >= 200 && res.status < 300; // check status code
      const body = res.data; // response body
      const validBody = ep.validate ? ep.validate(body) : true; // validate body

      // Log results based on validation
      if (okStatus && validBody) {
        console.log(`✔ ${ep.name} ${ep.method.toUpperCase()} ${ep.url}`);
      } else {
        console.error(
          `✖ ${ep.name} ${ep.method.toUpperCase()} ${
            ep.url
          } — invalid response shape`
        );
        console.error(
          "  status:",
          res.status,
          "body snapshot:",
          JSON.stringify(body).slice(0, 200)
        );
        failed = true; // mark as failed
      }
    } catch (err) {
      // Log error if request fails
      console.error(
        `✖ ${ep.name} ${ep.method.toUpperCase()} ${ep.url} — error:`,
        err.message
      );
      failed = true; // mark as failed
    }
  }

  // Exit with appropriate code based on success/failure
  if (failed) {
    console.error("One or more endpoint checks failed.");
    process.exit(1);
  } else {
    console.log("All endpoint checks passed.");
    process.exit(0);
  }
})();
