# TROVE — Setup Instructions

## 1. Install Node.js and VS Code

- Download and install Node.js
- Download and install Visual Studio Code

## 2. Open the project

1. Extract the TROVE ZIP file.
2. Open the TROVE folder in VS Code (the folder containing `App.jsx` and `package.json`).

## 3. Install dependencies

Run these commands in the terminal:

npm.cmd install
cd backend
npm.cmd install

## 4. Create the .env file in the backend

Paste this into the .env file:
GEMINI_API_KEY=Your GEMINI KEY HERE
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_FALLBACK_MODEL=gemini-3.6-flash
COMPSAPI_KEY=YOUR COMPSAPI HERE

For the Gemini Key go to https://aistudio.google.com/apps
For COMPSAPI go here: https://compsapi.com

## 5. Start the backend

In the terminal run:

cd .\backend\
then
node server.js

Leave this terminal running.

## 6. Start the frontend

Open a second terminal in VS Code. Make sure it is in the main TROVE folder, not the backend folder.

Run:

npm.cmd run web

Leave this terminal running as well.

## 7. Open TROVE

Open your browser and go to http://localhost:5173/ on a PC.

Both terminals must remain running while using TROVE.

To open it on mobile, go to safari and copy the the Network section from the terminal when you ran npm.cmd run web. Its gonna look like an IP address followed by 5173. 

Both PC and Phone must be connected to same Wifi.
