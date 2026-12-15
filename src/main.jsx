import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import OtaUpdateBanner from './components/OtaUpdateBanner';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <OtaUpdateBanner />
  </React.StrictMode>
);
