# SessionHub

SessionHub is a full-stack platform connecting Creators and Users through premium, bookable sessions. It features a robust Django backend integrated with a modern React frontend via Vite, utilizing PostgreSQL and Nginx for a robust Docker-compose deployment architecture.

## Architecture

- **Frontend**: React (Vite) + CSS Grid Layouts
- **Backend**: Django + Django REST Framework (DRF)
- **Database**: PostgreSQL
- **Reverse Proxy**: Nginx
- **Containerization**: Docker Compose

## Core Features

- **Role-based Authentication**: Users can log in via Google/GitHub OAuth as either a `user` or a `creator`.
- **JWT Security**: Powered by `djangorestframework-simplejwt`.
- **Sessions Marketplace**: Creators can add, edit, and delete their sessions.
- **Booking System**: Users can book available sessions. The system strictly prevents duplicate active bookings.
- **Dashboards**: Separate, tailored dashboards for Creators (to view their sessions and incoming bookings) and Users (to view their active and past bookings).

## Prerequisites

- Docker and Docker Compose installed on your machine.
- A `.env` file containing necessary secrets.

## Setup Instructions

1. **Clone the Repository**
   ```bash
   git clone <your-repo-url>
   cd sessionhub
   ```

2. **Configure Environment Variables**
   Copy the provided `.env.example` file to `.env`:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and fill in your secure secrets. Ensure you generate a secure `DJANGO_SECRET_KEY` and `JWT_SECRET`. 

3. **Configure OAuth Clients**
   - **Google**: 
     - Go to the [Google Cloud Console](https://console.cloud.google.com/).
     - Create a project and navigate to **APIs & Services > Credentials**.
     - Create an **OAuth client ID** (Web application).
     - Add `http://localhost` and `http://localhost:5173` to your **Authorized JavaScript origins**.
     - Copy the Client ID into your `.env` as `GOOGLE_OAUTH_CLIENT_ID`.
   - **GitHub**:
     - Go to your GitHub account settings: **Developer settings > OAuth Apps**.
     - Create a new OAuth App.
     - Set the Homepage URL to `http://localhost` and Authorization callback URL as needed.
     - Copy the Client ID and Secret into your `.env`.

4. **Build and Run Containers**
   ```bash
   docker-compose up --build
   ```
   This will start Nginx (on port 80), the Django backend, the React frontend, and the Postgres database. The Django migrations for all apps (accounts, sessions_app, bookings_app) run automatically via the backend entrypoint.

5. **Access the Application**
   Open your browser and navigate to `http://localhost`.

## Example Demo Flow

1. **Login as Creator**: Click "Login" in the top navbar. Select the "Creator" role from the dropdown, and log in via Google.
2. **Create a Session**: Navigate to your **Dashboard**. Click **+ Add New Session**, fill in the title, description, price, and thumbnail URL.
3. **Login as User**: Open an incognito window. Navigate to `http://localhost` and click "Login". Keep the default "User" role selected and log in via Google.
4. **Book the Session**: Browse the Catalog, click on the session you just created, and hit **Book Now**.
5. **View Dashboards**: As a User, you will immediately see the session in your **My Bookings** tab. Back in the Creator's window, navigate to **Bookings Overview** to see the new booking details.

## Troubleshooting

- **Database Errors**: If the backend fails to connect to the database, verify your `.env` credentials match the configurations in `docker-compose.yml`.
- **OAuth Failures**: Ensure you have selected the correct role before clicking the Google login button, and verify your client ID is correct.
