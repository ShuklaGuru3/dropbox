# Setup Guide

This guide will help you set up and run the Dropbox Clone application.

## Prerequisites Check

Before starting, ensure you have:
- ✅ Java 17+ installed (`java -version`)
- ✅ Maven installed (`mvn -version`)
- ✅ Node.js 16+ installed (`node -version`)
- ✅ Docker installed (optional, for PostgreSQL) (`docker --version`)

## Step-by-Step Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/ShuklaGuru3/dropbox.git
cd dropbox
```

### Step 2: Database Setup

#### Option A: Using Docker (Recommended)

1. Start PostgreSQL container:
   ```bash
   docker-compose up -d
   ```

2. Verify it's running:
   ```bash
   docker ps
   ```
   You should see `dropbox-postgres` container running.

3. The database is ready! Default credentials:
   - Database: `dropbox`
   - Username: `postgres`
   - Password: `postgres`
   - Port: `5432`

#### Option B: Manual PostgreSQL Setup

1. Install PostgreSQL on your system
2. Create a database:
   ```sql
   CREATE DATABASE dropbox;
   ```
3. Update `src/main/resources/application.properties` with your credentials

### Step 3: Configure Backend

1. Open `src/main/resources/application.properties`
2. Update database credentials if using manual setup:
   ```properties
   spring.datasource.username=your_username
   spring.datasource.password=your_password
   ```

### Step 4: Start Backend

1. From the project root directory:
   ```bash
   mvn spring-boot:run
   ```

2. Wait for the application to start. You should see:
   ```
   Started DropboxApplication in X.XXX seconds
   ```

3. Backend is now running on `http://localhost:8080`

### Step 5: Start Frontend

1. Open a new terminal window
2. Navigate to frontend directory:
   ```bash
   cd frontend
   ```

3. Install dependencies (first time only):
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Frontend is now running on `http://localhost:3000`

### Step 6: Access the Application

1. Open your browser
2. Navigate to `http://localhost:3000`
3. You should see the "My Files" page

## Verifying the Setup

### Test Backend API

Open a new terminal and test the API:

```bash
# Get all files (should return empty array initially)
curl http://localhost:8080/api/files

# Expected response: []
```

### Test Frontend

1. Go to `http://localhost:3000`
2. Click "Upload File"
3. Select a file (`.txt`, `.png`, `.jpg`, `.jpeg`, `.json`, or `.pdf`)
4. Click "Upload"
5. The file should appear in the list

## Troubleshooting

### Backend won't start

**Issue**: `Connection refused` or database error
- **Solution**: Make sure PostgreSQL is running
  - Docker: `docker-compose up -d`
  - Manual: Check PostgreSQL service is running

**Issue**: Port 8080 already in use
- **Solution**: Change port in `application.properties`:
  ```properties
  server.port=8081
  ```

### Frontend won't start

**Issue**: `npm install` fails
- **Solution**: Make sure Node.js 16+ is installed
  ```bash
  node --version
  ```

**Issue**: Port 3000 already in use
- **Solution**: Vite will automatically use the next available port

### Database Connection Issues

**Issue**: Cannot connect to database
- **Solution**: 
  1. Verify PostgreSQL is running
  2. Check credentials in `application.properties`
  3. For Docker: `docker-compose logs postgres`

## Stopping the Application

### Stop Frontend
- Press `Ctrl+C` in the frontend terminal

### Stop Backend
- Press `Ctrl+C` in the backend terminal

### Stop PostgreSQL (Docker)
```bash
docker-compose down
```

To remove data volume as well:
```bash
docker-compose down -v
```

## Next Steps

- Upload some test files
- Try viewing different file types
- Test the download functionality
- Check the database to see stored metadata

## Need Help?

- Check the main [README.md](README.md) for more details
- Review error messages in the console
- Check browser console (F12) for frontend errors
- Check application logs for backend errors

