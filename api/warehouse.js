import {
	api1
} from "@/utils/request.js"

export function searchGoods(params) {
	return api1('/api/goods_search/', params)
}

export function merchantMallOrderList(params) {
	return api1('/zr/merchant_mall_order_list/', params)
}

export function mallOrderOutbound(params) {
	return api1('/api/mall_order_outbound_v3/', params)
}

export function mallOrderExpressCreate(params) {
	return api1('/api/mall_order_express_create/', params)
}

export function merchantWarehouseByManager(params) {
	return api1('/zr/merchant_warehouse_by_manager/', params)
}

export function merchantGoodsWarehouseInfoAggregationByDateView(params) {
	return api1('/zr/merchant_goods_warehouse_info_aggregation_by_date_view/', params)
}

export function merchantMallOrderDetail(params) {
	return api1('/zr/merchant_mall_order_detail/', params)
}

export function warehouseList(params) {
	return api1('/api/warehouse_list/', params)
}

export function merchantWarehouseGoodsList(params) {
	return api1('/zr/merchant_warehouse_goods_list/', params)
}

export function merchantWarehouseInventoryChange(params) {
	return api1('/zr/merchant_warehouse_inventory_change_v2/', params)
}

export function merchantWarehouseEntryList(params) {
	return api1('/zr/merchant_warehouse_entry_list/', params)
}

export function merchantMallOrderGoodsList(params) {
	return api1('/zr/merchant_mall_order_goods_list/', params)
}

export function addWarehouse(params) {
	return api1('/api/warehouse_create/', params)
}

export function editWarehouse(params) {
	return api1('/api/warehouse_update/', params)
}

export function goodsInventoryV2(params) {
	return api1('/api/goods_inventory_v2/', params)
}

export function merchantApiGoodsList(params) {
	return api1('/zr/merchant_api_goods_list/', params)
}

export function merchantWarehouseGoodsAdd(params) {
	return api1('/zr/merchant_warehouse_goods_add/', params)
}

export function mallOrderBindingWarehouseV3(params) {
	return api1('/api/mall_order_binding_warehouse_v3/', params)
}

export function mallOrderInboundRefundList(params) {
	return api1('/zr/mall_order_inbound_refund_list/', params)
}

export function mallOrderInboundRefundEntry(params) {
	return api1('/zr/mall_order_inbound_refund_entry/', params)
}

export function mallOrderInboundRefundDetail(params) {
	return api1('/zr/mall_order_inbound_refund_detail/', params)
}

export function merchantWarehouseAllocationCreate(params) {
	return api1('/zr/merchant_warehouse_allocation_create/', params)
}

export function merchantWarehouseAllocationUpdate(params) {
	return api1('/zr/merchant_warehouse_allocation_update/', params)
}

export function merchantWarehouseAllocationList(params) {
	return api1('/zr/merchant_warehouse_allocation_list/', params)
}

export function merchantWarehouseAllocationDetail(params) {
	return api1('/zr/merchant_warehouse_allocation_detail/', params)
}

export function merchantWarehouseAllocationOutbound(params) {
	return api1('/zr/merchant_warehouse_allocation_outbound/', params)
}

export function merchantWarehouseAllocationEntry(params) {
	return api1('/zr/merchant_warehouse_allocation_entry/', params)
}

export function merchantWarehouseAllocationExpressCreate(params) {
	return api1('/zr/merchant_warehouse_allocation_express_create/', params)
}

export function offlineOrderExpressCreate (params) {
  return api1('/api/offline_order_express_create/', params)
}

export function offlineOrderOutbound (params) {
  return api1('/api/offline_order_outbound/', params)
}

export function expressOrderList(params) {
	return api1('/zr/express_order_list/', params)
}

export function expressCodeList(params) {
	return api1('/api/express_code_list/', params)
}

export function expressOrderBathDelete(params) {
	return api1('/api/express_order_bath_delete/', params)
}

export function expressOrderCreate(params) {
	return api1('/api/express_order_create/', params)
}

export function expressOrderUpdate(params) {
	return api1('/api/express_order_update/', params)
}

export function logisticsRouteStatus(params) {
	return api1('/api/logistics_route_status/', params)
}

export function logisticsRouteList(params) {
	return api1('/api/logistics_route_list/', params)
}