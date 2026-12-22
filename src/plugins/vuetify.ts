// Styles
import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'

// Vuetify
import { createVuetify } from 'vuetify'

export default createVuetify({
  // 既定の system では OS のダークモードに連動して配色が変わるため、light に固定する。
  theme: { defaultTheme: 'light' },
})
