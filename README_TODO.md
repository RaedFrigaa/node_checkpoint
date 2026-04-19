# 📝 To-Do List Backend - Node.js Checkpoint

A professional-grade To-Do List API built with **Node.js core modules only**, demonstrating mastery of HTTP, RESTful design, and request/response handling.

## 🎯 Project Goals

This checkpoint demonstrates understanding of:

- ✅ **HTTP Protocol** - Methods (GET, POST, PUT, DELETE), status codes
- ✅ **RESTful API Design** - Resource-oriented URLs, proper conventions
- ✅ **Request/Response Handling** - JSON parsing, validation, serialization
- ✅ **CRUD Operations** - Create, Read, Update, Delete tasks
- ✅ **Error Handling** - Validation, meaningful error messages
- ✅ **In-Memory Data Management** - Array-based task storage

## 🚀 Quick Start

### Prerequisites

- Node.js 12+ installed
- Basic understanding of HTTP and RESTful APIs

### Installation & Running

```bash
# Install dependencies (optional - core modules don't require npm packages)
npm install

# Run the server
npm run server

# For development with auto-reload
npm run server:dev
```

Server starts at: `http://localhost:3000`

### Running Tests

In a separate terminal:

```bash
npm run server  # In one terminal
node test-api.js  # In another terminal
```

## 📚 API Overview

The API manages a collection of tasks with full CRUD functionality:

| Method | Endpoint         | Purpose           |
| ------ | ---------------- | ----------------- |
| GET    | `/api/todos`     | Get all tasks     |
| GET    | `/api/todos/:id` | Get specific task |
| POST   | `/api/todos`     | Create new task   |
| PUT    | `/api/todos/:id` | Update task       |
| DELETE | `/api/todos/:id` | Delete task       |
| GET    | `/health`        | Health check      |

**Full documentation:** See [TODO_API.md](TODO_API.md)

## 📋 Task Structure

Each task is an object with:

```json
{
  "id": 1,
  "title": "Buy groceries",
  "completed": false,
  "createdAt": "2026-04-19T10:00:00.000Z",
  "updatedAt": "2026-04-19T10:25:00.000Z"
}
```

**Fields:**

- `id` (number) - Auto-assigned unique identifier
- `title` (string) - Task description (required, max 255 chars)
- `completed` (boolean) - Task status (default: false)
- `createdAt` (string) - ISO 8601 creation timestamp
- `updatedAt` (string) - ISO 8601 last update timestamp (optional)

## 💻 Usage Examples

### Create a task

```bash
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy milk","completed":false}'
```

**Response (201 Created):**

```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": 1,
    "title": "Buy milk",
    "completed": false,
    "createdAt": "2026-04-19T10:00:00.000Z"
  }
}
```

### Get all tasks

```bash
curl http://localhost:3000/api/todos
```

**Response (200 OK):**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Buy milk",
      "completed": false,
      "createdAt": "2026-04-19T10:00:00.000Z"
    }
  ],
  "count": 1
}
```

### Update a task

```bash
curl -X PUT http://localhost:3000/api/todos/1 \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'
```

### Delete a task

```bash
curl -X DELETE http://localhost:3000/api/todos/1
```

## 🏗️ Architecture

### Core Modules Used

- **`http`** - Server creation and request handling
- **`url`** - URL parsing and route matching

### Key Design Patterns

1. **Routing Engine** - Custom URL pattern matching for RESTful endpoints
2. **Request Parser** - Async body parsing with error handling
3. **Validation Layer** - Input validation with descriptive errors
4. **Response Format** - Consistent JSON structure for all responses
5. **Error Handling** - Standardized error responses with proper HTTP status codes

### Implementation Highlights

```javascript
// Route matching using regex patterns
const match = pathname.match(/^\/api\/todos\/(\d+)$/);
if (match) {
  const taskId = match[1];
  // Handle specific task...
}

// Async request body parsing
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
    });
    req.on("end", () => {
      resolve(JSON.parse(data));
    });
  });
}

// Consistent response format
function sendResponse(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}
```

## ✅ Validation Rules

### Title Field

- ✓ Required
- ✓ Must be a non-empty string
- ✓ Maximum 255 characters
- ✓ Whitespace is trimmed

### Completed Field

- ✓ Optional
- ✓ Must be a boolean (true/false)
- ✓ Defaults to false

### Example Validation Error

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "title": "Title is required and must be a non-empty string"
  }
}
```

## 🧪 Testing

### Automated Tests

```bash
npm run server  # Terminal 1: Start server
node test-api.js  # Terminal 2: Run tests
```

