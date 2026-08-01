import config from "@/config/config.js"
import { http, toast} from '@/uni_modules/uview-plus'
// import * as Sentry from 'sentry-uniapp'
// 是否网络不可用
function isNetworkError() {
	return new Promise(resolve => {
		uni.getNetworkType({
			success: function(res) {
				resolve(res.networkType === 'none')
			},
			fail: function(err) {
				resolve(false)
			}
		})
	})
}
export function api1(url, params, resolveType, type = 'post') {
	return new Promise((resolve, reject) => {
		const baseInfo = uni.getAppBaseInfo();
		let newParams = {
			...params,
		    VERSION: baseInfo.appVersion
		}
		http[type](config.appUrl + url, newParams).then(res => {
			if (Number(res.data.code) >= 0) {
				if (resolveType && resolveType === 1) {
					resolve(res.data)
				} else {
					resolve(res.data.data)
				}
			} else if(Number(res.data.code) === -9){
				uni.redirectTo({
					url: "/pages/login/phoneLogin"
				})
			} else {
				reject(res.data);
				// sentry监听接口报错
				// Sentry.captureException(res.data);
			}
		}).catch(err => {
			// sentry监听接口报错
			// Sentry.captureException(err);
			isNetworkError().then(isNone => {
				reject({
					msg: isNone ? '当前无网络，请检查后重试' : '网络请求失败，请检查后重试'
				});
			})
		})
	})
};

export function api2(url, params, resolveType, type = 'post', ) {
	return new Promise((resolve, reject) => {
		http[type](config.apiUrl + url, params).then(res => {
			if (res.data.code === '0') {
				resolve(res.data.data);
			} else {
				// error(res.data)
				reject(res.data);
			}
		}).catch(err => {
			isNetworkError().then(isNone => {
				reject({
					msg: isNone ? '当前无网络，请检查后重试' : '网络请求失败，请检查后重试'
				});
			})
		})
	})
};

export function api3(url, params, resolveType, type = 'post', ) {
	return new Promise((resolve, reject) => {
		http[type](config.apiUrl1 + url, params).then(res => {
			if (res.data.code >= '0') {
				if(resolveType && resolveType === 1){
					resolve(res.data);
				}else{
					resolve(res.data.data);
				}
			} else {
				reject(res.data);
			}
		}).catch(err => {
			isNetworkError().then(isNone => {
				reject({
					msg: isNone ? '当前无网络，请检查后重试' : '网络请求失败，请检查后重试'
				});
			})
		})
	})
};