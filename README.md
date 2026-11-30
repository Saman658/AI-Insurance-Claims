# Insurance Claims Submission App

A mobile-friendly insurance claims submission app built with Expo, React Native, TypeScript, and Supabase. Customers can provide claim details, attach supporting PDFs and photos, and receive a claim reference after submission.

> **Project scope:** The app currently supports claim submission and file uploads. AI-based claim assessment is not implemented.

## Project Overview

This project provides a frontend workflow for submitting insurance claims. It collects customer and policy details, claim information, and supporting files; uploads files to Supabase Storage; and records claim data in a Supabase database.

The app is configured to run on the web through Expo. Native Expo start scripts are also available in the mobile app package.

## Screenshots

![Insurance claims app screenshot](./Screenshot%202026-11-30%20105935.png)

## Features

- Submit a claim with customer name, policy number, claim type, incident date, and description
- Choose from the available claim types: Car Accident, Health, and Property
- Select and upload multiple PDF documents
- Select and upload multiple accident photos
- Validate the incident date before submission
- Save claim details and uploaded-file metadata using Supabase
- Display a claim reference and submission confirmation
- Run the Expo app in a web browser

## Technologies Used

| Technology | Role |
|---|---|
| [Expo](https://expo.dev/) | App development and platform tooling |
| [React Native](https://reactnative.dev/) | Shared interface components |
| [React Native Web](https://necolas.github.io/react-native-web/) | Web rendering for React Native components |
| [TypeScript](https://www.typescriptlang.org/) | Typed application code |
| [Supabase JavaScript client](https://supabase.com/docs/reference/javascript/introduction) | Database and Storage access |
| `expo-document-picker` | PDF document selection |
| `expo-image-picker` | Photo selection |
| npm | Dependency installation and package scripts |

## Project Structure

```text
AI-Insurance-Claims/
├── README.md
├── .gitignore
├── Screenshot 2026-11-30 105935.png
├── screenshots/
│   └── .gitkeep
└── apps/
    └── mobile/
        ├── App.tsx
        ├── supabase.tsx
        ├── index.ts
        ├── app.json
        ├── package.json
        ├── package-lock.json
        ├── eslint.config.js
        ├── tsconfig.json
        ├── test-button.spec.ts
        ├── .gitignore
        ├── AGENTS.md
        ├── LICENSE
        └── assets/
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- A Supabase project configured with the database table, Storage bucket, and access policies described below

### Run locally

1. Clone the repository and enter the app directory:

   ```bash
   git clone https://github.com/Saman658/AI-Insurance-Claims.git
   cd AI-Insurance-Claims/apps/mobile
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure the Supabase environment variables as described in [Supabase Configuration](#supabase-configuration).

4. Start the web app:

   ```bash
   npm run web
   ```

   Expo prints a local URL in the terminal. Open that URL in your browser.

Other available package scripts include `npm start`, `npm run android`, `npm run ios`, and `npm run lint`. They are defined in `apps/mobile/package.json`; using the native platform commands may require the corresponding development environment.

## Supabase Configuration

The app reads the Supabase project URL and client key from environment variables in `apps/mobile/supabase.tsx`.

1. In the Supabase project dashboard, obtain the project URL and a **publishable key** (or the legacy `anon` key, if that is what the project provides).
2. Create `apps/mobile/.env.local` with:

   ```env
   EXPO_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
   EXPO_PUBLIC_SUPABASE_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
   ```

3. In Supabase, configure the resources and permissions expected by the app:
   - A `claims` table with columns matching the fields inserted by the app: `claim_reference`, `full_name`, `policy_number`, `claim_type`, `description`, `incident_date`, `documents`, `photos`, and `status`.
   - A Storage bucket named `claim-files` that allows the intended uploads.
   - Database and Storage access policies appropriate for the app's users and deployment.

The repository does not include Supabase schema or policy configuration. Set up and verify these resources in your own Supabase project; do not assume that a table or bucket has been created or secured automatically.

## Security

- Keep `.env.local` and all credentials out of version control. The app's `.gitignore` excludes local `.env*.local` files; verify that no credentials are committed.
- Expo variables prefixed with `EXPO_PUBLIC_` are included in the client-side app and should be treated as public. Use only a Supabase publishable key or legacy `anon` key intended for client use.
- **Never** put a Supabase service-role key, database password, or other secret in the app, an `EXPO_PUBLIC_` variable, or this repository.
- Configure and test Supabase Row Level Security (RLS) and Storage policies for your use case. Do not rely on the client to enforce access control, and do not enable unrestricted public access to customer claims or uploaded files.
- Claims can contain sensitive personal information. Apply appropriate access controls and data-handling practices before using real customer data.

## Future Improvements

Potential follow-up work—not currently implemented—could include:

- An administrative view for reviewing and managing submitted claims
- Claim status tracking for customers
- Additional validation and clearer form error feedback
- Automated tests for claim submission and upload workflows
- AI-based claim assessment or document analysis, designed with appropriate human review and safeguards

## Developer

**Sehrish Tanzeel**  
Frontend Developer | Web Development & AI Tools  
GitHub: [@Saman658](https://github.com/Saman658)
