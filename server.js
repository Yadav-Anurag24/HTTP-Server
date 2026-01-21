/**
 * ============================================================================
 * HTTP SERVER WITH EXPRESS.JS - COMPLETE GUIDE TO ALL HTTP METHODS
 * ============================================================================
 * 
 * This server demonstrates all standard HTTP methods and their proper usage.
 * HTTP (Hypertext Transfer Protocol) defines a set of request methods to 
 * indicate the desired action to be performed on a given resource.
 * 
 * HTTP Methods Overview:
 * ----------------------
 * 1. GET     - Retrieve data from server (Read)
 * 2. POST    - Submit data to server (Create)
 * 3. PUT     - Update/Replace entire resource
 * 4. PATCH   - Partial update of resource
 * 5. DELETE  - Remove a resource
 * 6. HEAD    - Same as GET but without response body
 * 7. OPTIONS - Describe communication options
 * 8. TRACE   - Loop-back test along the path
 * 9. CONNECT - Establish tunnel to server (rarely used in REST APIs)
 * 
 * ============================================================================
 */

const express = require('express');
const app = express();
const PORT = 3000;

// ============================================================================
// MIDDLEWARE SETUP
// ============================================================================

/**
 * express.json() - Parses incoming requests with JSON payloads
 * This middleware is essential for handling POST, PUT, and PATCH requests
 * that send data in JSON format in the request body.
 */
app.use(express.json());

/**
 * express.urlencoded() - Parses incoming requests with URL-encoded payloads
 * Used for handling form submissions (application/x-www-form-urlencoded)
 */
app.use(express.urlencoded({ extended: true }));

/**
 * Custom Logging Middleware
 * Logs every incoming request with timestamp, method, and URL
 */
