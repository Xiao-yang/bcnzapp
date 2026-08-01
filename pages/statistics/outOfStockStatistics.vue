<template>
	<view class="box">
		<bc-title title="缺货商品统计" :showBack="true" :rightBtn="showTime ? '取消筛选' : '时间筛选'"
			@rightClick="handleRightClick"></bc-title>
		<view class="top">
			<view class="time" v-show="showTime">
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
			<view class="search">
				<view class="search_item" style="margin-top: 10rpx;">
					<up-search placeholder="请输入商品名称" v-model="params.key_word" @custom="handleSearch" @search="handleSearch"
						:showAction="true" actionText="搜索" shape="square"></up-search>
				</view>
			</view>
		</view>
		<view class="content">
			<scroll-view scroll-y="true"
				:style="{ 'height': `calc(100vh - ${statusBarHeight + 44}px - 110rpx - ${!showTime ? '5rpx' : timeIndex === 2 ? '100rpx' : '50rpx'})`}"
				@scrolltolower="handleLoad">
				<view class="right_item" v-for="(item, index) in statisticsData" :key="item.goods_id">
					<view class="info">
						<view class="img">
							<bc-image :src="item.goods_image" width="140" height="140" radius="0"></bc-image>
						</view>
						<view class="info_content">
							<view class="cell">
								<view class="">
									销售订单：
								</view>
								<view class="expand" v-if="item.order_no.length > 1">
									<view class="" :style="{height: item.expand ? 'auto' : '50rpx', overflow: 'hidden'}">
										<view class="" v-for="it in item.order_no" :key="it">
											{{it}}
										</view>
									</view>
									<view class="btns" @click="item.expand = !item.expand">
										{{item.expand ? '收起' : '展开'}}
									</view>
								</view>
								<view class="" v-else>
									<view class="" v-for="it in item.order_no" :key="it">
										{{it}}
									</view>
								</view>
							</view>
							<view class="cell">
								<view class="">
									商品名称：
								</view>
								<view class="">
									{{item.goods_name}}
								</view>
							</view>
							<view class="cell" v-if="item.goods_unit">
								<view class="">
									商品规格：
								</view>
								<view class="">
									{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}
								</view>
							</view>
							<view class="cell">
								<view class="">
									预警数量：
								</view>
								<view class="">
									{{item.goods_stock_warning}} 件
								</view>
							</view>
							<view class="cell">
								<view class="">
									销售数量：
								</view>
								<view class="">
									{{item.count}} 件
								</view>
							</view>
							<view class="cell">
								<view class="">
									缺货数量：
								</view>
								<view class="">
									{{item.out_qty}} 件
								</view>
							</view>
							<view class="cell">
								<view class="">
									在途数量：
								</view>
								<view class="">
									{{item.on_road}} 件
								</view>
							</view>
						</view>
					</view>
					<view class="warehouse" v-if="item.warehouse.length > 0">
						<view class="">
							<view class="warehouse_item">
								<text>总库存(件)：</text>
								<text>
									{{item.warehouse[item.warehouse.length - 1].goods_stock}}
								</text>
							</view>
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f8f8f8"></bc-loadmore>
			</scroll-view>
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
		outOfStockStatistics
	} from "@/api/home.js"
	
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo
	} = storeToRefs(loginInfo)
	
	const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const timeIndex = ref(0)
	const showTime = ref(false)
	const showTime1 = ref(false)
	const showTime2 = ref(false)
	const value1 = ref(Date.now() - 86400000)
	const value2 = ref('')
	const minDate1 = ref(1587524800000)
	const minDate2 = ref(Date.now())
	const params = reactive({
		key_word: "",
		company_id: "",
		start_date: "",
		end_date: ""
	})
	const statisticsData = ref([])
	const time1 = ref('')
	const time2 = ref('')
	const bossFinance = ref([])
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		params.company_id = userInfo.value.user_company_id
		bossFinance.value = uni.getStorageSync('bossFinance')
		// 如果不是老板财务管理员只能看自己的进货订单
		if(bossFinance.value.includes(1) || bossFinance.value.includes(2) || bossFinance.value.includes(6)){
			params.brand_manager_id = 0
		}else{
			params.brand_manager_id = userInfo.value.user_id
		}
		getStatisticsData()
	})
	
	const handleRightClick = (() =>{
		showTime.value= !showTime.value
		if (showTime.value) {
			timeIndex.value = 0
			params.start_date = timeSlotChange('本月').slice(0, timeSlotChange('本月').indexOf(' '))
			params.end_date = timeSlotChange('本月').slice(timeSlotChange('本月').indexOf(' ') + 1, timeSlotChange('本月').length)
			statisticsData.value = []
			getStatisticsData()
		} else {
			params.start_date = ""
			params.end_date = ""
			statisticsData.value = []
			getStatisticsData()
		}
	})
	
	const handleTime = ((index) =>{
		if (index === timeIndex.value) return
		timeIndex.value = index
		if (timeIndex.value === 0) {
			params.start_date = timeSlotChange('本月').slice(0, timeSlotChange('本月').indexOf(' '))
			params.end_date = timeSlotChange('本月').slice(timeSlotChange('本月').indexOf(' ') + 1, timeSlotChange('本月').length)
			statisticsData.value = []
			getStatisticsData()
		} else if (timeIndex.value === 1) {
			params.start_date = timeSlotChange('上月').slice(0, timeSlotChange('上月').indexOf(' '))
			params.end_date = timeSlotChange('上月').slice(timeSlotChange('上月').indexOf(' ') + 1, timeSlotChange('上月').length)
			statisticsData.value = []
			getStatisticsData()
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
		getStatisticsData()
	})
	
	const handleSearch = (() =>{
		statisticsData.value = []
		getStatisticsData()
	})
	
	const getStatisticsData = (() =>{
		loadStatus.value = 'loading'
		if (params.end_date) {
			params.end_date = params.end_date.split(/[\t\r\f\n\s]*/g).join('');
		}
		if (params.start_date) {
			params.start_date = params.start_date.split(/[\t\r\f\n\s]*/g).join('');
		}
		outOfStockStatistics(params).then(res => {
			statisticsData.value = res
			
			if (statisticsData.value.length <= 0) {
				loadStatus.value = 'empty';
			}else{
				loadStatus.value = 'nomore';
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
			loadStatus.value = 'empty';
		})
	})
	
	const handleLoad = (() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getStatisticsData()
		}, 100);
	})
