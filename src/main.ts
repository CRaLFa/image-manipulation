import { createApp } from 'vue'
// CSS のレイヤーの優先順位は読み込んだ順で決まるため、Vuetify を App より先に読み込む。
import vuetify from './plugins/vuetify'
import App from './App.vue'

createApp(App)
  .use(vuetify)
  .mount('#app')
