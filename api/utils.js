import {
	api1, api2, api3
} from "@/utils/request.js"

export function getKeyValue(params) {
	return api1('/api/get_key_value/', params)
}

export function getNewAllAddress(data) {
	return api1('/api/area_list_detail/', data);
}

// app更新
export function appUpdate(params) {
	return api1('/zr/nz_app_version_update/', params)
}

// 文件上传
export function uploadFile(params) {
	return api1('/api/upload_file/', params)
}

// 地址
export function userCompanyDeliverAddressList(params) {
	return api1('/api/user_company_deliver_address_list/', params);
}
export function userCompanyDeliverAddressCreate(params) {
	return api1('/api/user_company_deliver_address_create/', params);
}
export function userCompanyDeliverAddressUpdate(params) {
	return api1('/api/user_company_deliver_address_update/', params);
}
export function userAddressList(params) {
	return api1('/api/user_address_list/', params)
}
export function wxLocation(params) {
	return api1('/wx/location/', params)
}

// 经销商名录
export function dealer(params) {
	return api1('/api/distributor_list/', params)
}

export function mgAreaListDetail(params) {
	return api1('/mg/mg_area_list_detail/',params)
}

export function aliVerify(params) {
	return api1('/api/ali_verify/', params)
}

export function areaByParent(params) {
	return api1('/api/area_by_parent/',params)
}