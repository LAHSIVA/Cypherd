@echo off
echo 🚀 Starting Cypherd Wallet Backend...
echo.

cd /d "%~dp0"

echo 📁 Current directory: %CD%
echo.

echo 🔍 Checking if node is available...
node --version
if %errorlevel% neq 0 (
    echo ❌ Node.js not found! Please install Node.js
    pause
    exit /b 1
)

echo.
echo 🔍 Checking if npm is available...
npm --version
if %errorlevel% neq 0 (
    echo ❌ npm not found! Please install Node.js with npm
    pause
    exit /b 1
)

echo.
echo 📦 Installing dependencies...
npm install

echo.
echo 🚀 Starting minimal server...
npm start

pause
