# Art Alley — Art Marketplace & Commission Platform

Art Alley is a web-based marketplace designed to connect artists and customers through artwork discovery, direct purchases, and custom art commissions.

The platform supports both traditional and digital artwork, bilingual interfaces (Thai and English), artist profiles, private messaging, order management, and administrative tools.

This project was developed as a university group project and evolved from the earlier Shatter prototype.

Built as a team project for DES322 Digital Business Experience (SIIT, Thammasat University), team of 7.

> **Status:** university demo. Payments are simulated and no real emails are sent.

## My Role

UI/UX design for the platform (artist discovery, filtering artworks by style and budget, and the commission request flow), including the team survey that shaped the design.

## AI Assistance

The code was written with AI assistance (Claude) from our prompts and design. The team tested the features, and the code was later reviewed for security issues and hardened.

## 1. Key Features

### Customer Features

- Browse and discover artworks and artists, with filters for style, subject, art type, medium, budget and availability.
- Find related works through "More from this artist", "You may also like" and related searches.
- Purchase traditional and digital artworks.
- Manage shopping carts and orders.
- Submit and manage custom commission requests, with up to 5 reference images.
- Communicate with artists through private messaging.
- Follow artists, save favorite artworks, and leave reviews.
- Switch between Thai and English.
- Browse as a guest and sign in when making a purchase.

### Artist Features

- Create and manage artist profiles.
- Upload, edit, and delete artworks.
- Upload multiple images per artwork (1–8 images).
- Reorder artwork images and select a cover image.
- Manage commission requests, quotations, revisions, and deliveries.
- Configure artwork prices, custom product options, stock, and shipping settings.
- Set artwork availability: available, reserved, sold, or paused.
- Write formatted artwork descriptions and add second-language (Thai/English) text.
- Offer commission services and add new sub-subjects (shown as filters after admin approval).
- Communicate directly with customers.
- Manage profile covers and studio settings.

### Account Management

- Support customer and artist profiles under a single email address.
- Share the same password across profiles.
- Create or switch profiles through the account settings page.
- Reset passwords using single-use links that expire after 30 minutes.
- Apply account suspension at the individual profile level.

### Administration

- Manage user accounts and reported content.
- Release held payments to artists after customers confirm receipt (simulated, with a 15% platform fee).
- Approve or reject artist-submitted sub-subjects.
- Suspend user profiles.
- Access the system through an impersonation mode.
- Record administrative actions in the audit log.

## 2. Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js, Express.js |
| Database | MySQL |
| API | REST API |
| Authentication | JWT, scrypt password hashing |
| File Storage | Local file system (Multer uploads) |
| Localization | Thai / English (TH/EN) |
| Version Control | Git, GitHub |

## 3. Project Structure

```text
artalley/
├── db/
│   ├── full_dump.sql       # Database with existing demo data
│   ├── schema.sql          # Database schema
│   ├── seed.sql            # Sample data
│   └── add_*.sql           # Upgrade scripts for older databases
│
├── backend/
│   ├── server.js           # Application entry point
│   ├── package.json
│   ├── .env.example
│   │
│   ├── config/
│   │   └── db.js           # MySQL connection
│   │
│   ├── middleware/
│   │   └── auth.js         # Authentication and access control
│   │
│   ├── routes/
│   │   ├── auth.js         # Authentication and profile switching
│   │   ├── me.js           # Account and profile settings
│   │   ├── artworks.js     # Artwork management and interactions
│   │   ├── artists.js      # Artist discovery and following
│   │   ├── shop.js         # Cart, checkout, orders and downloads
│   │   ├── commissions.js  # Commission workflow
│   │   ├── messages.js     # Private messaging
│   │   ├── notifications.js
│   │   ├── tags.js         # Artwork tags
│   │   └── admin.js        # Administrative operations
│   │
│   ├── utils/
│   │   ├── state.js        # User-specific application state
│   │   ├── pricing.js      # Server-side price calculation
│   │   ├── password.js     # Password utilities
│   │   ├── upload.js       # File upload utilities
│   │   └── ...
│   │
│   └── uploads/            # Uploaded artwork and user files
│
└── frontend/
    ├── index.html          # Main application page
    ├── css/
    │   └── style.css       # Global styles
    ├── img/                # Branding and image assets
    └── js/
        ├── i18n.js         # Thai and English translations
        ├── store.js        # Application data and state
        ├── ui.js           # Reusable UI components
        ├── api.js          # API communication and tokens
        ├── app.js          # Navigation and event handling
        └── pages/          # Individual application pages
```