The test suite validates:

- ✅ All CRUD operations
- ✅ HTTP status codes
- ✅ Input validation
- ✅ Error handling
- ✅ Data integrity
- ✅ 404 responses for non-existent resources

### Manual Testing with Postman

1. Create a new collection: "To-Do API"
2. Add requests for each endpoint
3. Use the examples from [TODO_API.md](TODO_API.md)
4. Verify status codes and response format

## 📊 HTTP Status Codes

| Code    | Meaning            | When Used                       |
| ------- | ------------------ | ------------------------------- |
| **200** | OK                 | Successful GET, PUT, DELETE     |
| **201** | Created            | Successful POST (new resource)  |
| **204** | No Content         | Preflight OPTIONS               |
| **400** | Bad Request        | Invalid JSON, validation errors |
| **404** | Not Found          | Resource or route doesn't exist |
| **405** | Method Not Allowed | Wrong HTTP method for endpoint  |
| **500** | Server Error       | Unexpected error                |

## 🔍 Code Quality Features

- ✅ **Error Handling** - Try-catch blocks, graceful error responses
- ✅ **Input Validation** - Type checking, required field validation
- ✅ **CORS Support** - Cross-origin request headers
- ✅ **Graceful Shutdown** - SIGTERM/SIGINT handlers
- ✅ **Logging** - Server startup information
- ✅ **Code Organization** - Modular utility functions
- ✅ **Comments** - Clear explanations of functionality

## 🚦 Edge Cases Handled

- Empty request body for GET/DELETE
- Invalid JSON in request
- Whitespace in task titles
- Attempting to update/delete non-existent tasks
- Title exceeding max length
- Invalid data types for fields
- Invalid task IDs (non-numeric)
- Missing required fields
- Concurrent requests

## 📁 Project Structure

```
backendcheckpoint/
├── src/
│   └── server.js          # Main server implementation
├── test-api.js            # Test suite
├── TODO_API.md            # Complete API documentation
├── README.md              # This file
└── package.json           # Project metadata
```

## 🎓 Learning Outcomes

After completing this checkpoint, you should understand:

1. **HTTP Protocol**
   - Request methods (GET, POST, PUT, DELETE)
   - Status codes and their meanings
   - Headers and Content-Type
   - Request/response cycle

2. **RESTful Design**
   - Resource-oriented URLs (/api/todos)
   - Proper use of HTTP methods
   - Stateless operations
   - Standard response formats

3. **Node.js Core**
   - HTTP server creation
   - URL parsing and routing
   - Async/await and Promises
   - Stream handling

4. **Data Validation**
   - Input validation patterns
   - Error handling strategies
   - Type checking
   - User-friendly error messages

5. **API Design**
   - Consistent response structure
   - Proper HTTP status codes
   - Error handling patterns
   - CRUD operations

## 🚀 Production Considerations

For a production application, consider:

- 💾 **Persistence** - Add a database (MongoDB, PostgreSQL, etc.)
- 🔐 **Authentication** - Add JWT or session-based auth
- 📝 **Logging** - Add structured logging
- 🔒 **Security** - Add input sanitization, rate limiting
- 📊 **Monitoring** - Add error tracking
- 🧪 **Testing** - Add unit and integration tests
- 📚 **Documentation** - Generate API docs with Swagger/OpenAPI
- 🚀 **Performance** - Add caching, optimize queries
- 🔄 **CI/CD** - Automated testing and deployment

## 📖 Resources

- [Node.js HTTP Module Documentation](https://nodejs.org/api/http.html)
- [Node.js URL Module Documentation](https://nodejs.org/api/url.html)
- [REST API Best Practices](https://restfulapi.net/)
- [HTTP Status Codes](https://httpwg.org/specs/rfc9110.html#status.codes)
- [JSON API Standard](https://jsonapi.org/)

## 💡 Tips

- Test all endpoints using both cURL and Postman
- Try invalid inputs to verify validation works
- Check browser network tab for response headers
- Review the code for architectural patterns
- Modify and experiment with the implementation

## ❓ Troubleshooting

**Server won't start**

- Check if port 3000 is already in use
- Try `netstat -ano | findstr :3000` to find what's using it
- Use a different port: `PORT=5000 npm run server`

**Tests fail**

- Ensure server is running in separate terminal
- Check that port 3000 is accessible
- Review error messages for validation issues

**CORS errors**

- Headers are automatically set in the response
- Verify your frontend sets correct Content-Type

## 📝 License

MIT

---

**Questions?** Review the code, check [TODO_API.md](TODO_API.md), or run the test suite!
