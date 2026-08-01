<template>
    <view class='box'>
		<bc-title title="账户余额"></bc-title>
        <view class="card1">
				<view class="left">
					<view class="item">
						<view class="title">
							扫码富未提现余额
						</view>
						<view class="content">
							￥ {{outstandingBalance}}
						</view>
					</view>
					<view class="item">
						<view class="title">
							扫码富未结清已退款金额
						</view>
						<view class="content">
							￥ {{refundAmount}}
						</view>
					</view>
				</view>
        </view>
		<view class="card2" style="padding: 20rpx 30rpx;display: flex;justify-content: space-between;align-items: center;" @click="handleGoInfo">
			<view class="" style="font-size: 15px;color: #303133;">
				扫码富商户信息
			</view>
			<view class="">
				<u-icon name="arrow-right" color="#92a4c5" size="40rpx"></u-icon>
			</view>
		</view>
		<view class="card1" style="margin-top: 30rpx;background-color: #ff9934;">
				<view class="left">
					<view class="item">
						<view class="title">
							网商未提现余额
						</view>
						<view class="content">
							￥ {{outstandingBalance}}
						</view>
					</view>
					<view class="item">
						<view class="title">
							网商冻结金额
						</view>
						<view class="content">
							￥ {{merchantBalance ? merchantBalance.BALANCE_FREEZE : '-'}}
						</view>
					</view>
				</view>
				<view class="right" @click="handleShow">
					<view class="">
						提现
					</view>
				</view>
		</view>
		<view class="card2">
			<up-collapse :border="false">
			    <up-collapse-item
			      title="网商商户信息"
			      name="Docs guide"
			    >
			        <view class="cell">
			        	<view class="cell_title">
			        		商户号：
			        	</view>
			        	<view class="cell_text">
			        		{{merchantInfo ? merchantInfo.MerchantId : '-'}}
			        	</view>
			        </view>
			        <view class="cell">
			        	<view class="cell_title">
			        		商户类型：
			        	</view>
			        	<view class="cell_text">
			        		{{merchantInfo ? (merchantInfo.MerchantType === '01' ? '自然人' : merchantInfo.MerchantType === '02' ? '个体工商户' : '企业商户') : '-'}}
			        	</view>
			        </view>
			        <view class="cell" v-if="merchantInfo && merchantInfo.MerchantType !== '01'">
			        	<view class="cell_title">
			        		统一社会信用代码：
			        	</view>
			        	<view class="cell_text">
			        		{{merchantInfo ? (merchantInfo.BussAuthParam ? merchantInfo.BussAuthParam.BussAuthNo : '') : '-'}}
			        	</view>
			        </view>
			        <view class="cell" v-if="merchantInfo && merchantInfo.MerchantType !== '01'">
			        	<view class="cell_title">
			        		工商注册名：
			        	</view>
			        	<view class="cell_text">
			        		{{merchantInfo ? (merchantInfo.LegalPerson) : '-'}}
			        	</view>
			        </view>
			        <view class="cell">
			        	<view class="cell_title">
							{{merchantInfo ? (merchantInfo.MerchantType === '01' ? '负责人姓名：' : '法定代表人：') : '负责人姓名：'}}
			        	</view>
			        	<view class="cell_text">
			        		{{merchantInfo ? (merchantInfo.PrincipalPerson) : '-'}}
			        	</view>
			        </view>
			        <view class="cell">
			        	<view class="cell_title">
			        		联系人姓名：
			        	</view>
			        	<view class="cell_text">
			        		{{merchantInfo ? (merchantInfo.ContactName) : '-'}}
			        	</view>
			        </view>
			        <view class="cell">
			        	<view class="cell_title">
			        		联系人电话：
			        	</view>
			        	<view class="cell_text">
			        		{{merchantInfo ? (merchantInfo.ContactMobile) : '-'}}
			        	</view>
			        </view>
			    </up-collapse-item>
			  </up-collapse>
		</view>
        <view class="list">
        	<view class="title">
        		<view class="text">
        			扫码富分账列表
        		</view>
        		<view class="next" @click="handleGoList">
        			查看全部
        		</view>
        	</view>
        	<view class="content" v-if="accountSplitting.length > 0">
        		<view class="item" v-for="(item, index) in accountSplitting" :key="index">
        			<view class="left">
        				<view class="order_no">
        					{{item.orderNo}}
        				</view>
        				<view class="time">
        					{{item.c_time}}
        				</view>
        			</view>
        			<view class="right">
        				<view class="money">
        					￥{{item.amount}}
        				</view>
        				<view class="tip">
        					{{item.settled_status_info}}
        				</view>
        			</view>
        		</view>
        	</view>
        	<view class="content" v-else>
        		<view class="null">
        			<image src="/static/status/list-null.png" mode=""></image>
        			暂无记录
        		</view>
        	</view>
        </view>
		<view class="list">
        	<view class="title">
        		<view class="text">
        			网商提现记录
        		</view>
				<view class="next" @click="handleGo">
					查看全部
				</view>
        	</view>
			<view class="content" v-if="withdrawList.length > 0">
				<view class="item" v-for="(item, index) in withdrawList" :key="index">
					<view class="left">
						<view class="order_no">
							{{item.OrderNo}}
						</view>
						<view class="time">
							{{item.c_time}}
						</view>
					</view>
					<view class="right">
						<view class="money">
							￥{{item.TotalAmount}}
						</view>
						<view class="tip">
							{{item.withdraw_status_info}}
						</view>
					</view>
				</view>
			</view>
			<view class="content" v-else>
				<view class="null">
					<image src="/static/status/list-null.png" mode=""></image>
					暂无记录
				</view>
			</view>
        </view>
	
	    <up-popup :show="showPop" mode="center" @close="showPop = false" :safeAreaInsetBottom="false">
	    	<view class="pop">
	    		<view class="cell">
	    			<view class="title">提现金额：</view>
					<view class="text">
						<input type="digit" placeholder="请填写提现金额" v-model="withdrawForm.total_amount" />
					</view>
	    		</view>
	    		<view class="cell">
	    			<view class="title">备&emsp;&emsp;注：</view>
	    			<view class="text">
	    				<textarea type="text" placeholder="备注" :auto-height="true" maxlength="50" v-model="withdrawForm.note" />
	    			</view>
	    		</view>
	    		<view class="btn" @click="handleCommit">
	    			确认申请
	    		</view>
	    	</view>
	    </up-popup>
	</view>