## 4. Getting Started

### Prerequisites

Before running the application, make sure the following software is installed:

- Node.js 18 or later, with npm
- MySQL Server 8
- MySQL Workbench or another MySQL client
- Git (optional, for cloning the repository)

### Step 1: Download the Project

Clone the repository:

```bash
git clone https://github.com/Natcharin-123/art-alley.git
cd art-alley
```

Alternatively, download the repository as a ZIP file and extract it to your local machine.

### Step 2: Set Up the Database

Open MySQL Workbench and connect to your local MySQL server.

Choose one of the following database setup options.

**Option A — Existing Demo Database (Recommended)**

Open and execute:

```text
db/full_dump.sql
```

This file contains the existing demonstration data and artwork records associated with the images stored in `backend/uploads/`.

There is no need to execute `schema.sql` or `seed.sql` separately when using this option.

**Option B — Fresh Database with Sample Data**

Execute the following files in order:

```text
db/schema.sql
db/seed.sql
```

**Warning:** Running `schema.sql` deletes and recreates the existing `artalley` database. Back up any important data before executing this script.

The previous `shatter` database is not affected by `schema.sql`.

**About `add_*.sql`:** these scripts only upgrade a database created with an earlier version of the project. Options A and B already include every change, so a new installation does not need them.

### Step 3: Configure Environment Variables

Navigate to the `backend` directory and create a `.env` file by copying `.env.example`.

For Windows PowerShell:

```powershell
cd backend
Copy-Item .env.example .env
```

For macOS or Linux:

```bash
cd backend
cp .env.example .env
```

Open `.env` and configure the database credentials, particularly:

```env
DB_NAME=artalley
DB_PASSWORD=your_mysql_password
```

Update the remaining environment variables as required by your local configuration.

Set `JWT_SECRET` to a random string of at least 32 characters (the command to generate one is in `.env.example`). The server refuses to start if it is shorter or still the example value.

If you are using an environment configuration from the previous Shatter version, change `DB_NAME` from `shatter` to `artalley`.

Do not commit the `.env` file or real credentials to version control.

### Step 4: Install Dependencies and Start the Server

From the `backend` directory, run:

```bash
npm install
npm start
```

### Step 5: Open the Application

Open the following URL in your browser:

```text
http://localhost:3000
```

The frontend is served through the backend server. Opening `frontend/index.html` directly is not recommended.

## 5. Demo Accounts

The following accounts are available for demonstration and testing.

**Default demo password:** `password123`

| Role | Email |
|---|---|
| Customer | customer@artalley.local |
| Artist | ploy@artalley.local |
| Artist | mali@artalley.local |
| Artist | kai@artalley.local |
| Artist | nina@artalley.local |
| Artist | arthit@artalley.local |
| Administrator | admin@artalley.local |
| Suspended Artist | ton@artalley.local |

Demo credentials are not displayed on the login page and must be entered manually.

**Security notice:** These accounts are intended for local development and demonstration only. Remove or change all default credentials, especially administrator credentials, before deploying the application to a publicly accessible environment.

## 6. System Architecture

Art Alley follows a client-server architecture with a REST API and a relational database.

```text
Frontend (HTML / CSS / JavaScript)
                |
                | HTTP / REST API
                v
Backend (Node.js / Express)
                |
                | SQL Queries
                v
Database (MySQL)
```

### Application State Management

The frontend retrieves application data through:

```http
GET /api/state
```

The backend returns data according to the authenticated user's permissions.

When a user performs an action, such as adding an artwork to the cart or sending a message, the frontend calls the corresponding API endpoint. The backend validates the request, performs the database operation, and the frontend refreshes the application state.

### Account and Profile Architecture

The system separates authentication accounts from user profiles.

- The `accounts` table stores authentication information, including email addresses and passwords in their stored representation.
- The `users` table stores customer, artist, and administrator profiles associated with accounts.
- Artworks, orders, and commissions are associated with individual profiles.
- Profile suspension is applied at the profile level rather than the entire account level.

This architecture allows a single account to support both customer and artist roles.

### Commission Workflow

The commission system supports the interaction between customers and artists throughout the commission process, including:

```text
Commission Request
        |
        v
Quotation
        |
        v
Approval
        |
        v
Work in Progress / Revisions
        |
        v
Delivery
        |
        v
Completion
```

