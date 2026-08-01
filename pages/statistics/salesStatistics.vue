<template>
	<view class='box'>
		<bc-title title="销售统计"></bc-title>
		<view class="content">
			<view class="top">
				<view class="price">
					<view class="item">
						<view style="color: #6b7280;">
							订单原价(元)
						</view>
						<view style="color: #16a34a;font-size: 32rpx;font-weight: bold;">
							{{originPrice}}
						</view>
					</view>
					<view style="flex: 1;">
						<view style="color: #6b7280;">
							实收(元)
						</view>
						<view style="color: #16a34a;font-size: 32rpx;font-weight: bold;">
							{{payPrice}}
						</view>
					</view>
					<view>
						<u-icon name="order" color="#22c55e" size="28"></u-icon>
					</view>
				</view>
				<view class="price">
					<view class="item">
						<view style="color: #6b7280;">
							优惠/储值(元)
						</view>
						<view style="color: #16a34a;font-size: 32rpx;font-weight: bold;">
							{{discountPrice}}
						</view>
					</view>
					<view class="item">
						<view style="color: #6b7280;">
							退款(元)
						</view>
						<view style="color: #16a34a;font-size: 32rpx;font-weight: bold;">
							{{returnPrice}}
						</view>
					</view>
					<view class="item">
						<view style="color: #6b7280;">
							服务订单总额(元)
						</view>
						<view style="color: #16a34a;font-size: 32rpx;font-weight: bold;">
							{{servicePrice}}
						</view>
					</view>
				</view>
				<view class="time">
					<view style="color: #6b7280;height: 40rpx;">
						销售时间
					</view>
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
							{{params.start_date}} 至 {{params.end_date}} <text @click="handleChangeTime">修改</text>
						</view>
					</view>
				</view>
			</view>
			<view class="bottom" v-if="statisticsData.length > 0">
				<view class="left" :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 340rpx - ${timeIndex === 2 ? '50rpx' : '1rpx'})`}">
					<view :class="['left_item', classifyIndex === index ? 'left_active' : '']" v-for="(item, index) in statisticsData" :key="index" @click="handleClickClassify(item, index)">
						{{item.goods_category ? item.goods_category : '暂无分类'}}
					</view>
				</view>
				<view class="right" :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 340rpx - ${timeIndex === 2 ? '50rpx' : '1rpx'})`}">
					<view class="total">
						<view class="title">
							销售总价：<text>{{statisticsData[classifyIndex].total_price}}元</text>
						</view>
						<view class="title">
							销售数量：<text>{{statisticsData[classifyIndex].count}}件</text>
						</view>
					</view>
					<view class="goods" v-if="statisticsData[classifyIndex].goods_list.length > 0">
						<view class="item" v-for="item in statisticsData[classifyIndex].goods_list" :key="item.goods_id">
							<view class="img">
								<bc-image :src="item.goods_image" width="140" height="140"></bc-image>
							</view>
							<view class="info">
								<view class="bc-line-2">
									{{item.goods_name}}
								</view>
								<view v-if="item.goods_unit">
									规格：{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}
								</view>
								<view>
									售价：<text style="color: orangered;">{{item.goods_total_price}}元</text>
								</view>
								<view>
								    数量：<text style="color: orangered;">{{item.goods_count}}件</text>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view class="bottom" v-else>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
			</view>
		</view>
		
		<up-datetime-picker closeOnClickOverlay @cancel="showTime1 = false" @confirm="handleConfirm1" :show="showTime1"
			v-model="value1" mode="date"></up-datetime-picker>
		<up-datetime-picker closeOnClickOverlay @cancel="showTime2 = false" @confirm="handleConfirm2" :show="showTime2"
			v-model="value2" mode="date" :minDate="minDate2"></up-datetime-picker>
	</view>
</template>

