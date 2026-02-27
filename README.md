# 🏛️ Cambridge Benefits Navigator

A conversational AI tool that helps Cambridge, MA residents discover and apply for city and state government benefit programs.

Instead of filling out forms or browsing confusing government websites, residents simply describe their situation in a chat, and the navigator recommends the best programs and walks them through how to apply — step by step.

![Screenshot](https://img.shields.io/badge/Status-Active-brightgreen) ![License](https://img.shields.io/badge/License-MIT-blue)

## Features

- **Conversational AI** — Powered by Claude, the tool has a natural conversation to understand each person's unique situation
- **39 programs** — Covers Cambridge city programs and Massachusetts state programs across housing, food, health, employment, education, energy, transportation, tax relief, veterans' services, and more
- **Step-by-step guidance** — Once a program is recommended, provides clear application steps with phone numbers and websites
- **PII protection** — Client-side detection blocks Social Security numbers, dates of birth, addresses, and other sensitive info *before* anything is sent
- **Privacy-first** — No data is stored. No accounts required. Fully confidential.

## Programs Covered

### Cambridge City Programs
- Fuel Assistance (LIHEAP) & Energy Alliance
- Housing Authority (Public Housing & Section 8)
- Affordable Housing & HomeBridge Homebuyer Assistance
- Eviction Prevention & Multi-Service Center
- Baby University, Preschool Program, Afterschool & Summer Programs
- Employment Program, Community Learning Center, Scholarship Fund
- Property Tax Exemptions, Senior Water/Sewer Discount
- Veterans' Services, Council on Aging, Free Tax Prep (VITA)

### Massachusetts State Programs
- MassHealth, ConnectorCare
- SNAP (Food Stamps), WIC, Healthy Incentives Program, Summer EBT
- TAFDC, EAEDC (Cash Assistance)
- RAFT (Rental Assistance), Unemployment Insurance
- Paid Family & Medical Leave
- Senior Circuit Breaker Tax Credit
- Utility Discounts, MBTA Reduced Fares, Bluebikes
- MASSGrant Plus, Mass Save, Lifeline Phone Discount

## Quick Start

### Prerequisites
- [Node.js](https://nodejs.org/) version 18 or higher
- An Anthropic API key (the app uses Claude via the Anthropic API)

### Setup

1. **Clone the repo:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/cambridge-benefits-navigator.git
   cd cambridge-benefits-navigator
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the dev server:**
   ```bash
   npm run dev
   ```

4. **Open your browser** to `http://localhost:3000`

That's it! The app will open and you can start chatting.

### API Key Note

This app is designed to run as a Claude.ai artifact where the API key is handled automatically. If you're deploying it standalone, you'll need to set up a backend proxy to securely pass your Anthropic API key. **Never expose your API key in client-side code in production.**

For local development/testing, you can use the app as-is within the Claude.ai artifact environment.

## Project Structure

```
cambridge-benefits-navigator/
├── index.html              # HTML entry point
├── package.json            # Dependencies & scripts
├── vite.config.js          # Vite configuration
├── .gitignore
├── README.md
└── src/
    ├── main.jsx            # React entry point
    ├── App.jsx             # Main chat UI component
    ├── piiDetection.js     # Client-side PII blocking
    └── systemPrompt.js     # AI system prompt & programs database
```

## Deployment

### Build for production:
```bash
npm run build
```

This creates a `dist/` folder with static files you can deploy to any hosting service:
- **Vercel**: `npx vercel` (easiest — auto-detects Vite)
- **Netlify**: drag-and-drop the `dist/` folder
- **GitHub Pages**: use the `dist/` folder

### Important for production deployment:
You'll need a backend API proxy to keep your Anthropic API key secure. The simplest approach is a serverless function (Vercel Functions, Netlify Functions, or AWS Lambda) that forwards requests to the Anthropic API with your key attached server-side.

## Customization

- **Add/update programs**: Edit `src/systemPrompt.js` to add new programs or update existing ones
- **Adjust PII rules**: Edit `src/piiDetection.js` to modify what patterns are blocked
- **Change the AI's personality**: Modify the conversation style section in `src/systemPrompt.js`
- **Styling**: All styles are inline in `src/App.jsx` — search for color values to change the theme

## Contributing

Contributions are welcome! Some ideas:
- Add more programs or update existing program details
- Improve PII detection patterns
- Add multi-language support (Spanish, Haitian Creole, Portuguese)
- Add a "save/print my results" feature
- Build the backend API proxy for production deployment

## License

MIT License — feel free to use this for any community or government project.

## Acknowledgments

Program information sourced from:
- [City of Cambridge](https://www.cambridgema.gov)
- [Commonwealth of Massachusetts](https://www.mass.gov)
- [Cambridge Housing Authority](https://cambridge-housing.org)
- [Cambridge Energy Alliance](https://cambridgeenergyalliance.org)
