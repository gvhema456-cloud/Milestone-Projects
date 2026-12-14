# Task Management System – REST API

A backend Task Management System developed using **Node.js, Express.js and MongoDB**. This project provides RESTful APIs to create, manage, update, search and organize tasks efficiently.

## Project Overview

The Task Management System helps users organize their daily activities, manage deadlines, assign priorities and track task progress.

The application uses MongoDB Atlas to store task information and provides REST API endpoints for performing CRUD operations.

## Features

- Create new tasks with titles, descriptions and deadlines.
- Retrieve all available tasks.
- Retrieve individual tasks using their unique IDs.
- Update existing task details.
- Delete tasks.
- Filter tasks by status and priority.
- Search tasks by title.
- Sort tasks by creation date or due date.
- View task statistics and summaries.
- Input validation and error handling.
- MongoDB database integration for persistent storage.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modelling |
| dotenv | Environment variable management |
| Nodemon | Development server |
| Postman | API testing |

## Project Structure

```text
Task-Management-System/
│
├── config/
│   └── db.js
│
├── controllers/
│   └── taskController.js
│
├── middleware/
│   └── errorMiddleware.js
│
├── models/
│   └── taskModel.js
│
├── postman/
│   └── Task-Management-System.postman_collection.json
│
├── routes/
│   └── taskRoutes.js
│
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## Task Data Model

Each task contains the following fields:

| Field | Description |
|---|---|
| _id | Unique task identifier |
| title | Task title (required) |
| description | Task description |
| status | Pending, In Progress or Completed |
| priority | Low, Medium or High |
| dueDate | Task deadline |
| createdAt | Task creation timestamp |
| updatedAt | Last update timestamp |

Default values:
- Status: Pending
- Priority: Medium

## API Endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Check server status |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | Retrieve all tasks |
| GET | `/api/tasks/:id` | Retrieve a specific task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/tasks?status=Pending` | Filter by status |
| GET | `/api/tasks?priority=High` | Filter by priority |
| GET | `/api/tasks?search=assignment` | Search by title |
| GET | `/api/tasks?sort=latest` | Sort tasks |
| GET | `/api/tasks/stats` | Retrieve task statistics |

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the project folder

```bash
cd Task-Management-System
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory and add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Replace the placeholder with your MongoDB Atlas connection string.

### 5. Start the development server

```bash
npm run dev
```

The server runs at:

`http://localhost:5000`

## Database Configuration

The project uses MongoDB Atlas as its cloud database and Mongoose for database connectivity and schema management.

Database credentials are stored using environment variables and are excluded from version control through `.gitignore`.

## API Testing

Postman is used to send HTTP requests and inspect JSON responses.

The Postman collection is included in the `postman` folder.

## Learning Outcomes

- Understanding backend development using Node.js and Express.js.
- Building RESTful APIs using HTTP methods.
- Connecting applications to MongoDB Atlas.
- Implementing CRUD operations.
- Working with database schemas and models.
- Implementing validation and error-handling middleware.
- Managing environment variables.
- Using Postman for API testing.
- Managing projects using Git and GitHub.

## AI Usage Note

AI tools were used as learning and development assistance for understanding concepts, planning the project structure, generating implementation guidance, debugging errors and preparing documentation. The implementation was configured and executed locally, and the developer is responsible for understanding the submitted code.

