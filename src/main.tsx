import React from 'react';
import ReactDOM from 'react-dom/client';
import { CustomElementContext } from './customElement/CustomElementContext';
import { IntegrationApp } from './IntegrationApp';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Cannot find the root element. Please check your HTML.');
}

ReactDOM.createRoot(root).render(
  <React.StrictMode>
    <CustomElementContext height={560}>
      <IntegrationApp />
    </CustomElementContext>
  </React.StrictMode>
);
