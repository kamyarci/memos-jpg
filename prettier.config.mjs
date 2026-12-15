/** @type {import("prettier").Config} */
const config = {
  semi: true,
  singleQuote: false,
  trailingComma: "all",
  tabWidth: 2,
  plugins: [import.meta.resolve("prettier-plugin-tailwindcss")],
  tailwindStylesheet: "./src/app/globals.css",
};

export default config;