<script setup>
	import { timeSlotChange, getTimes } from '@/utils/tools.js'
	import {
		mallOrderStatistics 
	} from "@/api/home.js"
	
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo
	} = storeToRefs(loginInfo)
	
	const statusBarHeight = ref(0)
	const loadStatus = ref('loading')
	const params = reactive({
		company_id: "",
		start_date: "",
		end_date: ""
	})
	const statisticsData = ref([])
	const originPrice = ref('')
	const payPrice = ref('')
	const discountPrice = ref('')
	const returnPrice = ref('')
	const servicePrice = ref('')
	const classifyIndex = ref(0)
	const timeIndex = ref(0)
	const time1 = ref('')
	const time2 = ref('')
	const showTime1 = ref(false)
	const showTime2 = ref(false)
	const value1 = ref(Date.now() - 86400000)
	const value2 = ref('')
	const minDate2 = ref(Date.now())

	onLoad((options) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		params.company_id = userInfo.value.user_company_id
		params.start_date = timeSlotChange('本月').slice(0, timeSlotChange('本月').indexOf(' '))
		params.end_date = timeSlotChange('本月').slice(timeSlotChange('本月').indexOf(' ') + 1, timeSlotChange('本月').length - 1)
		getSalesOrderStatistics()
	})
	
	const handleClickClassify = ((item, index) =>{
		classifyIndex.value = index
	})
	
	const handleTime = ((index) =>{
		if (index === timeIndex.value) return
		timeIndex.value = index
		if (timeIndex.value === 0) {
			params.start_date = timeSlotChange('本月').slice(0, timeSlotChange('本月').indexOf(' '))
			params.end_date = timeSlotChange('本月').slice(timeSlotChange('本月').indexOf(' ') + 1, timeSlotChange('本月').length - 1)
			statisticsData.value = []
			getSalesOrderStatistics()
		} else if (timeIndex.value === 1) {
			params.start_date = timeSlotChange('上月').slice(0, timeSlotChange('上月').indexOf(' '))
			params.end_date = timeSlotChange('上月').slice(timeSlotChange('上月').indexOf(' ') + 1, timeSlotChange('上月').length - 1)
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
		minDate2.value = (e.value)
		time1.value = getTimes(e.value)
		value1.value = e.value
		params.start_date = time1.value
		showTime2.value = true
	})
	
	const handleConfirm2 = ((e) =>{
		if (value1.value && e.value < (value1.value)) {
			uni.$u.toast('结束时间需大于等于开始时间');
			return
		}
		showTime2.value = false
		time2.value = getTimes(e.value)
		value2.value = e.value
		params.end_date = time2.value
		statisticsData.value = []
		getSalesOrderStatistics()
	})
	
	const getSalesOrderStatistics = (() =>{
		loadStatus.value = 'loading'
		mallOrderStatistics (params).then((res) => {
			originPrice.value = res.original_price
			payPrice.value = res.pay_price
			discountPrice.value = res.discount_price
			returnPrice.value = res.return_price
			servicePrice.value = res.service_price
			
			statisticsData.value = res.goods_list
			
			if (statisticsData.value.length <= 0) {
				loadStatus.value = 'empty';
			}
		}).catch(err => {
		    uni.$u.toast(err.msg);
			loadStatus.value = 'empty';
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
		width: 100%;
		font-size: 28rpx;
		.content{
			width: 100%;
			.top{
				width: 100%;
				.price{
					padding: 0rpx 20rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					height: 120rpx;
					background-color: #dcfce7;
					.item{
						width: 33.333333%;
					}
				}
				.time {
					padding: 0rpx 20rpx;
					background-color: #dcfce7;
					.time_btn {
						padding: 0rpx 5rpx;
						display: flex;
						align-items: center;
						justify-content: space-between;
						width: 100%;
						height: 60rpx;
						background-color: #dcfce7;
						font-size: 26rpx;
				
						view {
							width: 33%;
							height: 40rpx;
							text-align: center;
							line-height: 40rpx;
						}
				
						view:nth-child(2) {
							border-left: 1rpx solid #22c574;
							border-right: 1rpx solid #22c574;
						}
				
						.active_time {
							background-color: #22c574;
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
							color: #22c574;
						}
					}
				}
			}
			.bottom{
				display: flex;
				width: 100%;
				.left{
					width: 25vw;
					overflow-y: scroll;
					.left_item{
						padding: 45rpx 10rpx;
						width: 100%;
						text-align: center;
					}
					.left_active{
						color: #16a363;
						background-color: #fff;
					}
				}
				.right{
					padding: 20rpx;
					width: 75vw;
					overflow-y: scroll;
					background-color: #fff;
					.title{
						
					}
					.total{
						padding: 20rpx;
						background-color: #dcfce7;
						border-radius: 20rpx;
						.title{
							color: #6b7280;
						}
						text{
							color: #16a34a;
							font-weight: bold;
							font-size: 32rpx;
						}
					}
					.goods{
						margin-top: 20rpx;
						width: 100%;
						/* background-color: #dcfce7;
						border-radius: 20rpx; */
						.item{
							padding: 20rpx 15rpx 15rpx;
							width: 100%;
							display: flex;
							border-bottom: 1rpx solid #f3f4f5;
							.img{
								margin-right: 10rpx;
							}
							.info{
								font-size: 28rpx;
								color: #333;
								flex: 1;
							}
						}
					}
				}
			}
		}
	}
</style>