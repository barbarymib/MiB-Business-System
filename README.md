# MiB (Mobile in Business) - Complete Business Management System

A comprehensive business management system featuring a Progressive Web App (PWA), backend API, and admin panel. Built with React Native/Expo, Node.js/TypeScript, and React.

## 🚀 Features

### MiB PWA (Progressive Web App)
- **Cross-Platform**: Works on iOS, Android, and Web
- **Offline Support**: Service worker with caching strategies
- **Real-time Messaging**: Team communication with push notifications
- **Location Tracking**: Team member location services
- **Multi-language Support**: English and Arabic with RTL support
- **Theme Support**: Dark and Light modes
- **Push Notifications**: Real-time notifications for messages and updates

### MiB Backend API
- **RESTful API**: Built with Node.js and TypeScript
- **Database**: SQLite with full CRUD operations
- **Authentication**: JWT-based authentication
- **Real-time Updates**: WebSocket support
- **File Upload**: Support for images and documents
- **User Management**: Role-based access control

### Admin Panel
- **Dashboard**: Overview of system metrics
- **User Management**: Manage team members and permissions
- **Content Management**: Manage app content and settings
- **Real-time Monitoring**: Monitor system health and performance

## 📋 Prerequisites

### System Requirements
- Node.js (v16 or higher)
- npm or yarn
- Git
- Expo CLI (for mobile development)

### Development Tools
- VS Code or similar IDE
- Android Studio (for Android development)
- Xcode (for iOS development - macOS only)

## 🛠️ Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/mib-business-system.git
cd mib-business-system
```

### 2. Backend Setup (MiBBackend)
```bash
cd MiBBackend
npm install

# Create environment file
cp .env.example .env
# Edit .env with your configuration

# Build and start the server
npm run build
npm start
```

### 3. PWA Setup (MiBPWA)
```bash
cd MiBPWA
npm install

# Create environment file
cp .env.example .env
# Edit .env with your configuration

# Start development server
npm start

# For web development
npm run web
```

### 4. Admin Panel Setup (admin-panel)
```bash
cd admin-panel
npm install

# Start development server
npm run dev
```

## 📁 Project Structure

```
mib-business-system/
├── MiBBackend/           # Backend API (Node.js/TypeScript)
│   ├── src/
│   │   ├── controllers/  # API controllers
│   │   ├── database/     # Database models and migrations
│   │   ├── middleware/   # Express middleware
│   │   └── routes/       # API routes
│   ├── dist/            # Compiled JavaScript
│   └── package.json
│
├── MiBPWA/              # Progressive Web App (React Native/Expo)
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── contexts/    # React contexts
│   │   ├── screens/     # App screens
│   │   ├── services/    # API services
│   │   └── utils/       # Utility functions
│   ├── assets/         # Images, fonts, etc.
│   └── package.json
│
├── admin-panel/         # Admin Dashboard (React/Vite)
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # Page components
│   │   └── services/    # API services
│   └── package.json
│
└── README.md
```

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```
PORT=3000
NODE_ENV=development
JWT_SECRET=your-jwt-secret
DATABASE_URL=./database.sqlite
CORS_ORIGIN=http://localhost:8081
```

#### PWA (.env)
```
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
```

#### Admin Panel (.env)
```
VITE_API_URL=http://localhost:3000
VITE_APP_TITLE=MiB Admin
```

## 🚀 Production Deployment

### Quick Deployment
We provide automated deployment scripts for production:

```bash
# Deploy PWA to production
cd MiBPWA
chmod +x deploy.sh
./deploy.sh

# Optimize build for production
cd MiBPWA
chmod +x optimize-build.sh
./optimize-build.sh
```

### Detailed Deployment Guide
See [MiBPWA/DEPLOYMENT.md](MiBPWA/DEPLOYMENT.md) for comprehensive production deployment instructions including:
- VPS setup and configuration
- Nginx configuration with SSL
- Database setup
- Monitoring and maintenance
- Security best practices

## 📱 Development Commands

### Backend
```bash
npm start          # Start server
npm run build      # Build TypeScript
npm run dev        # Development mode with auto-reload
npm test           # Run tests
```

### PWA
```bash
npm start          # Start Expo development server
npm run web        # Run web version
npm run android    # Run on Android
npm run ios        # Run on iOS (macOS only)
npm run build:web  # Build for web production
```

### Admin Panel
```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
```

## 🔍 Testing

### Backend Testing
```bash
cd MiBBackend
npm test
```

### PWA Testing
```bash
cd MiBPWA
npm test
```

### Manual Testing
- Use the provided test files in `MiBPWA/public/` for API testing
- Check offline functionality by disabling network
- Test push notifications
- Verify multi-language support

## 📊 Monitoring & Maintenance

### Logs
```bash
# Backend logs
tail -f MiBBackend/logs/app.log

# Nginx logs (production)
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### Health Checks
```bash
# Backend health
curl http://localhost:3000/health

# PWA build status
curl http://localhost:8086
```

## 🔒 Security

### Best Practices
- Use environment variables for sensitive data
- Implement proper CORS configuration
- Use HTTPS in production
- Regular security updates
- Input validation and sanitization
- Rate limiting for API endpoints

### SSL Certificate Setup (Production)
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com
```

## 🌍 Internationalization

The system supports multiple languages:
- English (en)
- Arabic (ar) with RTL support

Add new languages by:
1. Adding translation files in `MiBPWA/src/translations/`
2. Updating language configuration in `TranslationContext.tsx`
3. Adding language switcher in UI

## 📱 PWA Features

### Service Worker
- Offline caching for static assets
- Background sync for messages
- Push notification handling
- Automatic updates

### Install Prompt
- Add to home screen functionality
- Native app-like experience
- Splash screen customization
- App icon configuration

## 🔄 API Documentation

### Authentication
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password"
}
```

### Messages
```http
GET /api/messages
Authorization: Bearer {token}

POST /api/messages
Authorization: Bearer {token}
Content-Type: application/json

{
  "content": "Hello team!",
  "recipientId": 123
}
```

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Find process using port
   sudo lsof -i :3000
   # Kill process
   sudo kill -9 PID
   ```

2. **Build Failures**
   ```bash
   # Clear cache
   npm cache clean --force
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Database Issues**
   ```bash
   # Reset database
   cd MiBBackend
   rm database.sqlite
   npm run setup
   ```

4. **CORS Errors**
   - Check CORS configuration in backend
   - Verify API URL in frontend .env files
   - Ensure proper origin headers

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue in the GitHub repository
- Check the [DEPLOYMENT.md](MiBPWA/DEPLOYMENT.md) for deployment issues
- Review [PRODUCTION_CHECKLIST.md](MiBPWA/PRODUCTION_CHECKLIST.md) for production readiness

## 🙏 Acknowledgments

- Built with [React Native](https://reactnative.dev/) and [Expo](https://expo.dev/)
- Backend powered by [Node.js](https://nodejs.org/) and [TypeScript](https://www.typescriptlang.org/)
- Admin panel built with [React](https://reactjs.org/) and [Vite](https://vitejs.dev/)
- Icons from [Expo Vector Icons](https://icons.expo.fyi/)

---

**Made with ❤️ by the MiB Team**