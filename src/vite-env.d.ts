/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare const process: {
  env?: {
    GEMINI_API_KEY?: string;
  };
};
