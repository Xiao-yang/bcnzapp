<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px'}">
			<view class="info">
				<view class="back" @click="goBack">
					<u-icon name="arrow-left" color="#92959b" size="36rpx"></u-icon>
				</view>
				<view class="btn">
					<view class="btn_item">
						我的订单
					</view>
				</view>
				<view class="right"></view>
			</view>
			<view class="tabs">
				<up-tabs :list="tabList" lineWidth="30" lineColor="#f56c6c" 
				    @change="handleChangeTab"
				    :current="activeTab"
				    :activeStyle="{
				        color: '#303133',
				        fontWeight: 'bold',
						fontSize: '30rpx'
				    }" :inactiveStyle="{
				        color: '#606266',
						fontSize: '30rpx'
				    }" itemStyle="padding-left: 15px; padding-right: 15px; height: 34px;">
				</up-tabs>
			</view>
			<view class="search">
				<up-search shape="square" placeholder="订单号" v-model="params.keyword" @custom="handleSearch" @search="handleSearch"></up-search>
			</view>
		</view>
		<!-- 占位 -->
		<view :style="{width: '100%',height: `calc(240rpx + ${statusBarHeight+'px'})`}"></view>
		<view class="content">
			<swiper class="swiper" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 240rpx)`}"
				@change="handleChangeSwiper" :current="activeTab" :duration="300" previous-margin="0">
				<swiper-item v-for="(item, index) in tabList" :key="item.key">
					<scroll-view scroll-y="true" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 240rpx)`}"
						:scroll-top="scrollTop" 
						@scrolltolower="handleLoad" 
						refresher-background="#f0f3f8">
						<view class="item" v-for="(item,index) in orderData" :key="item.order_id"
							@click="toDetail(item.order_id)">
							<view class="num">
								<text>订单编号：{{item.order_no}}</text>
								<text v-show="params.status !== '3'" class="list_type" :style="{color: item.order_status_info === '未支付' ? 'red' : '$theme-color'}">{{item.order_status_info}}</text>
							</view>
							<view class="name">
								支付方式：{{item.payment_method_info}}
							</view>
							<view class="name">
								卖家公司：{{item.seller_company}}
							</view>
							<view class="name">
								物流方式：{{item.delivery_type_info}}
							</view>
							<view class="money">
								订单金额：{{item.order_price}}元
							</view>
							<view class="time">
								下单时间：{{item.c_time}}
							</view>
						</view>
						<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
					</scroll-view>
				</swiper-item>
			</swiper>
		</view>
	</view>
</template>

<script setup>
	import { throttle, debounce } from "@/utils/tools.js"
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo,
		companyInfo
	} = storeToRefs(loginInfo)
	
	import { 
		orderList
	} from "@/api/order.js"
	const statusBarHeight = ref(0)
	const scrollTop = ref(0)
	const refresher = ref(false)
	const timer = ref(null)
	const timer1 = ref(null)
	const timer2 = ref(null)
	const activeTab = ref(0)
	const loadStatus = ref('loading')
	const orderData = ref([])
	const tabList = ref([{
		key: 0,
		name: '全部',
	}, {
		key: 1,
		name: '待支付',
	}, {
		key: 2,
		name: '待发货'
	}, {
		key: 3,
		name: '已完成'
	}])
	
	const params = reactive({
		status: '',
		page: 1,
		size: 20,
		desc: "123",
		order_by: "",
		keyword: "",
		seller_company_id: ""
	})

	onLoad((options) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		// params.employee_id = userInfo.value.user_id
		params.status = Number(options.id)
		params.seller_company_id = companyInfo.value.company
		activeTab.value = Number(options.index)
		getOrder()
	})
	
	// 返回
	const goBack = (() =>{
		uni.navigateBack()
	})
	const handleSearch = (() =>{
		params.page = 1
		getOrder()
	})
	
	// 切换tabs
	const handleChangeTab = debounce((e) =>{
		activeTab.value = e.index
	},300)
	
	// 切换tabs
	const handleChangeSwiper = debounce((e) => {
		activeTab.value = e.detail.current
		orderData.value = []
		params.page = 1
		if(activeTab.value === 0){
			params.status = ''
		}else{
			params.status = activeTab.value
		}
		getOrder()
	},300)
	
	const toDetail = ((id) =>{
		uni.navigateTo({
			url: "/pages/order/customerOrderDetail?id=" + id
		})
	})
	
	const getOrder = (() =>{
		loadStatus.value = 'loading'
		orderList(params).then((res) => {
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
		}).finally(() =>{
			refresher.value = false;
		})
	})
	
	const handleLoad = (() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getOrder()
		}, 100);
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
			height: 240rpx;
			background-color: #fff;
			z-index: 9;
		
			.info {
				padding: 15rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 90rpx;
				background-color: #fff;
		
				.back {
					width: 50rpx;
					font-size: 34rpx;
					font-weight: bold;
				}
		
				.right {
					width: 50rpx;
				}
		
				.btn {
					display: flex;
					align-items: center;
					height: 60rpx;
				}
			}
			.tabs{
				height: 70rpx;
				background-color: #fff;
				::v-deep .u-tabs__wrapper__nav__item{
					width: 16.6%;
					height: 70rpx !important;
					font-size: 30rpx !important;
				}
			}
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
			.swiper{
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
	
	    .pop{
	    	padding: 60rpx 40rpx 20rpx;
	    	width: 80vw;
	    	background-color: #fff;
	    	.cell{
	    		margin-bottom: 20rpx;
	    		display: flex;
	    		font-size: 28rpx;
	    		.title{
	    			color: #333;
	    		}
	    		.text{
	    			flex: 1;
	    			color: #666;
	    			textarea{
	    				padding: 2rpx 0rpx 10rpx;
	    				width: 100%;
	    				font-size: 28rpx;
	    				border-bottom: 1rpx solid #e8e8e8;
	    			}
	    		}
	    	}
	    	.btn{
	    		margin-top: 50rpx;
	    		display: flex;
	    		align-items: center;
	    		justify-content: center;
	    		width: 100%;
	    		height: 70rpx;
	    		font-size: 28rpx;
	    		color: #fff;
	    		background-color: $theme-color;
	    		border-radius: 10rpx;
	    	}
	    }
	}
</style>