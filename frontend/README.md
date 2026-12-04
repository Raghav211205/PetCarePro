# PetCare-Pro Frontend

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm install`

Installs the required dependencies for the project. You need to run this command before starting the application for the first time.

### `npm start`

Runs the app in the development mode.
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.
You will also see any lint errors in the console.

**Important:** Do not open the `index.html` file directly in your browser. This is a React application and needs to be started with the command above.

## Environment Variables

To connect to the backend API, you need to create a `.env` file in the `frontend` directory with the following content:

```
REACT_APP_API_URL=http://localhost:3000
```

Make sure your backend server is running on port 5000. If it's running on a different port, change the port in the `.env` file accordingly.
