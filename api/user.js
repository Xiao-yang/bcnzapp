import {
	api1, api2
} from "@/utils/request.js"


//获取用户协议articles_code
export function getAgreementDetail(params) {
	return api1('/api/agreement_article_detail/', params)
}
export function verifyImage(params) {
	return api1('/s/verify_image/', params)
}
//验证码登录
export function login(params) {
	return api1('/api/login_with_sms/', params)
}
export function loginWithEmployee(params) {
	return api1('/api/employee_login/', params)
}

export function loginWithPassword(params) {
	return api1('/api/login_with_password/', params)
}
//获取验证码
export function sendSmsCode(params) {
	return api1('/api/send_login_sms/', params)
}
//退出登录
export function logout(params) {
	return api1('/api/logout/', params)
}

export function apiUserInfo(params) {
	return api1('/api/userinfo/', params)
}

export function userinfoUpdate(params) {
	return api1('/api/userinfo_update/', params)
}

export function employeeCompanyList(params) {
	return api1('/api/employee_company_list/', params)
}

export function logoff(params) {
	return api1('/api/logoff/', params)
}

export function factoryEntryAdd(params) {
	return api1('/api/factory_entry_add/', params)
}

export function factoryEntryUpdate(params) {
	return api1('/api/factory_entry_update/', params)
}

export function factoryEntryDetail(params) {
	return api1('/api/factory_entry_detail/', params)
}

export function baiduCertOcr(params) {
	return api1('/api/baidu_cert_ocr/', params)
}

export function suggestPesticideCompanyList(params) {
	return api1('/api/suggest_pesticide_company_list/', params)
}

export function setKeyValue(params) {
	return api1('/api/set_key_value/', params)
}

export function getKeyValue(params) {
	return api1('/api/get_key_value/', params)
}

export function getKeyValueList(params) {
	return api1('/api/get_key_value_list/', params)
}

export function setPassword(params) {
	return api1('/api/set_password/', params)
}

export function sendResetCode(params) {
	return api1('/api/send_reset_code/', params)
}

export function usageGuidanceList(params) {
	return api1('/api/usage_guidance_list/', params)
}

export function usageGuidanceClassifyList(params) {
	return api1('/api/usage_guidance_classify_list/', params)
}