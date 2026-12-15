import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#1E63F2",
          50: "#EEF4FF",
          100: "#D9E8FF",
          600: "#1E63F2",
          700: "#1852C9",
        },
        ink: {
          DEFAULT: "#111827",
          muted: "#6B7280",
          faint: "#9CA3AF",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          subtle: "#F7F8FA",
          border: "#E5E7EB",
        },
        success: "#16A34A",
        danger: "#DC2626",
        warn: "#D97706",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(17,24,39,0.04), 0 4px 12px rgba(17,24,39,0.03)",
      },
    },
  },
  plugins: [],
};

export default config;
