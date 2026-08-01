<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px'}">
			<view class="info">
				<view class="back" @click="goBack">
					<u-icon name="arrow-left" color="#92959b" size="36rpx"></u-icon>
				</view>
				<view class="btn">
					<view class="btn_item" style="font-size: 17px;">
						推广分润订单
					</view>
				</view>
				<view class="right"></view>
			</view>
			<view class="total">
				<view class="total_num">
					<view class="">
						{{totalData.order}}
					</view>
					<view class="">
						分享成功单数
					</view>
				</view>
				<view class="icon"></view>
				<view class="total_num">
					<view class="">
						{{totalData.amount}}
					</view>
					<view class="">
						总佣金收益(元)
					</view>
				</view>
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
		<view :style="{width: '100%',height: `calc(360rpx + ${statusBarHeight+'px'})`}"></view>
		<view class="content">
			<swiper class="swiper" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 360rpx)`}"
				@change="handleChangeSwiper" :current="activeTab" :duration="300" previous-margin="0">
				<swiper-item v-for="(item, index) in tabList" :key="item.key">
					<scroll-view scroll-y="true" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 360rpx)`}"
						:scroll-top="scrollTop" 
						@scrolltolower="handleLoad" 
						refresher-background="#f0f3f8">
						<view class="item" v-for="(item,index) in orderData" :key="item.order_id"
							@click="toDetail(item.order_id)">
							<view class="num">
								<text>订单编号：{{item.order_code}}</text>
								<text class="list_type" :style="{color: item.order_pay_status_info === '未支付' ? 'red' : '$theme-color'}">{{item.order_pay_status_info}}</text>
							</view>
							<view class="name" style="display: flex;">
								分润信息：
								<view class="">
									<view class="" v-for="it in item.user_promotion" :key="it.id">
										{{it.merchant_type_info}}：佣金{{it.amount}}元、手续费{{it.fee}}元
									</view>
								</view>
							</view>
							<view class="name">
								卖家名称：{{item.shop_info.name}}
							</view>
							<view class="count">
								商品数量：{{item.order_goods_count}}
							</view>
							<view class="money">
								订单金额：{{item.order_origin_price}} 元
							</view>
							<view class="time">
								下单时间：{{item.order_create_time}}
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
		shopOrderPromotionList,
		userPromotionAmountView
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
		company_id: "",
		user_id: ""
	})
	const totalData = ref({
		amount: 0,
		order: 0
	})

	onLoad(() => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		params.user_id = userInfo.value.user_id
		getOrder()
		getTotal()
	})
	
	// 返回
	const goBack = (() =>{
		uni.navigateBack()
	})
	const handleSearch = (() =>{
		params.page = 1
		orderData.value = []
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
			url: "/pages/home/referralManage/shareOrderDetail?id=" + id
		})
	})
	
	const getOrder = (() =>{
		loadStatus.value = 'loading'
		shopOrderPromotionList(params).then((res) => {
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
	
	const getTotal = (() =>{
		userPromotionAmountView({
			user_id: userInfo.value.user_id
		}).then((res) => {
			totalData.value.amount = res.amount
			totalData.value.order = res.order
		}).catch(err => {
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
			height: 360rpx;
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
			.total{
				padding: 0rpx 20rpx;
				display: flex;
				align-items: center;
				width: 100%;
				height: 120rpx;
				background-color: #fff;
				z-index: 999;
				.icon{
					width: 2rpx;
					height: 50rpx;
					background-color: #f3f4f6;
				}
				.total_num{
					width: 48%;
					display: flex;
					flex-direction: column;
					align-items: center;
					justify-content: center;
					view:nth-child(1){
						color: #ff6b35;
						font-size: 34rpx;
						font-weight: 500;
					}
					view:nth-child(2){
						font-size: 28rpx;
					}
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