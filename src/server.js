const http = require("http");
const url = require("url");

// In-memory task storage
let tasks = [];
let nextId = 1;

// Utility function to parse request body
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk.toString();
    });
    req.on("end", () => {
      try {
        const parsed = data ? JSON.parse(data) : {};
        resolve(parsed);
      } catch (error) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

// Utility function to send JSON response
function sendResponse(res, statusCode, data) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

// Utility function to validate task data
function validateTask(task) {
  const errors = {};

  if (
    !task.title ||
    typeof task.title !== "string" ||
    task.title.trim() === ""
  ) {
    errors.title = "Title is required and must be a non-empty string";
  }

  if (task.title && task.title.length > 255) {
    errors.title = "Title must be less than 255 characters";
  }

  if (task.completed !== undefined && typeof task.completed !== "boolean") {
    errors.completed = "Completed must be a boolean";
  }

  return Object.keys(errors).length === 0 ? null : errors;
}

// GET all tasks or a specific task by ID
function handleGetTasks(res, parsedUrl) {
  const pathname = parsedUrl.pathname;

  // GET /api/todos - Get all tasks
  if (pathname === "/api/todos") {
    sendResponse(res, 200, {
      success: true,
      data: tasks,
      count: tasks.length,
    });
    return;
  }

  // GET /api/todos/:id - Get specific task
  const match = pathname.match(/^\/api\/todos\/(\d+)$/);
  if (match) {
    const id = parseInt(match[1], 10);
    const task = tasks.find((t) => t.id === id);

    if (!task) {
      sendResponse(res, 404, {
        success: false,
        message: `Task with ID ${id} not found`,
      });
      return;
    }

    sendResponse(res, 200, {
      success: true,
      data: task,
    });
    return;
  }

  sendResponse(res, 404, {
    success: false,
    message: "Route not found",
  });
}

// POST - Create a new task
async function handleCreateTask(req, res) {
  try {
    const body = await parseBody(req);

    // Validate request body
    const validationErrors = validateTask(body);
    if (validationErrors) {
      sendResponse(res, 400, {
        success: false,
        message: "Validation failed",
        errors: validationErrors,
      });
      return;
    }

    const newTask = {
      id: nextId++,
      title: body.title.trim(),
      completed: body.completed || false,
      createdAt: new Date().toISOString(),
    };

    tasks.push(newTask);

    sendResponse(res, 201, {
      success: true,
      message: "Task created successfully",
      data: newTask,
    });
  } catch (error) {
    sendResponse(res, 400, {
      success: false,
      message: error.message,
    });
  }
}

// PUT - Update a task
async function handleUpdateTask(req, res, taskId) {
  try {
    const body = await parseBody(req);
    const id = parseInt(taskId, 10);

    const taskIndex = tasks.findIndex((t) => t.id === id);
    if (taskIndex === -1) {
      sendResponse(res, 404, {
        success: false,
        message: `Task with ID ${id} not found`,
      });
      return;
    }

    const existingTask = tasks[taskIndex];

    // Prepare updated task
    const updatedTask = {
      ...existingTask,
      title: body.title !== undefined ? body.title.trim() : existingTask.title,
      completed:
        body.completed !== undefined ? body.completed : existingTask.completed,
      updatedAt: new Date().toISOString(),
    };

    // Validate updated task
    const validationErrors = validateTask(updatedTask);
    if (validationErrors) {
      sendResponse(res, 400, {
        success: false,
        message: "Validation failed",
        errors: validationErrors,
      });
      return;
    }

    tasks[taskIndex] = updatedTask;

    sendResponse(res, 200, {
      success: true,
      message: "Task updated successfully",
      data: updatedTask,
    });
  } catch (error) {
    sendResponse(res, 400, {
      success: false,
      message: error.message,
    });
  }
}

// DELETE - Delete a task
function handleDeleteTask(res, taskId) {
  const id = parseInt(taskId, 10);

  const taskIndex = tasks.findIndex((t) => t.id === id);
  if (taskIndex === -1) {
    sendResponse(res, 404, {
      success: false,
      message: `Task with ID ${id} not found`,
    });
    return;
  }

  const deletedTask = tasks.splice(taskIndex, 1)[0];

  sendResponse(res, 200, {
    success: true,
    message: "Task deleted successfully",
    data: deletedTask,
  });
}

// Main request handler
async function requestHandler(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS",
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle OPTIONS for CORS preflight
  if (method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  // Health check endpoint
  if (pathname === "/health" && method === "GET") {
    sendResponse(res, 200, {
      status: "OK",
      message: "To-Do API is running",
      timestamp: new Date().toISOString(),
    });
    return;
  }

  // Handle routes
  if (pathname === "/api/todos" || pathname.startsWith("/api/todos/")) {
    try {
      if (method === "GET") {
        handleGetTasks(res, parsedUrl);
      } else if (method === "POST" && pathname === "/api/todos") {
        await handleCreateTask(req, res);
      } else if (method === "PUT") {
        const match = pathname.match(/^\/api\/todos\/(\d+)$/);
        if (match) {
          await handleUpdateTask(req, res, match[1]);
        } else {
          sendResponse(res, 400, {
            success: false,
            message: "Invalid task ID",
          });
        }
      } else if (method === "DELETE") {
        const match = pathname.match(/^\/api\/todos\/(\d+)$/);
        if (match) {
          handleDeleteTask(res, match[1]);
        } else {
          sendResponse(res, 400, {
            success: false,
            message: "Invalid task ID",
          });
        }
      } else {
        sendResponse(res, 405, {
          success: false,
          message: "Method not allowed",
        });
      }
    } catch (error) {
      sendResponse(res, 500, {
        success: false,
        message: "Internal server error",
        error: error.message,
      });
    }
  } else {
    sendResponse(res, 404, {
      success: false,
      message: "Route not found",
    });
  }
}

// Create and start the server
const PORT = process.env.PORT || 3000;
const server = http.createServer(requestHandler);

server.listen(PORT, () => {
  console.log(`\n🚀 To-Do List API Server running on http://localhost:${PORT}`);
  console.log(`📝 API Documentation:`);
  console.log(`   GET    /health          - Health check`);
  console.log(`   GET    /api/todos       - Get all tasks`);
  console.log(`   GET    /api/todos/:id   - Get a specific task`);
  console.log(`   POST   /api/todos       - Create a new task`);
  console.log(`   PUT    /api/todos/:id   - Update a task`);
  console.log(`   DELETE /api/todos/:id   - Delete a task\n`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("\nSIGTERM received, shutting down gracefully...");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});

process.on("SIGINT", () => {
  console.log("\nSIGINT received, shutting down gracefully...");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});
