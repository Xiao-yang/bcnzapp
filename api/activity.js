import {
	api1
} from "@/utils/request.js"

export function adminCouponList(params) {
	return api1('/zr/admin_coupon_list/', params)
}

export function adminCouponDetail(params) {
	return api1('/zr/admin_coupon_detail/', params)
}

export function adminCouponCreate(params) {
	return api1('/zr/admin_coupon_create/', params)
}

export function adminCouponUpdate(params) {
	return api1('/zr/admin_coupon_update/', params)
}

export function adminCouponUserList(params) {
	return api1('/zr/admin_coupon_user_list/', params)
}

export function adminCouponUserCreate(params) {
	return api1('/zr/admin_coupon_user_create/', params)
}

export function adminCouponUserUpdate(params) {
	return api1('/zr/admin_coupon_user_update/', params)
}

export function merchantCouponList(params) {
	return api1('/zr/merchant_coupon_list/', params)
}

export function merchantCouponDetail(params) {
	return api1('/zr/merchant_coupon_detail/', params)
}

export function merchantCouponUserList(params) {
	return api1('/zr/merchant_coupon_user_list/', params)
}

export function merchantCouponUserCreate(params) {
	return api1('/zr/merchant_coupon_user_create/', params)
}

export function merchantCouponUserUpdate(params) {
	return api1('/zr/merchant_coupon_user_update/', params)
}

export function merchantEmployeeCouponList(params) {
	return api1('/zr/merchant_employee_coupon_list/', params)
}

export function merchantCouponUserCreateBath(params) {
	return api1('/zr/merchant_coupon_user_create_bath/', params)
}

export function registrationIntroductionList(params) {
	return api1('/zr/registration_introduction_list/', params)
}

export function registrationIntroductionListMachine(params) {
	return api1('/zr/registration_introduction_list_machine/', params)
}

export function merchantPromotionTransferListView(params) {
	return api1('/api/merchant_promotion_transfer_list_view/', params)
}

export function merchantPromotionTransferListMachineView(params) {
	return api1('/api/merchant_promotion_transfer_list_machine_view/', params)
}

export function merchantPromotionSharingBindingListView(params) {
	return api1('/api/merchant_promotion_sharing_binding_list_view/', params)
}