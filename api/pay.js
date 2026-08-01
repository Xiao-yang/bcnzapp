import {
	api1
} from "@/utils/request.js"

// 网商银行认证2025.4.2
export function wsMiniMerchantLoginAndRegisterView(data) {
	return api1('/wx_pay/ws_mini_merchant_login_and_register_view/', data)
}

export function wsMerchantInfoView(data) {
	return api1('/wx_pay/ws_merchant_info_view/', data)
}

export function wsMerchantAccountUpdateView(data) {
	return api1('/wx_pay/ws_merchant_account_update_view/', data)
}

export function allinPayBankCodeList(data) {
	return api1('/api/allin_pay_bank_code_list/', data)
}

export function wsMerchantBalanceView (data) {
  return api1('/wx_pay/ws_merchant_balance_view/', data)
}

export function wsMerchantWithdrawApplyView (data) {
  return api1('/wx_pay/ws_merchant_withdraw_apply_view/', data)
}

export function wsMerchantWithdrawApplyConfirmView (data) {
  return api1('/wx_pay/ws_merchant_withdraw_apply_confirm_view/', data)
}

export function wsWithdrawList (data) {
  return api1('/wx_pay/ws_withdraw_list/', data)
}

export function baiduCertOcr(params) {
	return api1('/api/baidu_cert_ocr/', params)
}

export function mgBankBranchList(data) {
	return api1('/mg/mg_bank_branch_list/', data)
}

export function mgAddSaccPayee(data) {
	return api1('/mg/mg_add_sacc_payee/', data)
}

export function mgSaccPayeeInfo(params) {
	return api1('/mg/mg_sacc_payee_info/', params)
}

export function mgModifySaccPayeeSettle(params) {
	return api1('/mg/mg_modify_sacc_payee_settle/', params)
}

export function mallOrderPayBalance(params) {
	return api1('/zr/mall_order_pay_balance_v2/', params)
}

export function mgSettledSummaryList(params) {
	return api1('/mg/mg_settled_summary_list/', params)
}

