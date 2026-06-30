# SessionHub

SessionHub is a premium, full-stack web application designed for wellness practitioners and seekers. It allows creators to host sessions (like Meditation, Yoga Nidra, Breathwork) and allows users to browse, book, and review them. 

Built with **React (Vite)**, **Django (DRF)**, **PostgreSQL**, and containerized with **Docker** & **Nginx**.

---

## Features
- **Authentication**: JWT-based auth via Google and GitHub OAuth.
- **Creator Dashboard**: Manage sessions, track revenue, and monitor active bookings.
- **Seeker Dashboard**: Browse catalog, filter by topics, view booked sessions.
- **Test Mode Payments**: Beautifully simulated checkout flow (no real credit cards required).
- **Reviews & Ratings**: Interactive 5-star review system for completed sessions.
- **Real-Time Notifications**: Simulated polling for unread alerts (e.g. "Someone booked your session!").

---

## 🚀 How to Run Locally

### 1. Prerequisites
- [Docker](https://docs.docker.com/get-docker/) & Docker Compose installed.
- Git installed.

### 2. Clone the Repository
```bash
git clone https://github.com/Aditya-Raj-25/sessionhub.git
cd sessionhub
```

### 3. Setup Environment Variables
You need two `.env` files (one for backend, one for frontend). 

**Backend (`.env`)**
Create a `.env` file in the root of the project:
```env
DB_NAME=sessionhub_db
DB_USER=sessionhub_user
DB_PASSWORD=sessionhub_password
DB_HOST=db
DB_PORT=5432

DJANGO_SECRET_KEY=generate_a_secure_random_key_here
DJANGO_DEBUG=True
JWT_SECRET=your_super_secret_jwt_key

# OAuth Keys (See section below to generate these)
GOOGLE_OAUTH_CLIENT_ID=your_google_client_id
GOOGLE_OAUTH_CLIENT_SECRET=your_google_client_secret

GITHUB_OAUTH_CLIENT_ID=your_github_client_id
GITHUB_OAUTH_CLIENT_SECRET=your_github_client_secret
```

**Frontend (`frontend/.env`)**
Create a `.env` file inside the `frontend/` directory:
```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_GITHUB_CLIENT_ID=your_github_client_id
```

### 4. Build and Start the Containers
```bash
docker-compose up --build -d
```
*This will spin up the Postgres DB, Django Backend, React Frontend, and Nginx proxy.*

### 5. Run Database Migrations
Once the containers are running, apply the database migrations:
```bash
docker-compose exec backend python manage.py migrate
```

### 6. Access the App
Open your browser and navigate to:
👉 **[http://localhost](http://localhost)**

---

## 🔑 OAuth Client Setup

To use Google and GitHub login, you must create OAuth applications.

### Google OAuth
1. Go to [Google Cloud Console](https://console.cloud.google.com).
2. Create a New Project.
3. Go to **APIs & Services -> Credentials**.
4. Click **Create Credentials -> OAuth client ID** (Web application).
5. Add `http://localhost` to **Authorized JavaScript origins**.
6. Copy the **Client ID** and **Client Secret** into your `.env` files.

### GitHub OAuth
1. Go to [GitHub Developer Settings](https://github.com/settings/developers).
2. Click **New OAuth App**.
3. Set Homepage URL to `http://localhost`.
4. Set Authorization callback URL to `http://localhost/auth/github/callback`.
5. Copy the **Client ID** and **Client Secret** into your `.env` files.

---

## 🎬 Example Demo Flow

Here is the ideal path to test the application end-to-end:

### 1. Seeker Flow (Booking a Session)
1. Go to `http://localhost` and click **Sign In**.
2. Click **Continue with Google** (or GitHub).
3. On the homepage, browse the catalog and select a session (e.g. "Yoga Nidra Deep Sleep").
4. On the Session Detail page, click **Book Now**.
5. The **Secure Checkout Modal** will appear. 
6. Enter any mock card details (e.g. `4242 4242 4242 4242`, any future date, any CVC).
7. Click **Pay**. The system simulates a network delay, then redirects you to your **Dashboard**.
8. You will see the booking marked as **Confirmed**.

### 2. Creator Flow (Hosting a Session)
1. Sign in with a new account. When creating your profile (or via DB modification), ensure your role is `creator`.
2. Navigate to your **Dashboard**. 
3. Click **+ Add New Session** in the sidebar.
4. Fill out the form (Title, Category, Price, Date, Time, Max Spots).
5. Click **Create Session**. 
6. Click the **Preview** button next to your new session to see what it looks like to the public!
7. When users book your session, you will see your **Total Revenue** update dynamically on your dashboard.
8. Click the **Bell Icon** (🔔) in the top right to view simulated notifications of reviews left on your sessions.

---

*Note: Included in this repository is `PROMPT_LOG.jsonl`, containing the full transcript/prompt history used to architect and generate this application.*
