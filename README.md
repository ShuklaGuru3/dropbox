# Dropbox Clone - Full Stack Application

A simplified Dropbox-like file storage application built with Spring Boot (Backend) and React (Frontend).

## 🎯 Project Overview

This application allows users to upload, view, and download files through a web interface. It implements a RESTful API backend and a modern React frontend with Material UI.

## ✨ Features

### Backend
- ✅ **Upload File** - REST API endpoint to upload files
- ✅ **Get List of All Files** - REST API endpoint to retrieve all uploaded files
- ✅ **Download File** - REST API endpoint to download files
- ✅ File type restrictions (`.txt`, `.png`, `.jpg`, `.jpeg`, `.json`, `.pdf`)
- ✅ Comprehensive error handling and validation
- ✅ Persistent storage using PostgreSQL
- ✅ Local file system storage

### Frontend
- ✅ **User Home Page** - Lists all uploaded files with metadata
- ✅ **File Upload** - Easy file upload with drag-and-drop support
- ✅ **File Viewer** - Click on files to view contents in a new page
- ✅ **File Download** - Download files directly from the interface
- ✅ File type restrictions enforced
- ✅ Modern, responsive UI with Material UI

## 🛠️ Technologies

### Backend
- **Language**: Java 17
- **Framework**: Spring Boot 3.3.5
- **Database**: PostgreSQL
- **Build Tool**: Maven
- **Storage**: Local file system

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **UI Library**: Material UI (MUI)
- **HTTP Client**: Axios
- **Routing**: React Router

## 📋 Prerequisites

- Java 17 or higher
- Maven 3.6+
- Node.js 16+ and npm
- PostgreSQL 12+ (or Docker for containerized setup)
- Git

## 🚀 Quick Start

### Option 1: Using Docker (Recommended)

1. **Clone the repository**
   ```bash
   git clone https://github.com/ShuklaGuru3/dropbox.git
   cd dropbox
   ```

2. **Start PostgreSQL using Docker**
   ```bash
   docker-compose up -d
   ```
   This will start PostgreSQL on port 5432.

3. **Configure Database** (if needed)
   - Update `src/main/resources/application.properties` with your PostgreSQL credentials
   - Default configuration:
     - Database: `dropbox`
     - Username: `postgres`
     - Password: `postgres`
     - Port: `5432`

4. **Start Backend**
   ```bash
   mvn spring-boot:run
   ```
   Backend will run on `http://localhost:8080`

5. **Start Frontend** (in a new terminal)
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Frontend will run on `http://localhost:3000`

6. **Access the Application**
   - Open `http://localhost:3000` in your browser

### Option 2: Manual Setup

1. **Setup PostgreSQL Database**
   ```sql
   CREATE DATABASE dropbox;
   ```

2. **Configure Backend**
   - Update `src/main/resources/application.properties`:
     ```properties
     spring.datasource.url=jdbc:postgresql://localhost:5432/dropbox
     spring.datasource.username=your_username
     spring.datasource.password=your_password
     ```

3. **Start Backend**
   ```bash
   mvn spring-boot:run
   ```

4. **Start Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## 📁 Project Structure

```
dropbox/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── org/example/dropbox/
│   │   │       ├── controller/      # REST API controllers
│   │   │       ├── service/         # Business logic
│   │   │       ├── repository/      # Data access layer
│   │   │       ├── model/           # Entity models
│   │   │       └── exception/      # Custom exceptions & handlers
│   │   └── resources/
│   │       └── application.properties
│   └── test/                        # Test files
├── frontend/
│   ├── src/
│   │   ├── components/              # React components
│   │   ├── services/                # API service
│   │   └── App.jsx                  # Main app component
│   └── package.json
├── storage/                         # Uploaded files storage (gitignored)
├── pom.xml                          # Maven configuration
├── docker-compose.yml               # Docker setup
└── README.md
```

## 🔌 API Endpoints

### Upload File
```
POST /api/files
Content-Type: multipart/form-data
Body: file (form-data)
```

### Get All Files
```
GET /api/files
Response: List<FileMeta>
```

### Get File Metadata
```
GET /api/files/{id}
Response: FileMeta
```

### Download File
```
GET /api/files/{id}/download
Response: File (binary)
```

## 📝 Supported File Types

- **Images**: `.png`, `.jpg`, `.jpeg`
- **Text**: `.txt`
- **Data**: `.json`
- **Documents**: `.pdf`

Maximum file size: **10MB**

## 🧪 Testing

### Backend API Testing with cURL

**Upload a file:**
```bash
curl -X POST http://localhost:8080/api/files \
  -F "file=@/path/to/your/file.png"
```

**Get all files:**
```bash
curl http://localhost:8080/api/files
```

**Get file metadata:**
```bash
curl http://localhost:8080/api/files/1
```

**Download file:**
```bash
curl http://localhost:8080/api/files/1/download --output downloaded_file.png
```

## 🐳 Docker Setup

The project includes a `docker-compose.yml` file for easy PostgreSQL setup:

```yaml
services:
  postgres:
    image: postgres:15
    environment:
      POSTGRES_DB: dropbox
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
```

To start: `docker-compose up -d`  
To stop: `docker-compose down`

## 🔒 Error Handling

The application includes comprehensive error handling:

- **400 Bad Request** - Invalid file type, empty file, etc.
- **404 Not Found** - File not found
- **413 Payload Too Large** - File size exceeds limit
- **500 Internal Server Error** - Server errors

All errors return a consistent JSON format:
```json
{
  "timestamp": "2025-11-14T...",
  "status": 400,
  "error": "Invalid File",
  "message": "File type '.exe' is not allowed...",
  "path": "/api/files"
}
```

## 📦 Building for Production

### Backend
```bash
mvn clean package
java -jar target/dropbox-1.0.0.jar
```

### Frontend
```bash
cd frontend
npm run build
# Serve the dist/ directory with a web server
```

## 🗂️ Database Schema

The application uses a single table `file_meta`:

- `id` (BIGINT, PRIMARY KEY)
- `original_name` (VARCHAR)
- `stored_name` (VARCHAR, UNIQUE)
- `content_type` (VARCHAR)
- `size` (BIGINT)
- `storage_path` (VARCHAR)
- `created_at` (TIMESTAMP)

## 🚨 Important Notes

- The `storage/` directory contains uploaded files and is gitignored
- Database credentials should be configured in `application.properties`
- For production, use environment variables for sensitive configuration
- File uploads are stored locally in the `storage/` directory

## 📄 License

This project is created as part of an interview assignment.

## 👤 Author

Guruprasad Shukla

## 🔗 Repository

https://github.com/ShuklaGuru3/dropbox

