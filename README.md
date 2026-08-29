# ▶ PapiyaTube - YouTube Clone

A full-stack YouTube Clone built using the MERN stack. PapiyaTube allows
users to register and log in securely, browse videos, search and filter
videos, watch videos, interact using Like/Dislike, post comments, and
manage their own channel videos.

---

## 🚀 Features

### 🔐 User Authentication

- User Registration
- User Login
- Username, Email and Password validation
- JWT Authentication
- Protected backend routes
- Secure token-based access

### 🏠 Home Page

- YouTube-style header
- Hamburger menu and sidebar
- Recommended video grid
- Video thumbnails
- Video title
- Channel name
- View count
- Category filter buttons
- Responsive layout

### 🔎 Search and Filtering

- Search videos by title
- Category-based filtering
- Technology
- Education
- Music
- Gaming
- Sports
- News
- All Videos

### ▶️ Video Player

- Video playback
- Video title
- Video description
- Channel name
- View counter
- Like button
- Dislike button
- Share button
- Save button

### 💬 Comments

Users can:

- Add comments
- View comments
- Edit comments
- Delete comments

Comments are stored in MongoDB and associated with the selected video.

### 📺 Channel Management

- Create channel
- View channel information
- Display uploaded videos
- Create videos
- Read/view videos
- Edit videos
- Delete videos

### 📱 Responsive Design

The application is designed to work across:

- Desktop
- Tablet
- Mobile

---

## 🛠️ Technologies Used

### Frontend

- React
- Vite
- JavaScript
- CSS

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- CORS

### Development Tools

- Git
- GitHub
- Postman / API testing

---

## 📁 Project Structure

```text
YouTube_Clone
│
├── client
│   ├── src
│   │   ├── App.jsx
│   │   ├── Channel.jsx
│   │   ├── CreateVideo.jsx
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── App.css
│   │   └── ...
│   │
│   ├── package.json
│   └── vite.config.js
│
├── server
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── .env
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md

## 🎥 Demo Video

[▶️ Watch PapiyaTube Demo](https://youtu.be/Mv9S17s8k5w)

## 🐙 GitHub Repository

[🔗 View PapiyaTube on GitHub](https://github.com/papiyab14888-cell/YouTube_Clone)

## 🧪 Testing

The application was tested for the major user flows including:

- User registration and login
- JWT-protected operations
- Video browsing and playback
- Search and category filtering
- Like and dislike functionality
- Comment CRUD operations
- Channel management
- Video CRUD operations
- Responsive layout

## 📋 API Testing

The backend APIs were tested to verify authentication, video management,
comment management, channel operations, and protected routes.

Testing confirmed successful communication between the React frontend,
Express backend, and MongoDB database.

## 🔐 Security

JWT authentication is used to protect user-specific operations.

Sensitive environment variables such as the MongoDB connection string
and JWT secret are excluded from version control using `.gitignore`.

Protected routes require a valid authentication token.

## 🎨 Frontend

The frontend is developed with React and Vite.

It provides the user interface for authentication, video browsing,
search and filtering, video playback, comments, and channel management.