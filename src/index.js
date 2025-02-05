import React from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import 'core-js'

import App from './App'
import store from './store'
import './i18n'
import { Toaster } from 'sonner'
import { SelectedFileProvider } from './utils/graphContext'

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <SelectedFileProvider>
      <Toaster richColors position="top-right" closeButton/>
        <App />
    </SelectedFileProvider>
  </Provider>,
)
