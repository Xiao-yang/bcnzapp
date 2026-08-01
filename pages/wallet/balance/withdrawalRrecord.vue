<template>
	<view class='box'>
		<bc-title title="提现列表"></bc-title>
		<view class="header">
		    <view class="search">
		    	<up-search shape="square" placeholder="提现商户号" v-model="params.keyword" @custom="handleSearch" @search="handleSearch"></up-search>
		    </view>
		</view>
		<!-- 占位 -->
		<view :style="{width: '100%',height: `80rpx`}"></view>
		<view class="content">
			<view class="item" v-for="(item,index) in orderData" :key="item.order_id">
				<view class="num">
					<text>{{item.merchant_id}}</text>
				</view>
				<view class="name">
					外部交易流水号：{{item.OutTradeNo}}
				</view>
				<view class="name">
					网商提现订单号：{{item.OrderNo}}
				</view>
				<view class="money">
					提现总金额：{{item.TotalAmount}}元
				</view>
				<view class="money">
					提现状态：{{item.withdraw_status_info}}
				</view>
				<view class="time">
					提现时间：{{item.c_time}}
				</view>
				<view class="money">
					备注：{{item.note}}
				</view>
			</view>
			<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
		</view>
	</view>
</template>

<script setup>
	import { 
		wsWithdrawList
	} from "@/api/pay.js"
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	const params = reactive({
		desc: 'yes',
		order_by: 'id',
		page: 1,
		size: 20,
		company_id: '',
		user_id: ''
	})
	const loadStatus = ref('loading')
	const orderData = ref([])

	onLoad((options) => {
		params.company_id = userInfo.value.user_company_id
		getOrder()
	})
	
	onReachBottom(() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getOrder()
		}, 100);
	})
	
	const handleSearch = (() =>{
		params.page = 1
		getOrder()
	})
	
	const getOrder = (() =>{
		loadStatus.value = 'loading'
		wsWithdrawList(params).then((res) => {
			if (params.page == 1) {
				orderData.value = res.list
			} else {
				orderData.value = [...orderData.value, ...res.list]
			}
			if (orderData.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === orderData.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f3f4f6;
	}
</style>
<style lang='scss' scoped>
	.box {
		font-size: 28rpx;

		.header {
			position: fixed;
			left: 0;
			top: 0;
			width: 100%;
			height: 80rpx;
			background-color: #fff;
			z-index: 9;
		
			.search{
				padding: 0rpx 30rpx;
				display: flex;
				align-items: center;
				width: 100%;
				height: 80rpx;
				background-color: #fff;
				border-bottom: 1rpx solid #f3f4f6;
			}
		}
		
		.content{
			.item{
				margin-top: 15rpx;
				padding: 20rpx 25rpx;
				background-color: #FFFFFF;
				.num {
					font-size: 28rpx;
					display: flex;
					justify-content: space-between;
						
					.list_type {
						color: $theme-color;
					}
				}
				.name,
				.count,
				.money,
				.time {
					font-size: 26rpx;
					color: #515256;
					margin-top: 10rpx;
				}
				.btn{
					margin-top: 20rpx;
					display: flex;
					align-items: center;
					justify-content: flex-end;
					width: 100%;
					view{
						margin-left: 20rpx;
						padding: 5rpx 20rpx;
						font-size: 24rpx;
						color: #484848;
						border-radius: 5rpx;
						border: 1px solid #bbbbbb;
					}
					/* view:nth-child(1){
						border: 1px solid #f56c6c;
						background-color: #f56c6c;
						color: #fff;
					}
					view:nth-child(2){
						border: 1px solid #e6a23c;
						background-color: #e6a23c;
						color: #fff;
					} */
					view:nth-child(4){
						border: 1px solid $theme-color;
						background-color: $theme-color;
						color: #fff;
					}
					/* view:nth-child(4){
						
					} */
				}
			}
		}
	}
</style>