import App from './App'
import uviewPlus, {
	setConfig
} from '@/uni_modules/uview-plus'
// import * as Sentry from 'sentry-uniapp'
// Sentry.init({
// 	platform: "uni",
// 	dsn: 'https://6b48188b531d5962195a0cce5bb2126b@o4507139002597376.ingest.us.sentry.io/4507452345221120',
// 	debug: false,
// 	extraOptions: { onmemorywarning: false, onerror: false }
// });

// #ifdef VUE3
import {
	createSSRApp
} from 'vue'
import '@/utils/http.interceptor.js'
import {
	createPinia
} from 'pinia'
import persistedStatePlugin from 'pinia-plugin-persistedstate'

export function createApp() {
	const app = createSSRApp(App)
	app.use(uviewPlus)
	// 挂在pinia并且实现持久化管理
	const pinia = createPinia()
	pinia.use(({
		store
	}) => {
		const initialState = JSON.parse(JSON.stringify(store.$state));
		store.$reset = () => {
			store.$state = JSON.parse(JSON.stringify(initialState));
		}
	})
	pinia.use(persistedStatePlugin)
	
	app.use(pinia)
	return {
		app
	}
}
// #endif