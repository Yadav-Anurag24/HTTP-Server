# HTTP Server with Express.js - Complete HTTP Methods Guide

A comprehensive HTTP server demonstrating all standard HTTP methods with detailed explanations.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start the server
npm start

# Start with auto-reload (development)
npm run dev
```

Server will run at: `http://localhost:3000`

---

## 📚 HTTP Methods Overview

| Method | Purpose | Safe | Idempotent | Cacheable |
|--------|---------|------|------------|-----------|
| GET | Retrieve data | ✅ | ✅ | ✅ |
| POST | Create resource | ❌ | ❌ | ❌ |
| PUT | Replace resource | ❌ | ✅ | ❌ |
| PATCH | Partial update | ❌ | ❌ | ❌ |
| DELETE | Remove resource | ❌ | ✅ | ❌ |
| HEAD | GET without body | ✅ | ✅ | ✅ |
| OPTIONS | Get allowed methods | ✅ | ✅ | ❌ |
| TRACE | Debug loop-back | ✅ | ✅ | ❌ |

### Key Terms:
- **Safe**: Does not modify server data
- **Idempotent**: Multiple identical requests have the same effect
- **Cacheable**: Response can be stored for future use

---

## 📖 Detailed HTTP Methods Explanation

### 1️⃣ GET Method
**Purpose**: Retrieve data from the server

```bash
# Get all users
curl http://localhost:3000/api/users

# Get all users with role 'admin'
curl "http://localhost:3000/api/users?role=admin"

# Get a specific user
curl http://localhost:3000/api/users/1
```

**Characteristics**:
- ✅ Safe - doesn't modify data
- ✅ Idempotent - same request = same result
- ✅ Cacheable - responses can be cached
- ❌ No request body (use query params instead)

**When to use**: Fetching resources, searching, filtering

---

### 2️⃣ POST Method
**Purpose**: Create a new resource

```bash
# Create a new user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "email": "alice@example.com", "role": "user"}'
```

**Characteristics**:
- ❌ Not safe - creates new data
- ❌ Not idempotent - each request creates a new resource
- ❌ Not cacheable
- ✅ Has request body with data to create

**When to use**: Creating users, submitting forms, uploading files

---

### 3️⃣ PUT Method
**Purpose**: Replace an entire resource

```bash
# Replace user with ID 1 (ALL fields required)
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name": "John Updated", "email": "john.new@example.com", "role": "admin"}'
```

**Characteristics**:
- ❌ Not safe - modifies data
- ✅ Idempotent - same PUT request = same result
- ❌ Not cacheable
- ⚠️ Replaces ENTIRE resource (must send all fields)

**When to use**: Complete resource replacement, updating all fields at once

**PUT vs PATCH**:
```
PUT:   Send ALL fields → Entire resource is replaced
PATCH: Send SOME fields → Only those fields are updated
```

---

### 4️⃣ PATCH Method
**Purpose**: Partial update of a resource

```bash
# Update only the email (other fields unchanged)
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"email": "newemail@example.com"}'
```

**Characteristics**:
- ❌ Not safe - modifies data
- ❌ Not necessarily idempotent
- ❌ Not cacheable
- ✅ Only updates provided fields

**When to use**: Updating single fields, toggling status, small changes

---

### 5️⃣ DELETE Method
**Purpose**: Remove a resource

```bash
# Delete user with ID 1
curl -X DELETE http://localhost:3000/api/users/1
```

**Characteristics**:
- ❌ Not safe - removes data
- ✅ Idempotent - deleting same resource multiple times = same result
- ❌ Not cacheable
- ❌ Usually no request body

**When to use**: Removing users, deleting files, clearing data

---

### 6️⃣ HEAD Method
**Purpose**: Same as GET but without response body

```bash
# Get headers for users collection
curl -I http://localhost:3000/api/users

# Check if user exists
curl -I http://localhost:3000/api/users/1
```

**Characteristics**:
- ✅ Safe - doesn't modify data
- ✅ Idempotent
- ✅ Cacheable
- ❌ No response body (only headers)

**When to use**: 
- Check if resource exists before downloading
- Get file size before download
- Validate cached data
- Check link validity

---

### 7️⃣ OPTIONS Method
**Purpose**: Describe communication options for a resource

```bash
# Get allowed methods for /api/users
curl -X OPTIONS http://localhost:3000/api/users -i
```

**Characteristics**:
- ✅ Safe
- ✅ Idempotent
- Returns `Allow` header with permitted methods

**When to use**:
- CORS preflight requests (browser automatically sends)
- API capability discovery
- Finding allowed methods

---

### 8️⃣ TRACE Method
**Purpose**: Loop-back test for debugging

```bash
curl -X TRACE http://localhost:3000/api/trace
```

**⚠️ Security Warning**: Usually disabled in production due to Cross-Site Tracing (XST) attacks.

---

## 📝 API Endpoints Summary

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | API documentation |
| `/api/users` | GET | Get all users |
| `/api/users/:id` | GET | Get user by ID |
| `/api/users` | POST | Create new user |
| `/api/users/:id` | PUT | Replace entire user |
| `/api/users/:id` | PATCH | Partial user update |
| `/api/users/:id` | DELETE | Delete user |
| `/api/users` | HEAD | Get collection headers |
| `/api/users/:id` | HEAD | Check if user exists |
| `/api/users` | OPTIONS | Get allowed methods |
| `/api/trace` | TRACE | Debug echo |

---

## 🔢 HTTP Status Codes Used

| Code | Meaning | When Used |
|------|---------|-----------|
| 200 | OK | Successful GET, PUT, PATCH, DELETE |
| 201 | Created | Successful POST (resource created) |
| 204 | No Content | Successful OPTIONS, HEAD (no body) |
| 400 | Bad Request | Invalid data provided |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Resource already exists (duplicate) |
| 500 | Internal Error | Server error |

---

## 🧪 Testing with cURL

```bash
# 1. GET all users
curl http://localhost:3000/api/users

# 2. POST - Create user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@test.com","role":"user"}'

# 3. PUT - Replace user (ALL fields required)
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Replaced","email":"replaced@test.com","role":"admin"}'

# 4. PATCH - Partial update
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"role":"superadmin"}'

# 5. DELETE
curl -X DELETE http://localhost:3000/api/users/1

# 6. HEAD
curl -I http://localhost:3000/api/users

# 7. OPTIONS
curl -X OPTIONS http://localhost:3000/api/users -i
```

---

## 📁 Project Structure

```
http-server/
├── package.json    # Project configuration
├── server.js       # Main server with all HTTP methods
└── README.md       # Documentation
```

## 📄 License

MIT
