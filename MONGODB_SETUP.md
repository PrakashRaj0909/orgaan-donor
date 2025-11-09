# Organ Donor App - MongoDB Setup Guide

## 🗄️ Database Setup

This app now uses **MongoDB** to store donor and receiver data with a Node.js/Express backend API.

### Option 1: Local MongoDB (Development)

1. **Install MongoDB Community Server**
   - Download from: https://www.mongodb.com/try/download/community
   - Install and start MongoDB service
   - Default connection: `mongodb://localhost:27017`

2. **Start the Backend Server**
   ```bash
   cd backend
   npm install
   npm start
   ```

3. **Start the React Native App**
   ```bash
   npm start
   ```

### Option 2: MongoDB Atlas (Production - Cloud)

1. **Create a Free MongoDB Atlas Account**
   - Go to: https://www.mongodb.com/cloud/atlas
   - Click "Try Free" and create an account

2. **Create a Cluster**
   - Choose FREE tier (M0)
   - Select a cloud provider and region close to you
   - Click "Create Cluster"

3. **Configure Database Access**
   - Go to "Database Access" → "Add New Database User"
   - Create username and password (save these!)
   - Give "Read and write to any database" privileges

4. **Configure Network Access**
   - Go to "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (for development)
   - For production, add specific IP addresses

5. **Get Connection String**
   - Go to "Database" → "Connect" → "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database password

6. **Update Backend Configuration**
   - Open `backend/.env`
   - Replace the MONGODB_URI with your Atlas connection string:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/organdonor?retryWrites=true&w=majority
   ```

7. **Start the Backend**
   ```bash
   cd backend
   npm start
   ```

## 📱 Running the App

### Terminal 1 - Backend Server
```bash
cd backend
npm start
```
You should see:
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:5000
```

### Terminal 2 - React Native App
```bash
npm start
```

## 🔌 API Endpoints

- **POST** `/api/donors/register` - Register a new donor
- **POST** `/api/donors/login` - Login as donor
- **GET** `/api/donors` - Get all donors
- **POST** `/api/receivers/register` - Register a new receiver
- **POST** `/api/receivers/login` - Login as receiver
- **GET** `/api/receivers` - Get all receivers
- **GET** `/api/health` - Check API health

## 🔐 Security Features

- ✅ Password hashing with bcrypt
- ✅ Email uniqueness validation
- ✅ Data validation on server
- ✅ CORS enabled for security
- ✅ Environment variables for sensitive data

## 💾 Data Storage

- **Primary Storage**: MongoDB (cloud or local)
- **Local Cache**: AsyncStorage (for offline access)
- **Data Sync**: Automatic sync with MongoDB on app start

## 🚀 Features

1. **Cloud Database**: All data stored in MongoDB
2. **Offline Support**: Local cache with AsyncStorage
3. **Real-time Sync**: Data syncs with server
4. **Secure Authentication**: Encrypted passwords
5. **RESTful API**: Clean API architecture

## 🔧 Troubleshooting

### Cannot connect to MongoDB
- Check if MongoDB is running (local setup)
- Verify connection string in `.env` file
- Check network access settings (Atlas)

### Backend server not starting
- Run `npm install` in backend folder
- Check if port 5000 is available
- Verify all dependencies are installed

### App cannot connect to backend
- Ensure backend server is running
- Check API_URL in `services/api.js`
- For Android emulator, use `http://10.0.2.2:5000/api`
- For iOS simulator, use `http://localhost:5000/api`

## 📝 Development Scripts

```bash
# Backend
cd backend
npm start          # Start server
npm run dev        # Start with auto-reload (nodemon)

# Frontend
npm start          # Start Expo
npm run android    # Run on Android
npm run ios        # Run on iOS
```

## 🌟 Benefits of MongoDB

✅ Scalable cloud database
✅ Free tier available (512MB storage)
✅ Automatic backups
✅ Built-in security
✅ Easy to scale as app grows
✅ Real-time data synchronization
✅ Professional database solution