</template>

<script setup>
	import {
		wsMerchantInfoView,
		wsMerchantBalanceView,
		wsWithdrawList,
		wsMerchantWithdrawApplyView,
		wsMerchantWithdrawApplyConfirmView,
		mallOrderPayBalance,
		mgSettledSummaryList
	} from '@/api/pay.js'
	
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	const merchantInfo = ref({})
	const merchantBalance = ref({})
	const withdrawList = ref([])
	const withdrawForm = ref({
		company_id: '',
		user_id: '',
		total_amount: '',
		note: ''
	})
	const withdrawFormConfirm = ref({
		total_amount: '',
		company_id: '',
		user_id: '',
		OutTradeNo: '',
		OrderNo: '',
		SmsCode: ''
	})
	const showPop = ref(false)
	const walletId = ref('')
	const outstandingBalance = ref(0)
	const refundAmount = ref(0)
	const accountSplitting = ref([])
	
	onLoad((option) => {
		withdrawForm.value.company_id = userInfo.value.user_company_id
		withdrawFormConfirm.value.company_id = userInfo.value.user_company_id
		handleGetInfo()
	})
	
	const handleGo = (() =>{
		uni.navigateTo({
			url: "/pages/wallet/balance/withdrawalRrecord"
		})
	})
	
	const handleGoInfo = (() =>{
		uni.navigateTo({
 			url: "/pages/wallet/smfPay/applyInfo"
 		})
	})
	
	const handleGoList = (() =>{
		uni.navigateTo({
			url: "/pages/wallet/smfPay/accountSplittingList"
		})
	})
	
	const handleShow = (() =>{
		if (Number(merchantBalance.value.WITHDRAW) <= 0) {
			uni.$u.toast('当前可提现余额不足，无法提现');
		    return
		}
		showPop.value = true
	})
	
	const handleCommit = (() =>{
		if (withdrawForm.value.total_amount === '') {
			uni.$u.toast('请输入提现金额')
			return
		}
		if (withdrawForm.value.total_amount > merchantBalance.value.WITHDRAW) {
			uni.$u.toast('提现金额不能大于' + merchantBalance.value.WITHDRAW)
			return
		}
		uni.showLoading({
			title: '提交申请中',
			mask: true
		});
		wsMerchantWithdrawApplyView(withdrawForm.value).then((res) => {
			withdrawFormConfirm.value.total_amount = withdrawForm.value.total_amount
			withdrawFormConfirm.value.OrderNo = res.OrderNo
			withdrawFormConfirm.value.OutTradeNo = res.OutTradeNo
			handleRchargeSub()
		}).catch((err) => {
			uni.hideLoading()
			uni.$u.toast(err.msg)
		})
	})
	
	const handleRchargeSub = (() =>{
		wsMerchantWithdrawApplyConfirmView(withdrawFormConfirm.value).then((res) => {
		    uni.$u.toast('提现申请成功')
			handleRchargeClose()
			handleGetInfo()
		}).catch((err) => {
			uni.$u.toast(err.msg)
		}).finally(() => {
			uni.hideLoading()
		})
	})
	
	const handleRchargeClose = (() =>{
		withdrawForm.value.note = ''
		withdrawForm.value.total_amount = ''
		showPop.value = false
	})
	
	const handleGetInfo = (() =>{
		let p1 = new Promise((resolve, reject) => {
			wsMerchantInfoView({
				company_id: userInfo.value.user_company_id,
				user_id: ""
			}).then(res => {
				merchantInfo.value = res
				resolve(res)
			}).catch(err => {
				uni.$u.toast(err.msg)
				reject(err.msg)
			})
		})
		let p2 = new Promise((resolve, reject) => {
			wsMerchantBalanceView({
				company_id: userInfo.value.user_company_id,
				user_id: ""
			}).then(res => {
				merchantBalance.value = res
				resolve(res)
			}).catch(err => {
				uni.$u.toast(err.msg)
				reject(err.msg)
			})
		})
		let p3 = new Promise((resolve, reject) => {
			wsWithdrawList({
				desc: 'yes',
				order_by: 'id',
				page: 1,
				size: 20,
				company_id: userInfo.value.user_company_id,
				user_id: ""
			}).then(res => {
				withdrawList.value = res.list
				resolve(res)
			}).catch(err => {
				reject(err.msg)
			})
		})
		let p4 = new Promise((resolve, reject) => {
			mallOrderPayBalance({
				company_id: userInfo.value.user_company_id
			}).then(res => {
				outstandingBalance.value = res.pay_amount
				refundAmount.value = res.refund_amount
				resolve(res)
			}).catch(err => {
				reject(err.msg)
			})
		})
		let p5 = new Promise((resolve, reject) => {
			mgSettledSummaryList({
				company_id: userInfo.value.user_company_id,
				desc: "yes",
				order_by: "id",
				page: 1,
				size: 20,
			}).then(res => {
				accountSplitting.value = res.list
				resolve(res)
			}).catch(err => {
				reject(err.msg)
			})
		})
		
		Promise.allSettled([p1, p2, p3, p4, p5]).then((result) => {
			console.log(result);
		})
	})
