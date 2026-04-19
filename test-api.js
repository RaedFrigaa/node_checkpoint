const http = require("http");

// Utility function to make HTTP requests
function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "localhost",
      port: 3000,
      path: path,
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    const req = http.request(options, (res) => {
      let responseData = "";

      res.on("data", (chunk) => {
        responseData += chunk;
      });

      res.on("end", () => {
        try {
          const parsed = JSON.parse(responseData);
          resolve({
            statusCode: res.statusCode,
            data: parsed,
          });
        } catch (error) {
          resolve({
            statusCode: res.statusCode,
            data: responseData,
          });
        }
      });
    });

    req.on("error", reject);

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

// Test suite
async function runTests() {
  console.log("\n📋 To-Do List API Test Suite\n");
  console.log("Make sure the server is running: npm run server\n");
  console.log("=".repeat(70));

  let testsPassed = 0;
  let testsFailed = 0;
  let taskIds = [];

  try {
    // Clear all existing tasks first
    console.log("\n🧹 Clearing existing tasks...");
    let response = await makeRequest("GET", "/api/todos");
    const existingTasks = response.data.data || [];
    for (const task of existingTasks) {
      await makeRequest("DELETE", `/api/todos/${task.id}`);
    }
    console.log(`Cleared ${existingTasks.length} existing tasks\n`);

    // Test 1: Health check
    console.log("\n✓ Test 1: Health Check");
    response = await makeRequest("GET", "/health");
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 200) testsPassed++;
    else testsFailed++;

    // Test 2: Get all tasks (should be empty now)
    console.log("\n✓ Test 2: Get all tasks (now empty)");
    response = await makeRequest("GET", "/api/todos");
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 200 && response.data.count === 0) testsPassed++;
    else testsFailed++;

    // Test 3: Create first task
    console.log("\n✓ Test 3: Create first task");
    const task1 = { title: "Buy groceries" };
    response = await makeRequest("POST", "/api/todos", task1);
    taskIds[0] = response.data.data.id;
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 201 && response.data.data.id) testsPassed++;
    else testsFailed++;

    // Test 4: Create second task
    console.log("\n✓ Test 4: Create second task");
    const task2 = { title: "Learn Node.js", completed: false };
    response = await makeRequest("POST", "/api/todos", task2);
    taskIds[1] = response.data.data.id;
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 201 && response.data.data.id) testsPassed++;
    else testsFailed++;

    // Test 5: Create third task
    console.log("\n✓ Test 5: Create third task");
    const task3 = { title: "Complete checkpoint project" };
    response = await makeRequest("POST", "/api/todos", task3);
    taskIds[2] = response.data.data.id;
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 201 && response.data.data.id) testsPassed++;
    else testsFailed++;

    // Test 6: Get all tasks (should have 3 now)
    console.log("\n✓ Test 6: Get all tasks");
    response = await makeRequest("GET", "/api/todos");
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 200 && response.data.count === 3) testsPassed++;
    else testsFailed++;

    // Test 7: Get specific task
    console.log(`\n✓ Test 7: Get specific task (ID ${taskIds[0]})`);
    response = await makeRequest("GET", `/api/todos/${taskIds[0]}`);
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 200 && response.data.data.id === taskIds[0])
      testsPassed++;
    else testsFailed++;

    // Test 8: Update task - mark as completed
    console.log(`\n✓ Test 8: Update task ${taskIds[0]} (mark as completed)`);
    response = await makeRequest("PUT", `/api/todos/${taskIds[0]}`, {
      completed: true,
    });
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 200 && response.data.data.completed === true)
      testsPassed++;
    else testsFailed++;

    // Test 9: Update task - change title
    console.log(`\n✓ Test 9: Update task ${taskIds[1]} (change title)`);
    response = await makeRequest("PUT", `/api/todos/${taskIds[1]}`, {
      title: "Master Node.js",
    });
    console.log(`Status: ${response.statusCode}`);
    if (
      response.statusCode === 200 &&
      response.data.data.title === "Master Node.js"
    )
      testsPassed++;
    else testsFailed++;

    // Test 10: Validation error - empty title
    console.log("\n✓ Test 10: Validation error - empty title");
    response = await makeRequest("POST", "/api/todos", { title: "" });
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 400) testsPassed++;
    else testsFailed++;

    // Test 11: Validation error - invalid completed type
    console.log("\n✓ Test 11: Validation error - invalid completed type");
    response = await makeRequest("POST", "/api/todos", {
      title: "Test task",
      completed: "yes",
    });
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 400) testsPassed++;
    else testsFailed++;

    // Test 12: Delete task
    console.log(`\n✓ Test 12: Delete task ${taskIds[1]}`);
    response = await makeRequest("DELETE", `/api/todos/${taskIds[1]}`);
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 200) testsPassed++;
    else testsFailed++;

    // Test 13: Get all tasks after deletion (should have 2)
    console.log("\n✓ Test 13: Get all tasks after deletion");
    response = await makeRequest("GET", "/api/todos");
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 200 && response.data.count === 2) testsPassed++;
    else testsFailed++;

    // Test 14: Try to get deleted task (404)
    console.log(`\n✓ Test 14: Try to get deleted task ${taskIds[1]} (404)`);
    response = await makeRequest("GET", `/api/todos/${taskIds[1]}`);
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 404) testsPassed++;
    else testsFailed++;

    // Test 15: Try to update non-existent task (404)
    console.log("\n✓ Test 15: Try to update non-existent task (404)");
    response = await makeRequest("PUT", "/api/todos/999", {
      title: "Non-existent",
    });
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 404) testsPassed++;
    else testsFailed++;

    // Test 16: Try to delete non-existent task (404)
    console.log("\n✓ Test 16: Try to delete non-existent task (404)");
    response = await makeRequest("DELETE", "/api/todos/999");
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 404) testsPassed++;
    else testsFailed++;

    // Test 17: Invalid route (404)
    console.log("\n✓ Test 17: Invalid route (404)");
    response = await makeRequest("GET", "/api/invalid");
    console.log(`Status: ${response.statusCode}`);
    if (response.statusCode === 404) testsPassed++;
    else testsFailed++;
  } catch (error) {
    console.error("\n❌ Error running tests:", error.message);
    console.error("Make sure the server is running: npm run server");
  }

  // Summary
  console.log("\n" + "=".repeat(70));
  console.log("\n📊 Test Results");
  console.log(`✅ Passed: ${testsPassed}`);
  console.log(`❌ Failed: ${testsFailed}`);
  console.log(`📈 Total:  ${testsPassed + testsFailed}\n`);

  process.exit(testsFailed > 0 ? 1 : 0);
}

// Run tests
runTests();
