import { http, toast} from '@/uni_modules/uview-plus'
import { loginStore } from '@/store/login.js'
	
http.setConfig((config) => {
    config.showLoading = false
    config.timeout = 300000
    return config
})

http.interceptors.request.use(config => {
	const loginInfo = loginStore()
	config.header = {
		...config.header,
		'Token': loginInfo.token ? loginInfo.token : ''
	}
	return config
}, config => {
	return Promise.reject(config)
})