</script>

<style>
	page{
		background-color: #f6f7f9;
	}
</style>
<style lang='scss' scoped>
    .box{
		padding: 0rpx 20rpx 20rpx;
		
		.card1{
			padding: 40rpx 30rpx 20rpx;
			display: flex;
			justify-content: space-between;
			align-items: flex-end;
			background-color: #2e97de;
			color: #fff;
			border-radius: 15rpx;
			.left{
				flex: 1;
				.item{
					.title{
						font-size: 26rpx;
					}
					.content{
						margin: 10rpx 0rpx 25rpx;
						font-size: 40rpx;
						font-weight: bold;
					}
				}
			}
			.right{
				padding-bottom: 20rpx;
				view{
					padding: 10rpx 40rpx;
					background-color: rgba(246, 247, 249, .5);
					border-radius: 30rpx;
				}
			}
		}
	    
		.card2{
			margin-top: 20rpx;
			/* padding: 20rpx 30rpx; */
			background-color: #fff;
			border-radius: 15rpx;
			.title{
				font-size: 36rpx;
			}
			.cell{
				margin-top: 12rpx;
				display: flex;
				justify-content: space-between;
				.cell_text{
					flex: 1;
					text-align: right;
				}
			}
		}
	
	    .list{
			margin-top: 20rpx;
			padding: 20rpx 30rpx;
			background-color: #fff;
			border-radius: 15rpx;
			.title{
				margin-bottom: 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				.text{
				}
				.next{
					font-size: 28rpx;
					color: #2e97de;
				}
			}
			.content{
				height: 40vh;
				overflow-y: scroll;
				.item{
					padding: 25rpx 5rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					border-bottom: 1rpx solid #f0f0f0;
					
					.left{
						margin-right: 20rpx;
						flex: 1;
						.order_no{
							margin-bottom: 10rpx;
						}
						.time{
							font-size: 26rpx;
							color: #9fa19f;
						}
					}
					.right{
						color: #00b578;
						.money{
							margin-bottom: 5rpx;
							text-align: center;
							font-weight: bold;
						}
						.tip{
							padding: 6rpx 25rpx;
							font-size: 24rpx;
							background-color: #ebf9f4;
							border-radius: 30rpx;
						}
					}
				}
				
				.null{
					width: 100%;
					height: 100%;
					display: flex;
					align-items: center;
					justify-content: center;
					flex-direction: column;
					font-size: 24rpx;
					image{
						width: 300rpx;
						height: 200rpx;
					}
				}
			}
		}
		.pop{
			padding: 60rpx 40rpx 40rpx;
			width: 80vw;
			background-color: #fff;
			.cell{
				margin-bottom: 20rpx;
				display: flex;
				font-size: 30rpx;
				.title{
					color: #333;
				}
				.text{
					flex: 1;
					color: #666;
					input{
						padding: 2rpx 0rpx 10rpx;
						width: 100%;
						font-size: 28rpx;
						border-bottom: 1rpx solid #e8e8e8;
					}
					textarea{
						padding: 2rpx 0rpx 10rpx;
						width: 100%;
						font-size: 28rpx;
						border-bottom: 1rpx solid #e8e8e8;
					}
				}
			}
			.btn{
				margin-top: 100rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				width: 100%;
				height: 70rpx;
				font-size: 30rpx;
				color: #fff;
				background-color: #2e97de;
				border-radius: 5rpx;
			}
		}
	}
</style>