import {
	api1
} from "@/utils/request.js"

export function mallOrderList(data) {
	return api1('/api/mall_order_list/', data)
}

export function orderList(params) {
	return api1('/api/mall_order_list/', params)
}

export function orderDetail(params) {
	return api1('/api/mall_order_detail/', params)
}

export function orderCreate(params) {
	return api1('/api/order_create/', params)
}

export function preOrder(params) {
	return api1('/api/pre_order/', params)
}

export function merchantMallOrderList(params) {
	return api1('/zr/merchant_mall_order_list/', params)
}

export function merchantMallOrderDetail(params) {
	return api1('/zr/merchant_mall_order_detail/', params)
}

export function saleOrderList(params) {
	return api1('/api/sale_order_list/', params)
}

export function saleReturnOrderList(params) {
	return api1('/api/sale_return_order_list/', params)
}

export function saleOrderDetail(params) {
	return api1('/api/sale_order_detail/', params)
}

export function saleReturnOrderDetail(params) {
	return api1('/api/sale_return_order_detail/', params)
}

export function merchantMallRefundApplyListHandle(params) {
	return api1('/zr/merchant_mall_refund_apply_list_handle/', params)
}

export function merchantMallOrderGoodsList(params) {
	return api1('/zr/merchant_mall_order_goods_list/', params)
}

export function shopOrderPromotionList(data) {
	return api1('/shop/shop_order_promotion_list/', data)
}

export function shopOrderDetail(data) {
	return api1('/shop/shop_order_detail/', data)
}

export function userPromotionAmountView(params) {
	return api1('/api/user_promotion_amount_view/', params)
}

export function merchantMallRefundApplyList(params) {
	return api1('/zr/merchant_mall_refund_apply_list/', params)
}

export function merchantMallRefundApplyAccept(params) {
	return api1('/zr/merchant_mall_refund_apply_accept/', params)
}

export function merchantMallRefundApplyReject(params) {
	return api1('/zr/merchant_mall_refund_apply_reject/', params)
}

export function refundApplyCalculate (params) {
  return api1('/zr/refund_apply_calculate/', params)
}

export function adminMallRefundAccept (params) {
  return api1('/zr/admin_mall_refund_apply_accept_v2/', params)
}

export function purchaseOrderList (params) {
  return api1('/api/purchase_order_list/', params)
}

export function purchaseOrderDetail (params) {
  return api1('/api/purchase_order_detail/', params)
}

export function purchaseOrderReview (params) {
  return api1('/api/purchase_order_review/', params)
}

export function wsMerchantMallOrderRefund (params) {
  return api1('/wx_pay/ws_merchant_mall_order_refund/', params)
}

export function adminMallRefundAcceptV3 (params) {
  return api1('/zr/admin_mall_refund_apply_accept_v3/', params)
}

export function offlineOrderList (params) {
  return api1('/api/offline_order_list/', params)
}

export function offlineOrderCreate (params) {
  return api1('/api/offline_order_create/', params)
}

export function offlineOrderUpdate (params) {
  return api1('/api/offline_order_update/', params)
}

export function offlineOrderCancel (params) {
  return api1('/api/offline_order_cancel/', params)
}

export function offlineOrderDetail (params) {
  return api1('/api/offline_order_detail/', params)
}

export function offlineOrderUpdateOrderInfo (params) {
  return api1('/api/offline_order_update_order_info/', params)
}

export function offlineOrderImagesUpload (params) {
  return api1('/api/offline_order_images_upload/', params)
}

export function offlineOrderPayCreate (params) {
  return api1('/api/offline_order_pay_create/', params)
}

export function offlineOrderPayList (params) {
  return api1('/api/offline_order_pay_list/', params)
}

export function offlineOrderReview (params) {
  return api1('/api/offline_order_review/', params)
}

export function creditSalesReport (params) {
  return api1('/api/credit_sales_report/', params)
}

export function merchantMallOrderGoodsWithoutSalesManager (params) {
  return api1('/zr/merchant_mall_order_goods_without_sales_manager/', params)
}

export function salesGoodsManagerUpdateByOrder (params) {
  return api1('/api/sales_goods_manager_update_by_order/', params)
}
  
 