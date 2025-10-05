#!/bin/bash

# MiB Business System - Production Setup Script
# This script automates the deployment of MiB PWA, Backend, and Admin Panel

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="MiB Business System"
PROJECT_DIR="$(pwd)"
BACKEND_DIR="$PROJECT_DIR/MiBBackend"
PWA_DIR="$PROJECT_DIR/MiBPWA"
ADMIN_DIR="$PROJECT_DIR/admin-panel"

# Functions
print_header() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

check_command() {
    if ! command -v $1 &> /dev/null; then
        print_error "$1 is not installed. Please install it first."
        exit 1
    fi
}

# Check prerequisites
print_header "Checking Prerequisites"
check_command node
check_command npm
check_command git

print_success "All prerequisites are installed"

# Check Node.js version
NODE_VERSION=$(node --version | cut -d'v' -f2)
REQUIRED_VERSION="16.0.0"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
    print_error "Node.js version $NODE_VERSION is too old. Please install version $REQUIRED_VERSION or higher."
    exit 1
fi

print_success "Node.js version $NODE_VERSION is compatible"

# Setup Backend
print_header "Setting up Backend (MiBBackend)"
cd "$BACKEND_DIR"

if [ ! -f "package.json" ]; then
    print_error "package.json not found in $BACKEND_DIR"
    exit 1
fi

print_warning "Installing backend dependencies..."
npm install

print_warning "Building backend..."
npm run build

if [ ! -f ".env" ]; then
    print_warning "Creating backend environment file..."
    cat > .env << EOF
PORT=3000
NODE_ENV=development
JWT_SECRET=your-jwt-secret-here
DATABASE_URL=./database.sqlite
CORS_ORIGIN=http://localhost:8081
EOF
    print_warning "Please edit $BACKEND_DIR/.env with your configuration"
fi

print_success "Backend setup completed"

# Setup PWA
print_header "Setting up PWA (MiBPWA)"
cd "$PWA_DIR"

if [ ! -f "package.json" ]; then
    print_error "package.json not found in $PWA_DIR"
    exit 1
fi

print_warning "Installing PWA dependencies..."
npm install

if [ ! -f ".env" ]; then
    print_warning "Creating PWA environment file..."
    cat > .env << EOF
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
EOF
    print_warning "Please edit $PWA_DIR/.env with your configuration"
fi

print_success "PWA setup completed"

# Setup Admin Panel
print_header "Setting up Admin Panel"
cd "$ADMIN_DIR"

if [ ! -f "package.json" ]; then
    print_error "package.json not found in $ADMIN_DIR"
    exit 1
fi

print_warning "Installing admin panel dependencies..."
npm install

if [ ! -f ".env" ]; then
    print_warning "Creating admin panel environment file..."
    cat > .env << EOF
VITE_API_URL=http://localhost:3000
VITE_APP_TITLE=MiB Admin Panel
EOF
    print_warning "Please edit $ADMIN_DIR/.env with your configuration"
fi

print_success "Admin Panel setup completed"

# Create development scripts
print_header "Creating Development Scripts"

# Create start script
cat > "$PROJECT_DIR/start-dev.sh" << 'EOF'
#!/bin/bash

# Start MiB Business System in development mode

echo "Starting MiB Backend..."
cd MiBBackend
npm start &
BACKEND_PID=$!

sleep 5

echo "Starting MiB PWA..."
cd ../MiBPWA
npm start &
PWA_PID=$!

echo "Starting Admin Panel..."
cd ../admin-panel
npm run dev &
ADMIN_PID=$!

echo "All services started!"
echo "Backend API: http://localhost:3000"
echo "PWA: http://localhost:8081"
echo "Admin Panel: http://localhost:5173"
echo ""
echo "Press Ctrl+C to stop all services"

# Wait for interrupt
trap "kill $BACKEND_PID $PWA_PID $ADMIN_PID; exit" INT
wait
EOF

# Create build script
cat > "$PROJECT_DIR/build-production.sh" << 'EOF'
#!/bin/bash

# Build MiB Business System for production

echo "Building Backend..."
cd MiBBackend
npm run build

echo "Building PWA for web..."
cd ../MiBPWA
npm run build:web

echo "Building Admin Panel..."
cd ../admin-panel
npm run build

echo "All builds completed!"
echo "PWA build: MiBPWA/web-build/"
echo "Admin build: admin-panel/dist/"
EOF

# Make scripts executable
chmod +x "$PROJECT_DIR/start-dev.sh"
chmod +x "$PROJECT_DIR/build-production.sh"

print_success "Development scripts created"

# Create README for quick start
cat > "$PROJECT_DIR/QUICK_START.md" << 'EOF'
# 🚀 Quick Start Guide

## Development Mode

```bash
# Start all services in development mode
./start-dev.sh
```

Access your applications:
- Backend API: http://localhost:3000
- PWA: http://localhost:8081  
- Admin Panel: http://localhost:5173

## Production Build

```bash
# Build all services for production
./build-production.sh
```

## Individual Services

### Backend Only
```bash
cd MiBBackend
npm start
```

### PWA Only
```bash
cd MiBPWA
npm start
```

### Admin Panel Only
```bash
cd admin-panel
npm run dev
```

## Environment Configuration

Before running, make sure to configure your environment files:

1. **Backend**: `MiBBackend/.env`
2. **PWA**: `MiBPWA/.env`
3. **Admin Panel**: `admin-panel/.env`

See the main README.md for detailed configuration options.

## Production Deployment

For production deployment, see:
- [PRODUCTION_DEPLOYMENT_GUIDE.md](PRODUCTION_DEPLOYMENT_GUIDE.md)
- [MiBPWA/DEPLOYMENT.md](MiBPWA/DEPLOYMENT.md)
- [MiBPWA/PRODUCTION_CHECKLIST.md](MiBPWA/PRODUCTION_CHECKLIST.md)
EOF

# Final instructions
print_header "Setup Completed Successfully!"

echo -e "${GREEN}🎉 $PROJECT_NAME has been set up successfully!${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Configure your environment files:"
echo "   - MiBBackend/.env"
echo "   - MiBPWA/.env"
echo "   - admin-panel/.env"
echo ""
echo "2. Start development:"
echo "   ./start-dev.sh"
echo ""
echo "3. Build for production:"
echo "   ./build-production.sh"
echo ""
echo "4. Read the documentation:"
echo "   - QUICK_START.md (this file)"
echo "   - README.md (main documentation)"
echo "   - PRODUCTION_DEPLOYMENT_GUIDE.md (production guide)"
echo ""
echo -e "${BLUE}Happy coding! 🚀${NC}"

# Return to original directory
cd "$PROJECT_DIR"