## 7. Security and Business Logic

The application includes the following security and business logic mechanisms:

- **Server-side authorization:** Access control is handled by the backend. Frontend visibility restrictions are used for interface convenience rather than security enforcement.
- **Server-side pricing:** Order prices are calculated by `utils/pricing.js` rather than trusting prices submitted by the client.
- **Private file access:** Commission references and sketches are accessible through API endpoints that verify user permissions.
- **Rich text sanitization:** Formatted artwork descriptions are filtered with an allow-list (`sanitize-html`) to prevent cross-site scripting (XSS).
- **Digital artwork download:** Purchased digital works are downloaded through an order-scoped endpoint that checks the buyer. Prototype limitation: the downloadable file is the same image as the public preview, so original files are not yet stored privately.
- **Profile suspension:** Restricted profiles are checked through authentication middleware.
- **Administrative audit logs:** Administrative actions, including profile suspension and impersonation, are recorded in the `admin_audit` table.
- **Password reset:** Password reset links are single-use and expire after 30 minutes.
- **JWT secret check:** The server exits at startup if `JWT_SECRET` is missing, shorter than 32 characters, or still the example value.
- **Security headers:** `helmet` adds standard HTTP security headers and a Content Security Policy.
- **Rate limiting:** Login, register, forgot-password and reset endpoints are limited to 20 requests per 15 minutes per IP.

### File Storage

Uploaded files are stored locally under `backend/uploads/`.

| Directory | Access Type |
|---|---|
| `artworks/` | Public |
| `avatars/` | Public |
| `covers/` | Public |
| `reviews/` | Public |
| `references/` | Restricted |
| `sketches/` | Restricted |

Restricted files are served through permission-controlled API endpoints.

## 8. Known Limitations

This version was developed primarily for academic demonstration and local testing. It is not intended to be a production-ready marketplace.

| Area | Current Limitation |
|---|---|
| Scalability | Application data is retrieved through a centralized `/api/state` endpoint. |
| Pagination | Large datasets may require dedicated endpoints and pagination. |
| Payment | Payments and artist payouts are simulated. No real financial transactions are performed. |
| Password Reset | Email delivery has not been integrated. |
| File Storage | Uploaded files are stored on the local file system. |
| Demo Accounts | Default demonstration credentials must be removed or changed before deployment. |

### Password Reset in Development

Password reset links are currently printed in the backend terminal.

When `NODE_ENV=development` (set in `.env.example`), the frontend also displays a simulated email containing the reset link. In any other mode the link is not shown on the page.

For production use, an email delivery service should be integrated into the `/auth/forgot` endpoint in `backend/routes/auth.js`.

## 9. Troubleshooting

| Issue | Possible Solution |
|---|---|
| Unable to connect to the server | Make sure `npm start` is running and access the application through `http://localhost:3000`. |
| `Access denied for user 'root'` | Verify the MySQL password in `backend/.env`. |
| Server exits with "JWT_SECRET ไม่ปลอดภัย" | Set `JWT_SECRET` in `backend/.env` to a random string of at least 32 characters. |
| `Unknown database 'artalley'` | Import the database and verify `DB_NAME` in `.env`. |
| `Unknown column ...` | The database is from an older version. Run the matching `add_*.sql` scripts or reinstall with Option A or B. |
| `Port 3000 is already in use` | Change the `PORT` value in `.env` or stop the conflicting process. |
| API request failed | Open browser Developer Tools (F12) and inspect the Network tab. |
| Missing artwork images | Ensure the database records correspond to the files in `backend/uploads/`. |

## 10. Future Improvements

Potential improvements for future development include:

- Dedicated API endpoints and pagination.
- Improved database query performance.
- Automated unit, integration, and end-to-end testing.
- Additional security testing and validation.
- Real email delivery for password recovery.
- Payment gateway integration.
- Cloud-based file storage.
- Production deployment and monitoring.
- Further UI/UX and accessibility improvements.

## 11. Demo Content and Image Disclaimer

### Demo Content & Limitations

Some UI elements and sample content are included for demonstration purposes only and are not connected to backend functionality. Demo images are sourced from free image websites or generated by AI.

### Image Disclaimer

Demo images are sourced from free online image platforms and AI-generated content, and are used for educational and demonstration purposes only. Third-party images remain subject to their respective licenses.
