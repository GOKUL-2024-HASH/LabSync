/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Our Custom Cyber-Corporate Palette
        background: "#020617", // Deep Midnight Blue
        surface: "#0f172a",    // Slightly lighter navy for cards
        placement: "#ef4444",  // Red (P1 Priority)
        coe: "#3b82f6",        // Blue (P2 Priority)
        academic: "#22c55e",   // Green (P3 Priority)
      },
      backgroundImage: {
        'grid-pattern': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40' viewBox='0 0 40 40'%3E%3Cpath d='M0 40 L40 40 L40 0' fill='none' stroke='%231e293b' stroke-width='1'/%3E%3C/svg%3E\")",
      }
    },
  },
  plugins: [],
}