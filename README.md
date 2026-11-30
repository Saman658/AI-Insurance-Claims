# 🛡️ AI Insurance Claims Management System

A mobile-friendly insurance claims submission application built with **Expo, React Native, TypeScript, and Supabase**.

The application allows customers to submit insurance claims, provide accident details, upload supporting documents and photos, and receive a unique claim reference number.

## ✨ Features

- Customer claim submission form
- Customer name and policy number
- Multiple claim types
- Accident date and description
- PDF document upload
- Accident photo upload
- Date validation
- Supabase database integration
- Supabase Storage integration
- Unique claim reference number
- Claim submission success screen
- Responsive web interface

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React Native | User interface |
| Expo | Application development |
| TypeScript | Type safety |
| Supabase | Backend and database |
| Supabase Storage | File uploads |
| JavaScript | Application logic |

## 📁 Project Structure

```text
AI-Insurance-Claims/
│
├── README.md
├── .gitignore
│
└── apps/
    └── mobile/
        ├── App.tsx
        ├── supabase.tsx
        ├── app.json
        ├── package.json
        ├── package-lock.json
        ├── assets/
        └── .env.local
```

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/Saman658/AI-Insurance-Claims.git
```

### 2. Open the mobile application folder

```bash
cd AI-Insurance-Claims/apps/mobile
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file inside `apps/mobile/`.

Add your Supabase project credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
EXPO_PUBLIC_SUPABASE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Replace the placeholders with your own Supabase project values.

**Never upload `.env.local` or secret keys to GitHub.**

### 5. Start the application

```bash
npx expo start --web
```

Open the local URL shown in your terminal.

## 🗄️ Supabase Configuration

The application uses:

- Supabase project
- `claims` database table
- `claim-files` Storage bucket

The claims table stores information such as:

- Claim reference
- Customer name
- Policy number
- Claim type
- Accident description
- Incident date
- Uploaded document paths
- Uploaded photo paths
- Claim status
- Creation timestamp

Configure the required database permissions and Storage policies before using your own Supabase project.

Keep customer claim records private. Do not create unrestricted public read access to insurance data.

## 🧪 Tested Functionality

- Claim form submission
- Date validation
- PDF document upload
- Accident photo upload
- Supabase database insertion
- Successful claim confirmation
- Unique claim reference generation

## 🔐 Security Notes

- Environment variables are excluded from Git.
- Supabase secret keys must never be exposed in frontend code.
- Database access should follow appropriate Row Level Security policies.
- Customer information and uploaded files should be protected.

## 👩‍💻 Developer

**Sehrish Tanzeel**

Frontend Developer | Web Development & AI Tools

GitHub: [@Saman658](https://github.com/Saman658)

## 📌 Project Status

Core claim submission and file upload functionality implemented and tested.

Future improvements may include AI-based claim assessment, automated document analysis, and an administrative dashboard.