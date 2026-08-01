import {
	api1
} from "@/utils/request.js"

export function goodsDetail(params) {
	return api1('/zr/merchant_api_goods_detail/ ', params)
}
export function mallPesticideCertTagInfo(params) {
	return api1('/api/mall_pesticide_cert_tag_info/', params)
}

export function getKeyValue(params) {
	return api1('/api/get_key_value/', params)
}

export function setKeyValue(params) {
	return api1('/api/set_key_value/', params)
}

export function mallGoodsUpdate(params) {
	return api1('/api/mall_goods_update/', params)
}

export function mallCategoryList(params) {
	return api1('/api/mall_category_list/', params)
}

export function mallGoodsList(params) {
	return api1('/api/mall_goods_list/', params)
}

export function employeeGoodsLibraryList(params) {
	return api1('/api/employee_goods_library_list/', params)
}

export function publicStreamAdPlayList (params) {
	return api1('/ad/public_stream_ad_play_list/', params)
}

export function goodsSpecList (params) {
	return api1('/api/goods_spec_list/', params)
}

export function goodsSpecCreate(params) {
	return api1('/api/goods_spec_create/', params)
}

export function goodsSpecUpdate(params) {
	return api1('/api/goods_spec_update/', params)
}

export function goodsSpecDetail(params) {
	return api1('/api/goods_spec_detail/', params)
}

export function goodsSpecDelete(params) {
	return api1('/api/goods_spec_delete/', params)
}

export function mallGoodsSpec(params) {
	return api1('/api/mall_goods_spec/', params)
}

export function mallCartAdd(params) {
	return api1('/api/mall_cart_add/', params)
}

export function mallCartList(params) {
	return api1('/api/mall_cart_list/', params)
}

export function mallCartUpdate(params) {
	return api1('/api/mall_cart_update/', params)
}

export function mallCartDelete(params) {
	return api1('/api/mall_cart_delete/', params)
}

export function factoryEntryList(params) {
	return api1('/api/factory_entry_list/', params)
}

export function factoryEntryAdd(params) {
	return api1('/api/factory_entry_add/', params)
}

export function supplierList(params) {
	return api1('/api/supplier_list/', params)
}

export function updateSupplier(params) {
	return api1('/api/supplier_update/', params)
}

export function detailSupplier(params) {
	return api1('/api/supplier_detail/', params)
}

export function goodsBrandList(params) {
	return api1('/api/goods_brand_list/', params)
}

export function zrGoodsCreate(params) {
	return api1('/api/goods_create/', params)
}

export function zrGoodsUpdate(params) {
	return api1('/api/goods_update/', params)
}

export function zrGoodsDetail(params) {
	return api1('/api/goods_detail/', params)
}

export function merchantGoodsSuitableAreaCreate(params) {
	return api1('/zr/merchant_goods_suitable_area_create/', params)
}

export function merchantGoodsSuitableAreaUpdate(params) {
	return api1('/zr/merchant_goods_suitable_area_update/', params)
}

export function warehouseList(params) {
	return api1('/api/warehouse_list/', params)
}

export function codeSearch(params) {
	return api1('/api/code_search/', params)
}

export function adminPesticideCertTagInfo(params) {
	return api1('/zr/admin_pesticide_cert_tag_info/', params)
}

export function suggestPesticideCompanyList(params) {
	return api1('/api/suggest_pesticide_company_list/', params)
}

export function addSupplier(params) {
	return api1('/api/supplier_create/', params)
}

export function merchantApiGoodsListV2(params) {
	return api1('/zr/merchant_api_goods_list_v2/', params)
}

export function purchaseOrderCreate(params) {
	return api1('/api/purchase_order_create/', params)
}

export function purchaseOrderUpdate(params) {
	return api1('/api/purchase_order_update/', params)
}

export function purchaseOrderDetail(params) {
	return api1('/api/purchase_order_detail/', params)
}

export function purchaseOrderUpdateOrderInfo(params) {
	return api1('/api/purchase_order_update_order_info/', params)
}

export function purchaseOrderImagesUpload(params) {
	return api1('/api/purchase_order_images_upload/', params)
}

export function merchantPaymentMethodList (params) {
  return api1('/api/merchant_payment_method_list/', params)
}

export function merchantAccountManagementList (params) {
  return api1('/api/merchant_account_management_list/', params)
}

export function payOrderCreate (params) {
  return api1('/api/order_pay_create_v2/', params)
}

export function wsMerchantOrderPayUrlView (params) {
  return api1('/wx_pay/ws_merchant_order_pay_url_view/', params)
}

export function orderPayByWs (params) {
  return api1('/wx_pay/order_pay_by_ws/', params)
}

export function purchaseOrderStatistics (params) {
  return api1('/api/purchase_order_statistics/', params)
}

export function mallOrderStatistics (params) {
  return api1('/api/mall_order_statistics/', params)
}

export function outOfStockStatistics (params) {
  return api1('/api/out_of_stock_statistics/', params)
}

export function employeeList (params) {
  return api1('/api/employee_list_v2/', params)
}

export function purchaseOrderGenerateContract (params) {
  return api1('/api/purchase_order_generate_contract/', params)
}

export function offlineCustomerCreate (param){
  return api1('/api/offline_customer_create/', param)
}

export function offlineCustomerUpdate (param){
  return api1('/api/offline_customer_update/', param)
}

export function offlineCustomerDetail (param){
  return api1('/api/offline_customer_detail/', param)
}

export function offlineCustomerList (param){
  return api1('/api/offline_customer_list/', param)
}

export function offlineCustomerBathDelete (param){
  return api1('/api/offline_customer_bath_delete/', param)
}

export function companySettleInList (param){
  return api1('/api/company_settle_in_list/', param)
}

export function companySettleInReview (param){
  return api1('/api/company_settle_in_review/', param)
}

export function orderStatistics (param){
  return api1('/api/order_statistics/', param)
}

export function goodsTownCreate (param){
  return api1('/api/goods_town_create/', param)
}

export function goodsTownList (param){
  return api1('/api/goods_town_list/', param)
}

export function goodsTownDelete (param){
  return api1('/api/goods_town_delete/', param)
}
