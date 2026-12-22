import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import { loadEnv } from "vite"

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
  if (command === "build") {
    const url = loadEnv(mode, process.cwd()).VITE_REACT_APP_SERVER_URL
    if (!url || !/^https?:\/\//i.test(url) || !new URL(url).hostname) {
      throw new Error("VITE_REACT_APP_SERVER_URL debe incluir http:// o https://")
    }
  }
  return {
    plugins: [react()],
    base:"/",
    server: {
      open: true,
    },
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: "src/setupTests",
      mockReset: true,
    },
  }
})
