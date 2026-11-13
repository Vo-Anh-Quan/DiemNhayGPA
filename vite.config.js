import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Chạy local dùng "/"; khi GitHub Actions build sẽ tự lấy tên repository làm base path.
const repoName = process.env.GITHUB_REPOSITORY?.split("/")[1];
const base = process.env.GITHUB_ACTIONS === "true" && repoName
  ? `/${repoName}/`
  : "/";

export default defineConfig({
  plugins: [react()],
  base,
});
