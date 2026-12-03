import { createApp } from 'vue'
import { registerSW } from 'virtual:pwa-register'
import App from './App.vue'
import './styles/theme.css'
import './styles/base.css'
import './styles/controls.css'
import './styles/anim.css'
import './store/localize'

createApp(App).mount('#app')

// Offline + installable (Add to Home Screen on phones, "Add to Dock" / Install on Mac).
registerSW({ immediate: true })
