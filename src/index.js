import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import 'core-js'

import App from './App'
import store from './store'
import './i18n'
import { SelectedFileProvider } from './utils/graphContext'
import { HashRouter } from 'react-router-dom'
createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <SelectedFileProvider>
      <HashRouter>
        <App />
      </HashRouter>
    </SelectedFileProvider>
  </Provider>,
)
