# WFH Dashboard Frontend

This repository is the frontend side of the Dexa Group WFH Dashboard assessment. It is a React app that connects to the NestJS backend API.

## How to run

Make sure the backend API is running on:

```text
http://localhost:4000
```

Start the frontend:

```bash
docker compose up --build
```

Open the app in your browser:

```text
http://localhost:5173
```

## Walkthrough

Make sure the backend is already running and seeded before using the demo admin account.

1. Log in as admin:

```text
email: admindexa@example.com
password: password123
```

2. Create a new Normal Employee account from the admin area.
3. Remember the email and password used for the new Normal Employee.
4. Log out from the admin account.
5. Log in with the new Normal Employee account.
6. Submit one or more WFH records.
7. Log out from the Normal Employee account.
8. Log in as admin again.
9. Select the Normal Employee and check their submitted WFH records.

To stop the frontend container:

```bash
docker compose down
```

## Backend URL

The frontend uses this default API URL:

```text
VITE_API_BASE_URL=http://localhost:4000
```

To change it, create a `.env` file or pass the variable when running Docker Compose.
