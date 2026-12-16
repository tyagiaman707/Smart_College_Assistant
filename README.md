# Smart College Assistant – AI-Based College Information System

MERN (MongoDB, Express, React, Node.js) + unpdf + OpenAI (basic keyword RAG).

## Prerequisites
Node.js 20.11+, MongoDB running on localhost:27017.

## 1. Run the backend
    cd backend
    npm install
    # copy .env.example to .env and add your OPENAI_API_KEY
    npm start
Runs on http://localhost:8080. Without the key, login and CRUD still work.

## 2. Run the frontend
    cd frontend
    npm install
    npm run dev
Open http://localhost:5173

## Demo logins (created on first start)
admin / admin123 and student / student123

## How RAG works here
Upload PDF -> unpdf extracts text -> text split into ~800 character chunks -> chunks saved in MongoDB.
Question -> keywords matched against chunks -> top 3 chunks + question sent to OpenAI -> answer shown.
No matching chunks -> "not found" message and OpenAI is not called.

## REST API
- POST /api/auth/login
- GET/POST /api/categories, GET/PUT/DELETE /api/categories/{id}
- GET /api/documents?search=, POST /api/documents (multipart: file,title,description,category), GET/PUT/DELETE /api/documents/{id}, GET /api/documents/{id}/file
- POST /api/chat  {"question": "..."}

## Known simplifications (mention in viva)
Login returns the role and the React app guards the pages; the REST API itself is not token-protected. JWT middleware would be the next step.
Scanned (image-only) PDFs have no extractable text and are rejected.
