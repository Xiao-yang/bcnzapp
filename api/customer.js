import {
	api1
} from "@/utils/request.js"

export function merchantCustomerList(params) {
	return api1('/zr/merchant_customer_list/', params)
}
export function merchantCustomerCreate(params) {
	return api1('/zr/merchant_customer_create/', params)
}
export function merchantCustomerUpdate(params) {
	return api1('/zr/merchant_customer_update/', params)
}
export function merchantCustomerDetail(params) {
	return api1('/zr/merchant_customer_detail/', params)
}
export function merchantMyCustomerList(params) {
	return api1('/zr/merchant_my_customer_list_v2/', params)
}
export function merchantCustomerApplyCreate(params) {
	return api1('/zr/merchant_customer_apply_create/', params)
}
export function merchantCustomerApplyList(params) {
	return api1('/zr/merchant_customer_apply_list/', params)
}
export function merchantCustomerApplyDetail(params) {
	return api1('/zr/merchant_customer_apply_detail/', params)
}
export function merchantCustomerApplyAccept(params) {
	return api1('/zr/merchant_customer_apply_accept/', params)
}
export function merchantCustomerApplyReject(params) {
	return api1('/zr/merchant_customer_apply_reject/', params)
}
export function merchantCustomerLevelList(params) {
	return api1('/zr/merchant_customer_level_list/', params)
}
export function merchantCustomerLevelCreate(params) {
	return api1('/zr/merchant_customer_level_create/', params)
}
export function merchantCustomerLevelUpdate(params) {
	return api1('/zr/merchant_customer_level_update/', params)
}
export function merchantCustomerLevelDetail(params) {
	return api1('/zr/merchant_customer_level_detail/', params)
}
export function merchantCustomerLevelApplyList(params) {
	return api1('/zr/merchant_customer_level_apply_list/', params)
}
export function merchantCustomerLevelApplyCreate(params) {
	return api1('/zr/merchant_customer_level_apply_create/', params)
}
export function merchantCustomerLevelApplyDetail(params) {
	return api1('/zr/merchant_customer_level_apply_detail/', params)
}
export function merchantCustomerLevelApplyAccept(params) {
	return api1('/zr/merchant_customer_level_apply_accept/', params)
}
export function merchantCustomerLevelApplyReject(params) {
	return api1('/zr/merchant_customer_level_apply_reject/', params)
}
export function merchantWarehouseList(params) {
	return api1('/zr/merchant_warehouse_list/', params)
}
export function merchantGoodsList(params) {
	return api1('/zr/merchant_goods_list/', params)
}
export function merchantGoodsDetail(params) {
	return api1('/zr/merchant_goods_detail/', params)
}
export function merchantMyGoodsList(params) {
	return api1('/zr/merchant_my_goods_list_v2/', params)
}
export function merchantCustomerGoodsDetail(params) {
	return api1('/zr/merchant_customer_goods_detail/', params)
}
export function merchantCustomerLevelGoodsPriceList(params) {
	return api1('/zr/merchant_customer_level_goods_price_list/', params)
}
export function merchantCustomerLevelGoodsPriceSet(params) {
	return api1('/zr/merchant_customer_level_goods_price_set/', params)
}
export function merchantCustomerBlackGoodsList(params) {
	return api1('/zr/merchant_customer_black_goods_list/', params)
}
export function merchantCustomerDefaultGoodsPick(params) {
	return api1('/zr/merchant_customer_default_goods_pick/', params)
}
export function merchantCustomerLevelGoodsPriceBatchSet(params) {
	return api1('/zr/merchant_customer_level_goods_price_batch_set/', params)
}
export function merchantCustomerLevelGoodsPriceDetail(params) {
	return api1('/zr/merchant_customer_level_goods_price_detail/', params)
}
export function merchantCustomerSpecialGoodsPriceDetail(params) {
	return api1('/zr/merchant_customer_special_goods_price_detail/', params)
}
export function merchantCustomerSpecialGoodsPriceList(params) {
	return api1('/zr/merchant_customer_special_goods_price_list/', params)
}
export function merchantCustomerSpecialGoodsPriceSet(params) {
	return api1('/zr/merchant_customer_special_goods_price_set/', params)
}
export function merchantCustomerSpecialGoodsPriceBatchSet(params) {
	return api1('/zr/merchant_customer_special_goods_price_batch_set/', params)
}
export function merchantEmployeeGoodsCreate(params) {
	return api1('/zr/merchant_employee_goods_create/', params)
}
export function merchantEmployeeGoodsDelete(params) {
	return api1('/zr/merchant_employee_goods_delete/', params)
}
export function merchantEmployeeGoodsCreateBatch(params) {
	return api1('/zr/merchant_employee_goods_create_batch/', params)
}
export function merchantCustomerGoodsPriceApply(params) {
	return api1('/zr/merchant_customer_goods_price_apply/', params)
}
export function merchantCustomerGoodsPriceApplyList(params) {
	return api1('/zr/merchant_customer_goods_price_apply_list/', params)
}
export function merchantCustomerGoodsPriceApplyDetail(params) {
	return api1('/zr/merchant_customer_goods_price_apply_detail/', params)
}
export function merchantCustomerGoodsPriceApplyReject(params) {
	return api1('/zr/merchant_customer_goods_price_apply_reject/', params)
}
export function merchantCustomerGoodsPriceApplyAccept(params) {
	return api1('/zr/merchant_customer_goods_price_apply_accept/', params)
}
export function merchantCustomerGoodsList(params) {
	return api1('/zr/merchant_customer_goods_list/', params)
}
export function merchantCustomerPickGoods(params) {
	return api1('/zr/merchant_customer_pick_goods/', params)
}
export function merchantCustomerGoodsSeeInfo(params) {
	return api1('/zr/merchant_customer_goods_see_info_v2/', params)
}
export function merchantCustomerGoodsSeeSetting(params) {
	return api1('/zr/merchant_customer_goods_see_setting_v2/', params)
}
export function customerInfo(params) {
	return api1('/zr/customer_info/', params)
}
export function customerJoinCompany(params) {
	return api1('/zr/customer_join_company/', params)
}
export function customerJoinApplyList(params) {
	return api1('/zr/customer_join_apply_list/', params)
}
export function customerJoinApplyDetail(params) {
	return api1('/zr/customer_join_apply_detail/', params)
}
export function customerSwitch(params) {
	return api1('/zr/customer_switch/', params)
}
export function customerGoodsList(params) {
	return api1('/zr/customer_goods_list/', params)
}
export function merchantCustomerLevelGoodsPriceApply(params) {
	return api1('/zr/merchant_customer_level_goods_price_apply_v2/', params)
}
export function employeeGoodsRecovery(params) {
	return api1('/zr/employee_goods_recovery/', params)
}
export function merchantApiGoodsListV2(params) {
	return api1('/zr/merchant_api_goods_list_v2/', params)
}