app.use((req, res, next) => {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${req.method} ${req.url}`);
    next();
});

// ============================================================================
// IN-MEMORY DATABASE (For demonstration purposes)
// ============================================================================

let users = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'admin' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'user' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'user' }
];

let nextId = 4;

// ============================================================================
// HTTP METHOD: GET
// ============================================================================
/**
 * GET Method
 * ----------
 * Purpose: Retrieve data from the server
 * 
 * Characteristics:
 * - Safe: Does not modify server data
 * - Idempotent: Multiple identical requests have the same effect
 * - Cacheable: Responses can be cached
 * - Can have query parameters but NO request body
 * 
 * Common Use Cases:
 * - Fetching a list of resources
 * - Fetching a single resource by ID
 * - Searching/filtering resources with query parameters
 * 
 * Status Codes:
 * - 200 OK: Successful retrieval
 * - 404 Not Found: Resource doesn't exist
 */

// GET all users
app.get('/api/users', (req, res) => {
    /**
     * This endpoint returns all users.
     * Query parameters can be used for filtering, sorting, and pagination.
     * 
     * Example URLs:
     * - GET /api/users              -> Returns all users
     * - GET /api/users?role=admin   -> Returns users with admin role
     * - GET /api/users?limit=10     -> Returns first 10 users
     */
    
    const { role, limit } = req.query;
    
    let result = [...users];
    
    // Filter by role if provided
    if (role) {
        result = result.filter(user => user.role === role);
    }
    
    // Apply limit if provided
    if (limit) {
        result = result.slice(0, parseInt(limit));
    }
    
    res.status(200).json({
        success: true,
        count: result.length,
        data: result,
        message: 'GET: Successfully retrieved all users'
    });
});

// GET a single user by ID
app.get('/api/users/:id', (req, res) => {
    /**
     * This endpoint returns a single user by their ID.
     * The :id is a route parameter (dynamic segment).
     * 
     * Example: GET /api/users/1 -> Returns user with id 1
     */
    
    const userId = parseInt(req.params.id);
    const user = users.find(u => u.id === userId);
    
    if (!user) {
        return res.status(404).json({
            success: false,
            message: `GET: User with ID ${userId} not found`
        });
    }
    
    res.status(200).json({
        success: true,
        data: user,
        message: 'GET: Successfully retrieved user'
    });
});

// ============================================================================
// HTTP METHOD: POST
// ============================================================================
/**
 * POST Method
 * -----------
 * Purpose: Submit data to the server to CREATE a new resource
 * 
 * Characteristics:
 * - NOT Safe: Modifies server data
 * - NOT Idempotent: Multiple identical requests create multiple resources
 * - NOT Cacheable (typically)
 * - Request body contains the data to create
 * 
 * Common Use Cases:
 * - Creating a new user/resource
 * - Submitting form data
 * - Uploading files
 * - Triggering operations (like sending emails)
 * 
 * Status Codes:
 * - 201 Created: Resource successfully created
 * - 400 Bad Request: Invalid data provided
 * - 409 Conflict: Resource already exists
 */

app.post('/api/users', (req, res) => {
    /**
     * This endpoint creates a new user.
     * The request body should contain user data in JSON format.
     * 
     * Example Request Body:
     * {
     *   "name": "New User",
     *   "email": "newuser@example.com",
     *   "role": "user"
     * }
     */
    
    const { name, email, role } = req.body;
    
    // Validation: Check if required fields are provided
    if (!name || !email) {
        return res.status(400).json({
            success: false,
            message: 'POST: Name and email are required fields'
        });
    }
    
    // Check if email already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return res.status(409).json({
            success: false,
            message: 'POST: User with this email already exists'
        });
    }
    
    // Create new user
    const newUser = {
        id: nextId++,
        name,
        email,
        role: role || 'user'
    };
    
    users.push(newUser);
    
    // Return 201 Created with the created resource
    res.status(201).json({
        success: true,
        data: newUser,
        message: 'POST: User created successfully'
    });
});

// ============================================================================
// HTTP METHOD: PUT
// ============================================================================
/**
 * PUT Method
 * ----------
 * Purpose: Update/Replace an ENTIRE resource
 * 
 * Characteristics:
 * - NOT Safe: Modifies server data
 * - Idempotent: Multiple identical requests have the same effect
 * - Replaces the entire resource (all fields must be provided)
 * - Can also create a resource if it doesn't exist (upsert)
 * 
 * Common Use Cases:
 * - Replacing an entire user profile
 * - Updating a complete document
 * - Full resource replacement
 * 
 * Status Codes:
 * - 200 OK: Resource updated successfully
 * - 201 Created: Resource was created (if didn't exist)
 * - 400 Bad Request: Invalid data provided
 * - 404 Not Found: Resource doesn't exist
 * 
 * Important: PUT replaces the ENTIRE resource. If you only send partial
 * data, the missing fields may be removed or set to null.
 */

app.put('/api/users/:id', (req, res) => {
    /**
     * This endpoint replaces an entire user resource.
     * ALL fields must be provided in the request body.
     * 
     * Example Request Body (complete replacement):
     * {
     *   "name": "Updated Name",
     *   "email": "updated@example.com",
     *   "role": "admin"
     * }
     */
    
    const userId = parseInt(req.params.id);
    const { name, email, role } = req.body;
    
    // Validation: PUT requires ALL fields for complete replacement
    if (!name || !email || !role) {
        return res.status(400).json({
            success: false,
            message: 'PUT: All fields (name, email, role) are required for complete replacement'
        });
    }
    
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
        // Option 1: Return 404 (resource not found)
        return res.status(404).json({
            success: false,
            message: `PUT: User with ID ${userId} not found`
        });
        
        // Option 2 (Alternative - Upsert): Create the resource if it doesn't exist
        // const newUser = { id: userId, name, email, role };
        // users.push(newUser);
        // return res.status(201).json({ success: true, data: newUser });
    }
    
    // Replace the entire resource
    users[userIndex] = {
        id: userId,  // Keep the same ID
        name,
        email,
        role
    };
    
    res.status(200).json({
        success: true,
        data: users[userIndex],
        message: 'PUT: User replaced successfully (complete update)'
    });
});

// ============================================================================
// HTTP METHOD: PATCH
// ============================================================================
/**
 * PATCH Method
 * ------------
 * Purpose: Partial update of a resource
 * 
 * Characteristics:
 * - NOT Safe: Modifies server data
 * - NOT necessarily Idempotent (depends on implementation)
 * - Only updates the fields provided in the request body
 * - More efficient than PUT for small updates
 * 
 * Common Use Cases:
 * - Updating just the email address
 * - Changing user status
 * - Toggling a single field
 * 
 * Status Codes:
 * - 200 OK: Resource updated successfully
 * - 400 Bad Request: Invalid data provided
 * - 404 Not Found: Resource doesn't exist
 * 
 * Important: Unlike PUT, PATCH only updates the fields that are sent.
 * Other fields remain unchanged.
 */

app.patch('/api/users/:id', (req, res) => {
    /**
     * This endpoint partially updates a user resource.
     * Only the provided fields will be updated.
     * 
     * Example Request Body (partial update - only email):
     * {
     *   "email": "newemail@example.com"
     * }
     */
    
    const userId = parseInt(req.params.id);
    const updates = req.body;
    
    // Check if any update data was provided
    if (Object.keys(updates).length === 0) {
        return res.status(400).json({
            success: false,
            message: 'PATCH: No update data provided'
        });
    }
    
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
        return res.status(404).json({
            success: false,
            message: `PATCH: User with ID ${userId} not found`
        });
    }
    
    // Merge existing user data with updates (partial update)
    // This preserves fields that weren't included in the request
    users[userIndex] = {
        ...users[userIndex],  // Keep existing fields
        ...updates,           // Override with provided fields
        id: userId            // Ensure ID cannot be changed
    };
    
    res.status(200).json({
        success: true,
        data: users[userIndex],
        message: 'PATCH: User partially updated successfully'
    });
});

// ============================================================================
// HTTP METHOD: DELETE
// ============================================================================
/**
 * DELETE Method
 * -------------
 * Purpose: Remove a resource from the server
 * 
 * Characteristics:
 * - NOT Safe: Modifies server data
 * - Idempotent: Deleting the same resource multiple times has same effect
 * - Usually no request body (resource identified by URL)
 * 
 * Common Use Cases:
 * - Deleting a user account
 * - Removing an item from a list
 * - Clearing data
 * 
 * Status Codes:
 * - 200 OK: Resource deleted (with response body)
 * - 204 No Content: Resource deleted (no response body)
 * - 404 Not Found: Resource doesn't exist
 */

app.delete('/api/users/:id', (req, res) => {
    /**
     * This endpoint deletes a user by ID.
     * 
     * Example: DELETE /api/users/1 -> Deletes user with id 1
     */
    
    const userId = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
        return res.status(404).json({
            success: false,
            message: `DELETE: User with ID ${userId} not found`
        });
    }
    
    // Remove user from array
    const deletedUser = users.splice(userIndex, 1)[0];
    
    // Option 1: Return 200 with deleted resource info
    res.status(200).json({
        success: true,
        data: deletedUser,
        message: 'DELETE: User deleted successfully'
    });
    
    // Option 2 (Alternative): Return 204 No Content
    // res.status(204).send();
});

// ============================================================================
// HTTP METHOD: HEAD
// ============================================================================
/**
 * HEAD Method
 * -----------
 * Purpose: Same as GET but returns ONLY headers (no response body)
 * 
 * Characteristics:
 * - Safe: Does not modify server data
 * - Idempotent: Multiple identical requests have the same effect
 * - Response body is empty
 * - All headers are the same as GET would return
 * 
 * Common Use Cases:
 * - Checking if a resource exists without downloading it
 * - Getting metadata (size, type, last modified) before downloading
 * - Checking if cached data is still valid
 * - Testing hyperlinks for validity
 * 
 * Status Codes:
 * - Same as GET (200, 404, etc.)
 */

app.head('/api/users', (req, res) => {
    /**
     * This endpoint returns headers for the users collection.
     * Useful for checking count or if resource exists without
     * transferring the entire response body.
     */
    
    res.set({
        'X-Total-Count': users.length,
        'X-Resource-Type': 'users',
        'Last-Modified': new Date().toUTCString()
    });
    
    // HEAD response should not have a body
    res.status(200).end();
});

app.head('/api/users/:id', (req, res) => {
    /**
     * Check if a specific user exists without retrieving the data.
     */
    
    const userId = parseInt(req.params.id);
    const user = users.find(u => u.id === userId);
    
    if (!user) {
        return res.status(404).end();
    }
    
    res.set({
        'X-User-Id': user.id,
        'X-User-Role': user.role,
        'Last-Modified': new Date().toUTCString()
    });
    
    res.status(200).end();
});

// ============================================================================
// HTTP METHOD: OPTIONS
// ============================================================================
/**
 * OPTIONS Method
 * --------------
 * Purpose: Describe the communication options for the target resource
 * 
 * Characteristics:
 * - Safe: Does not modify server data
 * - Idempotent: Multiple identical requests have the same effect
 * - Returns allowed methods and other capabilities
 * - Used in CORS preflight requests
 * 
 * Common Use Cases:
 * - CORS preflight requests (browser sends OPTIONS before actual request)
 * - Discovering which HTTP methods are allowed on a resource
 * - API capability discovery
 * 
 * Status Codes:
 * - 200 OK or 204 No Content
 * 
 * Important Headers:
 * - Allow: Lists the HTTP methods supported
 * - Access-Control-Allow-* headers for CORS
 */

app.options('/api/users', (req, res) => {
    /**
     * This endpoint returns the allowed methods for /api/users.
     * Important for CORS and API discovery.
     */
    
    res.set({
        'Allow': 'GET, POST, HEAD, OPTIONS',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    
    res.status(204).end();
});

app.options('/api/users/:id', (req, res) => {
    /**
     * This endpoint returns the allowed methods for a specific user resource.
     */
    
    res.set({
        'Allow': 'GET, PUT, PATCH, DELETE, HEAD, OPTIONS',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, PUT, PATCH, DELETE, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    
    res.status(204).end();
});

// ============================================================================
// HTTP METHOD: TRACE (Usually disabled for security)
// ============================================================================
/**
 * TRACE Method
 * ------------
 * Purpose: Performs a message loop-back test along the path to the target
 * 
 * Characteristics:
 * - Safe: Does not modify server data
 * - Idempotent: Multiple identical requests have the same effect
 * - Returns the received request in the response body
 * - Used for debugging and diagnostics
 * 
 * Common Use Cases:
 * - Debugging proxy chains
 * - Seeing how intermediate servers modify requests
 * 
 * SECURITY WARNING:
 * - TRACE is often disabled due to Cross-Site Tracing (XST) attacks
 * - Can be used to steal cookies and sensitive headers
 * - Most production servers disable this method
 * 
 * Status Codes:
 * - 200 OK
 */

app.trace('/api/trace', (req, res) => {
    /**
     * TRACE endpoint for debugging.
     * ⚠️ SECURITY: Disable in production!
     * 
     * This echoes back the received request, useful for debugging
     * to see exactly what the server received.
     */
    
    res.set('Content-Type', 'message/http');
    
    const traceResponse = `TRACE ${req.url} HTTP/1.1\r\n` +
        Object.entries(req.headers)
            .map(([key, value]) => `${key}: ${value}`)
            .join('\r\n');
    
    res.status(200).send(traceResponse);
});

// ============================================================================
// ROOT ENDPOINT - API Documentation
// ============================================================================

app.get('/', (req, res) => {
    res.status(200).json({
        title: 'HTTP Methods Demo Server',
        description: 'A comprehensive demonstration of all HTTP methods',
        version: '1.0.0',
        endpoints: {
            'GET /api/users': 'Retrieve all users (with optional query params: role, limit)',
            'GET /api/users/:id': 'Retrieve a specific user by ID',
            'POST /api/users': 'Create a new user',
            'PUT /api/users/:id': 'Replace an entire user (complete update)',
            'PATCH /api/users/:id': 'Partially update a user',
            'DELETE /api/users/:id': 'Delete a user',
            'HEAD /api/users': 'Get headers for users collection (no body)',
            'HEAD /api/users/:id': 'Check if user exists (no body)',
            'OPTIONS /api/users': 'Get allowed methods for users collection',
            'OPTIONS /api/users/:id': 'Get allowed methods for specific user',
            'TRACE /api/trace': 'Debug endpoint (echoes request back)'
        },
        httpMethods: {
            GET: {
                purpose: 'Retrieve data from server',
                safe: true,
                idempotent: true,
                cacheable: true
            },
            POST: {
                purpose: 'Create a new resource',
                safe: false,
                idempotent: false,
                cacheable: false
            },
            PUT: {
                purpose: 'Replace entire resource',
                safe: false,
                idempotent: true,
                cacheable: false
            },
            PATCH: {
                purpose: 'Partial update of resource',
                safe: false,
                idempotent: false,
                cacheable: false
            },
            DELETE: {
                purpose: 'Remove a resource',
                safe: false,
                idempotent: true,
                cacheable: false
            },
            HEAD: {
                purpose: 'GET without response body',
                safe: true,
                idempotent: true,
                cacheable: true
            },
            OPTIONS: {
                purpose: 'Describe communication options',
                safe: true,
                idempotent: true,
                cacheable: false
            },
            TRACE: {
                purpose: 'Loop-back test for debugging',
                safe: true,
                idempotent: true,
                cacheable: false
            }
        }
    });
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 Handler - Route not found
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Cannot ${req.method} ${req.url}`,
        hint: 'Visit GET / for API documentation'
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal Server Error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// ============================================================================
// START SERVER
// ============================================================================

app.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('HTTP METHODS DEMO SERVER');
    console.log('='.repeat(60));
    console.log(`Server running at: http://localhost:${PORT}`);
    console.log(`API Documentation: http://localhost:${PORT}/`);
    console.log('='.repeat(60));
    console.log('Available HTTP Methods:');
    console.log('  GET     - Retrieve data');
    console.log('  POST    - Create new resource');
    console.log('  PUT     - Replace entire resource');
    console.log('  PATCH   - Partial update');
    console.log('  DELETE  - Remove resource');
    console.log('  HEAD    - Headers only (no body)');
    console.log('  OPTIONS - Get allowed methods');
    console.log('  TRACE   - Debug loop-back');
    console.log('='.repeat(60));
});

module.exports = app;
