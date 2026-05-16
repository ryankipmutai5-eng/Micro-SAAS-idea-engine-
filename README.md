# Micro-SaaS Idea Engine

A tool to generate Micro-SaaS ideas tailored for the Kenyan market.

## Setup

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set your Anthropic API key in a `.env.local` file:
   ```
   VITE_ANTHROPIC_API_KEY=your_api_key_here
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

## Security Note

This prototype calls the Anthropic API directly from the frontend for simplicity. This exposes your API key to any user of the website. For a production application, you should implement a backend proxy to keep your API key secure.
