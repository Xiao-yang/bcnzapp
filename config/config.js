let config = {
	// appUrl: 'https://bcnz.net', // 正式环境
	appUrl: 'https://erp.tevv.com.cn', // 正式环境
	// appUrl: 'https://prod.erp.tevv.com.cn', // 测试环境
	// appUrl: 'https://test.erp.tevv.com.cn', // 测试环境
	// appUrl: 'http://192.168.177.126:8000', // 本地环境
	apiUrl: 'https://p-nz-api.tevv.com.cn',
	apiUrl1: 'https://p-nz-app.tevv.com.cn',
	webview: 'https://p-nz-app.tevv.com.cn',
}

if(uni.getStorageSync('storageConfig')){
	config = uni.getStorageSync('storageConfig')
}

export default config;
