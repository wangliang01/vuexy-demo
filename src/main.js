import '@core/scss/template/index.scss'
import '@styles/styles.scss'

import App from '@/App.vue'
import { createApp } from 'vue'
import { registerPlugins } from '@core/utils/plugins'
import { watchInitialLoader } from '@core/utils/initialLoader'
import { router } from '@/plugins/1.router'

// Styles



// Create vue app
const app = createApp(App)


// Register plugins
registerPlugins(app)

// Keep the initial loader visible until route data and charts have rendered.
watchInitialLoader(router)

// Mount vue app
app.mount('#app')