</script>

<style>
	page{
		background-color: #f8f8f8;
	}
</style>
<style lang="scss" scoped>
	.box {
		.top {
			padding: 10rpx 20rpx;
			font-size: 28rpx;
			background-color: #fff;
			border-bottom: 1rpx solid #f8f8f8;

			.time {
				.time_btn {
					padding: 0rpx 5rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					width: 100%;
					height: 50rpx;
					background-color: #efefef;
					font-size: 26rpx;

					view {
						width: 33%;
						height: 40rpx;
						text-align: center;
						line-height: 40rpx;
					}

					view:nth-child(2) {
						border-left: 1rpx solid #dddddd;
						border-right: 1rpx solid #dddddd;
					}

					.active_time {
						background-color: #fff;
						border-radius: 4rpx;
					}
				}

				.time_other {
					height: 50rpx;
					padding: 10rpx 0rpx;
					width: 100%;
					text-align: center;
					color: #666;

					text {
						padding: 0rpx 10rpx;
						color: #00a0ac;
					}
				}
			}

			.search {
				height: 70rpx;
				.search_item{
					display: flex;
					align-items: center;
				}
				.search_btn{
					padding: 5rpx 0rpx 5rpx 5rpx;
					color: #00a0ac;
				}
			}
		}

		.content {
			padding: 0rpx 20rpx;
			width: 100%;
			box-sizing: border-box;
			.right_item{
				margin-top: 20rpx;
				padding: 20rpx;
				background-color: #fff;
				border-radius: 20rpx;
				.info{
					display: flex;
					.img{
						margin-right: 10rpx;
					}
					.info_content{
						font-size: 28rpx;
						color: #333;
						flex: 1;
						.cell{
							display: flex;
							view:nth-child(2){
								flex: 1;
							}
							.price{
								font-size: 30rpx;
								color: orangered;
							}
							.cell_warehouse{
								padding: 5rpx;
								background-color: #f0f3f8;
								flex: 1;
							}
							.expand{
								text-align: center;
								padding: 10rpx 20rpx;
								background-color: #f0f3f8;
								border-radius: 10rpx;
								.btns{
									color: #f56c6c;
								}
							}
						}
					}
				}
				.warehouse{
					font-size: 28rpx;
					margin: 5rpx 0rpx;
					padding: 10rpx 20rpx;
					background-color: #f0f3f8;
					color: #333;
					border-radius: 15rpx;
					.warehouse_item{
						display: flex;
						align-items: center;
						justify-content: space-between;
					}
				}
				.btn{
					padding: 0rpx 10rpx;
					display: flex;
					justify-content: flex-end;
					view{
						padding-left: 20rpx;
					}
				}
			}
		}

		.pop {
			position: fixed;
			left: 0;
			top: 0;
			width: 100vw;
			height: 100vh;
			background-color: rgba(0, 0, 0, .4);
			z-index: 999;

			.pop_content {
				padding: 20rpx;
				position: absolute;
				left: 0;
				bottom: 0;
				width: 100%;
				background-color: #fff;
				font-size: 28rpx;

				.title {
					margin-bottom: 10rpx;
				}

				.goods {
					padding: 0rpx 10rpx;
					max-height: 50vh;
					overflow-y: scroll;

					.goods_item {
						padding: 10rpx 0rpx;
						margin-bottom: 10rpx;
						display: flex;
						// align-items: center;
						justify-content: space-between;
						border-bottom: 1rpx solid #dddddd;

						.img {
							image {
								width: 120rpx;
								height: 120rpx;
								vertical-align: bottom;
							}
						}

						.info {
							margin: 0rpx 15rpx;
							flex: 1;

							.name {
								margin-bottom: 10rpx;
							}
							.ctime{
								.ctime_content{
									.ctime_item{
										position: relative;
										margin-top: 5rpx;
										padding: 0rpx 10rpx;
										border: 1rpx solid #666;
										border-radius: 5rpx;
										.ctime_time{
											margin-top: 5rpx;
										}
										.ctime_num{
											display: flex;
											align-items: center;
											input{
												flex: 1;
											}
										}
										.ctime_tip{
											position: absolute;
											right: -45rpx;
											top: 40%;
											transform: translate(0, -50%);
											color: #ccc;
											font-weight: bold;
											font-size: 34rpx;
										}
										.ctime_tip_active{
											color: #00a0ac;
										}
									}
									.ctime_no_active{
										color: #ccc;
										border: 1rpx solid #ccc;
									}
									.ctime_active{
										color: #fff;
										border: 1rpx solid #00a0ac;
										background-color: rgba(111, 203, 40, .5);
									}
								}
							}
						}
					}
				}
				
				.cell{
					display: flex;
					align-items: center;
					width: 100%;
					.must{
						margin-bottom: 10rpx;
					}
					input{
						flex: 1;
						margin-right: 10rpx;
						padding: 10rpx 20rpx;
						font-size: 28rpx;
						background-color: #fff;
						border-bottom: 1rpx solid #f8f8f8;
					}
				}

				.img {
					padding: 0rpx 10rpx;
				}

				.btn {
					margin-top: 10rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					width: 100%;

					view {
						width: 48%;
						height: 80rpx;
						line-height: 80rpx;
						text-align: center;
						background-color: #00a0ac;
						color: #fff;
					}

					view:nth-child(1) {
						background-color: #fff;
						border: 1rpx solid #dddddd;
						color: #666;
					}
					
					.active{
						background-color: #ccc;
						color: #fff;
					}
				}
			
			}
		}
	}
</style>