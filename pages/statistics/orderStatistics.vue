<template>
	<view class='box'>
		<bc-title title="销控表"></bc-title>
		<view class="time">
			<view class="">
				<view class="time_btn">
					<view :class="[timeIndex === 0 ? 'active_time' : '']" @click="handleTime(0)">
						本月
					</view>
					<view :class="[timeIndex === 1 ? 'active_time' : '']" @click="handleTime(1)">
						上月
					</view>
					<view :class="[timeIndex === 2 ? 'active_time' : '']" @click="handleTime(2)">
						自定义
					</view>
				</view>
				<view class="time_other" v-show="timeIndex === 2">
					{{params.date}}<text @click="handleChangeTime">修改</text>
				</view>
			</view>
		</view>
		<view class="content">
			<view class="item" v-for="(item, index) in statisticsData" :key="index">
				<view class="name">
					{{item.employee_name}}
				</view>
				<view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							线上订单原价:
						</view>
						<view>{{item.original_price}}元</view>
					</view>
				</view>
				<view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							线上订单实收:
						</view>
						<view>{{item.pay_price}}元</view>
					</view>
				</view>
				<view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							线上订单退款:
						</view>
						<view>{{item.return_price}}元</view>
					</view>
				</view>
				<view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							服务订单总金额:
						</view>
						<view>{{item.service_price}}元</view>
					</view>
				</view>
				<view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							商城订单总金额:
						</view>
						<view>{{item.mall_order_total_price}}元</view>
					</view>
				</view>
				<!-- <view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							线下应收账款:
						</view>
						<view>{{item.offline_order_receivable_price}}元</view>
					</view>
				</view> -->
				<view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							线下订单原价:
						</view>
						<view>{{item.offline_order_original_price}}元</view>
					</view>
				</view>
				<view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							线下订单实收:
						</view>
						<view>{{item.offline_order_pay_price}}元</view>
					</view>
				</view>
				<view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							线下订单退款:
						</view>
						<view>{{item.offline_order_return_price}}元</view>
					</view>
				</view>
				<view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							线下订单总金额:
						</view>
						<view>{{item.offline_order_total_pruice}}元</view>
					</view>
				</view>
				<view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							线上+线下订单总金额:
						</view>
						<view>{{item.total_price}}元</view>
					</view>
				</view>
				<view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							销售计划:
						</view>
						<view>{{item.sales_plan}}元</view>
					</view>
				</view>
				<view class="cell">
					<view class="cell_item">
						<view style="color: #6b7280;">
							出货完成率:
						</view>
						<view>{{item.percentage}}%</view>
					</view>
				</view>
			</view>
		</view>
		
		<up-datetime-picker closeOnClickOverlay @cancel="showTime1 = false" @confirm="handleConfirm1" :show="showTime1"
			v-model="value1" mode="year-month"></up-datetime-picker>
	</view>
</template>

<script setup>
	import { timeSlotChange, getTimes } from '@/utils/tools.js'
	import {
		orderStatistics 
	} from "@/api/home.js"
	
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo
	} = storeToRefs(loginInfo)
	
	const statusBarHeight = ref(0)
	const params = reactive({
		company_id: "",
		date: ""
	})
	const statisticsData = ref([])
	const classifyIndex = ref(0)
	const timeIndex = ref(0)
	const time1 = ref('')
	const time2 = ref('')
	const showTime1 = ref(false)
	const value1 = ref(Date.now() - 86400000)

	onLoad((options) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		params.company_id = userInfo.value.user_company_id
		params.date = timeSlotChange('本月').slice(0, timeSlotChange('本月').indexOf(' ')).substring(0, 7)
		getSalesOrderStatistics()
	})
	
	const handleClickClassify = ((item, index) =>{
		classifyIndex.value = index
	})
	
	const handleTime = ((index) =>{
		if (index === timeIndex.value) return
		timeIndex.value = index
		if (timeIndex.value === 0) {
			params.date = timeSlotChange('本月').slice(0, timeSlotChange('本月').indexOf(' ')).substring(0, 7)
			statisticsData.value = []
			getSalesOrderStatistics()
		} else if (timeIndex.value === 1) {
			params.date = timeSlotChange('上月').slice(0, timeSlotChange('上月').indexOf(' ')).substring(0, 7)
			statisticsData.value = []
			getSalesOrderStatistics()
		} else if (timeIndex.value === 2) {
		
		}
	})
	
	const handleChangeTime = (() =>{
		showTime1.value = true
	})
	
	const handleConfirm1 = ((e) =>{
		showTime1.value = false
		time1.value = getTimes(e.value)
		value1.value = e.value
		params.date = time1.value.substring(0, 7)
		getSalesOrderStatistics()
	})
	
	const getSalesOrderStatistics = (() =>{
		orderStatistics (params).then((res) => {
			console.log(res);
			statisticsData.value = res
		}).catch(err => {
		    uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #fff;
	}
</style>
<style lang='scss' scoped>
	.box {
		width: 100%;
		font-size: 28rpx;
		.time {
			position: fixed;
			left: 0;
			top: 90rpx;
			width: 100%;
			padding: 0rpx 20rpx;
			background-color: #dedcee;
			.time_btn {
				padding: 0rpx 5rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 60rpx;
				background-color: #dedcee;
				font-size: 26rpx;
		
				view {
					width: 33%;
					height: 40rpx;
					text-align: center;
					line-height: 40rpx;
				}
		
				view:nth-child(2) {
					border-left: 1rpx solid #887bc8;
					border-right: 1rpx solid #887bc8;
				}
		
				.active_time {
					background-color: #887bc8;
					border-radius: 4rpx;
					color: #fff;
				}
			}
		
			.time_other {
				height: 50rpx;
				line-height: 50rpx;
				width: 100%;
				text-align: center;
				color: #666;
		
				text {
					padding: 0rpx 10rpx;
					color: #887bc8;
				}
			}
		}
		.content{
			padding: 110rpx 20rpx 20rpx;
			width: 100%;
			.item{
				margin-bottom: 20rpx;
				width: 100%;
				.name{
					margin-bottom: 10rpx;
					color: #16a34a;
					font-size: 32rpx;
					font-weight: bold;
				}
				.cell{
					padding: 8rpx 10rpx;
					background-color: #dcfce7;
					.cell_item{
						display: flex;
						
						view:nth-child(2){
							margin-left: 15rpx;
							color: #16a34a;
							font-size: 32rpx;
							font-weight: bold;
							flex: 1;
						}
					}
				}
				
			}
		}
	}
</style>