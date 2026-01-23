# Backend - Collaborative Annotation System

This directory contains the Node.js, Express, and Socket.IO backend for the Collaborative Document Annotation System.

## Features

- **REST API:** For handling documents, users, and annotations.
- **WebSocket Server:** For real-time collaboration using Socket.IO.
- **MongoDB Integration:** Uses Mongoose for elegant data modeling and persistence.

## API Endpoints

- `POST /api/documents/upload`: Upload a new document.
- `GET /api/documents/:id`: Fetch a single document's content.
- `GET /api/annotations/:documentId`: Fetch all annotations for a given document.
- `POST /api/annotations`: Create a new annotation and broadcast it to clients.

## Real-Time Events

- **Client -> Server:** `document:join`, `document:leave`
- **Server -> Client:** `annotation:new`

## How to Run

1.  Install dependencies:
    ```bash
    npm install
    ```
2.  Create a `.env` file in this directory with the following variables:
    ```
    MONGO_URI=<Your_MongoDB_Connection_String>
    PORT=5000
    CORS_ORIGIN=http://localhost:3000
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
    (This will use `nodemon` for auto-reloading)

4.  Start the production server:
    ```bash
    npm start
    ```