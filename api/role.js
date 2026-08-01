import {
	api1
} from "@/utils/request.js"


export function merchantMenuList(params) {
	return api1('/zr/merchant_menu_list/', params)
}
export function merchantMenuListAll(params) {
	return api1('/zr/merchant_menu_list_all/', params)
}
export function merchantMenuCreate(params) {
	return api1('/zr/merchant_menu_create/', params)
}
export function merchantMenuUpdate(params) {
	return api1('/zr/merchant_menu_update/', params)
}
export function merchantRoleList(params) {
	return api1('/zr/merchant_role_list/', params)
}
export function merchantRoleCreate(params) {
	return api1('/zr/merchant_role_create/', params)
}
export function merchantRoleUpdate(params) {
	return api1('/zr/merchant_role_update/', params)
}
export function merchantUserRoleList(params) {
	return api1('/zr/merchant_user_role_list/', params)
}
export function merchantUserList(params) {
	return api1('/zr/merchant_user_list/', params)
}
export function merchantUserRoleSwitch(params) {
	return api1('/zr/merchant_user_role_switch/', params)
}
export function merchantUserRoleUpdate(params) {
	return api1('/zr/merchant_user_role_update/', params)
}
export function merchantUserRoleStatusUpdate(params) {
	return api1('/zr/merchant_user_role_status_update/', params)
}
export function userPermission(params) {
	return api1('/zr/merchant_permission_list/', params)
}
export function merchantUserCurrentRole(params) {
	return api1('/zr/merchant_user_current_role/', params)
}
