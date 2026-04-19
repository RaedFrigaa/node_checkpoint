# To-Do List API Documentation

## Overview

A simple, functional To-Do List backend built with **Node.js core modules only** (no external frameworks). All data is stored in-memory using a JavaScript array.

## Features

✅ **CRUD Operations** - Create, Read, Update, Delete tasks  
✅ **RESTful Design** - Proper HTTP methods and status codes  
✅ **Data Validation** - Request validation with meaningful error messages  
✅ **In-Memory Storage** - Fast, simple array-based storage  
✅ **CORS Support** - Ready for frontend integration  
✅ **Proper Error Handling** - Clear error responses

## Running the Server

```bash
# Using npm scripts
npm run server      # Production mode
npm run server:dev  # Development mode with auto-reload (requires nodemon)

# Or run directly with Node
node src/server.js
```

The server will start on `http://localhost:3000` (or your PORT environment variable)

## API Endpoints

### 1. Health Check

**Request:**

```
GET /health
```

**Response (200 OK):**

```json
{
  "status": "OK",
  "message": "To-Do API is running",
  "timestamp": "2026-04-19T10:30:00.000Z"
}
```

---

### 2. Get All Tasks

**Request:**

```
GET /api/todos
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Buy groceries",
      "completed": false,
      "createdAt": "2026-04-19T10:00:00.000Z"
    },
    {
      "id": 2,
      "title": "Finish project",
      "completed": true,
      "createdAt": "2026-04-19T10:05:00.000Z",
      "updatedAt": "2026-04-19T10:20:00.000Z"
    }
  ],
  "count": 2
}
```

---

### 3. Get a Specific Task

**Request:**

```
GET /api/todos/:id
```

**Example:** `GET /api/todos/1`

**Response (200 OK):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Buy groceries",
    "completed": false,
    "createdAt": "2026-04-19T10:00:00.000Z"
  }
}
```

**Response (404 Not Found):**

```json
{
  "success": false,
  "message": "Task with ID 999 not found"
}
```

---

### 4. Create a New Task

**Request:**

```
POST /api/todos
Content-Type: application/json

{
  "title": "Buy groceries",
  "completed": false
}
```

**Note:** Only `title` is required. `completed` defaults to `false` if not provided.

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": 1,
    "title": "Buy groceries",
    "completed": false,
    "createdAt": "2026-04-19T10:00:00.000Z"
  }
}
```

**Response (400 Bad Request - Validation Error):**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "title": "Title is required and must be a non-empty string"
  }
}
```

**Validation Rules:**

- `title` is **required**
- `title` must be a **non-empty string**
- `title` must be **less than 255 characters**
- `completed` must be a **boolean** (if provided)

---

### 5. Update a Task

**Request:**

```
PUT /api/todos/:id
Content-Type: application/json

{
  "title": "Buy groceries and cook dinner",
  "completed": true
}
```

**Example:** `PUT /api/todos/1`

**Note:** You can update `title`, `completed`, or both. Omitted fields retain their existing values.

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "id": 1,
    "title": "Buy groceries and cook dinner",
    "completed": true,
    "createdAt": "2026-04-19T10:00:00.000Z",
    "updatedAt": "2026-04-19T10:25:00.000Z"
  }
}
```

**Response (404 Not Found):**

```json
{
  "success": false,
  "message": "Task with ID 999 not found"
}
```

**Response (400 Bad Request - Validation Error):**

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "title": "Title must be less than 255 characters"
  }
}
```

---

### 6. Delete a Task

**Request:**

```
DELETE /api/todos/:id
```

**Example:** `DELETE /api/todos/1`

**Response (200 OK):**

```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": {
    "id": 1,
    "title": "Buy groceries",
    "completed": false,
    "createdAt": "2026-04-19T10:00:00.000Z"
  }
}
```

**Response (404 Not Found):**

```json
{
  "success": false,
  "message": "Task with ID 999 not found"
}
```

---

## Testing with cURL

### Get all tasks

```bash
curl http://localhost:3000/api/todos
```

### Create a task

```bash
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy milk","completed":false}'
```

### Get a specific task

```bash
curl http://localhost:3000/api/todos/1
```

### Update a task

```bash
curl -X PUT http://localhost:3000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy milk and bread","completed":true}'
```

### Delete a task

```bash
curl -X DELETE http://localhost:3000/api/todos/1
```

---

## Testing with Postman

1. **Create a new collection** called "To-Do API"
2. **Add requests** for each endpoint above
3. Use the URL format: `http://localhost:3000/api/todos`
4. Set headers: `Content-Type: application/json`
5. Copy the request bodies from the examples above

---

## HTTP Status Codes

| Code | Meaning            | When Used                       |
| ---- | ------------------ | ------------------------------- |
| 200  | OK                 | Successful GET, PUT, DELETE     |
| 201  | Created            | Successful POST                 |
| 204  | No Content         | Preflight OPTIONS               |
| 400  | Bad Request        | Invalid JSON, validation errors |
| 404  | Not Found          | Task or route doesn't exist     |
| 405  | Method Not Allowed | Wrong HTTP method for endpoint  |
| 500  | Server Error       | Unexpected server error         |

---

## Data Structure

Each task is an object with:

```javascript
{
  id:        number,    // Unique auto-incremented identifier
  title:     string,    // Task description (required, max 255 chars)
  completed: boolean,   // Task status (default: false)
  createdAt: string,    // ISO 8601 timestamp when created
  updatedAt: string     // ISO 8601 timestamp when last updated (optional)
}
```

---

## Implementation Details

### Core Modules Used

- `http` - Server and request handling
- `url` - URL parsing and routing
- No external dependencies for core functionality

### Key Features

1. **URL Routing** - Pattern matching for `/api/todos` and `/api/todos/:id`
2. **Request Parsing** - JSON body parsing with error handling
3. **Validation** - Input validation with descriptive error messages
4. **CORS** - Headers for cross-origin requests
5. **Auto-Incrementing IDs** - IDs are automatically assigned
6. **Timestamps** - ISO 8601 format for createdAt and updatedAt

---

## Example Workflow

```javascript
// 1. Create a task
POST /api/todos
{ "title": "Learn Node.js" }
// Returns: { success: true, data: { id: 1, title: "Learn Node.js", completed: false, ... } }

// 2. Get all tasks
GET /api/todos
// Returns: { success: true, data: [{ id: 1, ... }], count: 1 }

// 3. Update task (mark as complete)
PUT /api/todos/1
{ "completed": true }
// Returns: { success: true, data: { id: 1, ..., completed: true, updatedAt: "..." } }

// 4. Delete task
DELETE /api/todos/1
// Returns: { success: true, message: "Task deleted successfully", data: { ... } }

// 5. Get all tasks (now empty)
GET /api/todos
// Returns: { success: true, data: [], count: 0 }
```

---

## Error Handling

The API provides clear, consistent error responses:

```json
{
  "success": false,
  "message": "User-friendly error message",
  "errors": {
    "field_name": "Specific validation error"
  }
}
```

---

## Performance Considerations

- ⚡ **In-memory storage** - O(1) to O(n) operations depending on operation
- 🔍 **Array searching** - Linear search by ID (acceptable for small datasets)
- 💾 **No persistence** - Data is lost when server restarts

For production use with persistence, consider adding a database.
