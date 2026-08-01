import {
	login,
	loginWithEmployee, 
	loginWithPassword,
	apiUserInfo
} from '@/api/user.js'
import {
	userPermission
} from "@/api/role.js"

import { handleImgUrl } from '@/utils/tools.js'
import { mqttConnect } from '@/utils/mqtt.js'
export const loginStore = defineStore('login', () => {
	//声明数据 state
	const userMobile = ref('')
	const identity = ref(0)
	const isLogin = ref(false)
	const token = ref('')
	const userInfo = ref({})
	const companyInfo = ref({})
	const permissionList = ref([])
	const isEmployee = ref(false)
	
	// 1.验证码登录
	const codeLogin = ((mobile, sms_code, type, password) => {
		if(identity.value === 2){ // 判断是厂商登录还是客户登录
			// 厂商登录判断是密码登录还是验证码登录
			if(type === 1){ // 验证码登录
				login({
				    phone_num: mobile,
					verify_code: sms_code
				}).then(res => {
					token.value = res.token
					getUserInfo()
				}).catch(err => {
					uni.$u.toast(err.msg);
				})
			}else{
				loginWithPassword({
					phone: mobile,
					password
				}).then(res => {
					token.value = res.token
					getUserInfo()
				}).catch(err => {
					uni.$u.toast(err.msg);
				})
			}
		}else{
			login({
			    phone_num: mobile,
				verify_code: sms_code
			}).then(res => {
				token.value = res.token
				uni.hideLoading();
				userMobile.value = res.user_mobile
				uni.reLaunch({
					url: "/pages/login/Invite/IdentitySwitch"
				})
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		}
	})
	
	// 2.密码登录
	const passwordLogin = ((phone, password) =>{
		loginWithPassword({
			phone,
			password
		}).then(res => {
			token.value = res.token
			if(identity.value === 0){ // 企业登录
				getUserInfo()
			}else{
				uni.hideLoading();
				userMobile.value = res.user_mobile
				uni.reLaunch({
					url: "/pages/login/Invite/IdentitySwitch"
				})
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	// 3.员工登录
	const employeeLogin = ((phone, password, company_id) =>{
		loginWithEmployee({
			phone,
			password,
			company_id
		}).then(res => {
			token.value = res.token
			isEmployee.value = true
			getUserInfo()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	// 获取用户信息
	const getUserInfo = ((companyData) =>{
		apiUserInfo().then(res => {
			userInfo.value = res
			// 设置用户聊天头像，进行压缩
			userInfo.value.avatar = handleImgUrl(userInfo.value.user_image)
			// 修改登录状态
			isLogin.value = true
			//#ifdef APP-PLUS
			// 登录成功连接mqtt
			mqttConnect(token.value, userInfo.value)
			//#endif
			// 获取用户权限菜单列表
			getUserPermission()
			if(identity.value === 0){ // 企业登录
				uni.reLaunch({
					url: "/pages/home/index"
				})
			}else if(identity.value === 2){ // 厂商入驻
				uni.reLaunch({
					url: "/pages/my/index"
				})
			} else{ // 客户登录
				if(companyData){ // 将客户进入的公司信息存本地
					companyInfo.value = companyData
				}
				
				uni.reLaunch({
					url: "/pages/mall/index"
				})
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		}).finally(() =>{
			uni.hideLoading();
		})
	})
	
	// 获取用户权限菜单列表
	const getUserPermission = ((companyData) =>{
		if(!isEmployee.value) return // 不是员工登录，无需获取权限列表
		userPermission({
			permission_path: "",
			permission_url: "",
			menu_id: 1
		}).then(res =>{
			permissionList.value = res
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	// 修改用户信息
	const updateUserInfo = ((item) =>{
		userInfo.value = item
		// 设置用户聊天头像，进行压缩
		userInfo.value.avatar = handleImgUrl(userInfo.value.user_image)
	})
	
	// 切换登录身份
	const changeID = ((item) =>{
		identity.value = item
	})

	return {
		userMobile,
		identity,
		isLogin,
		isEmployee,
		token,
		userInfo,
		companyInfo,
		permissionList,
		codeLogin,
		passwordLogin,
		employeeLogin,
		updateUserInfo,
		changeID,
		getUserInfo,
		getUserPermission
	}
}, {
	persist: {
		key: 'userData',
		storage: {
			getItem(key) {
				return uni.getStorageSync(key)
			},
			setItem(key, val) {
				uni.setStorageSync(key, val)
			}
		},
		paths: ['userMobile', 'identity', 'isLogin', 'isEmployee','token', 'userInfo', 'companyInfo', 'permissionList'], //指定数据持久化
	}
})