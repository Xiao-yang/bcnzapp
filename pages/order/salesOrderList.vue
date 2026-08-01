<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px'}">
			<view class="info">
				<view class="back" @click="goBack">
					<u-icon name="arrow-left" color="#92959b" size="36rpx"></u-icon>
				</view>
				<view class="btn">
					<view class="btn_item" style="font-size: 16px;">
						小程序销售订单
					</view>
				</view>
				<view class="right"></view>
			</view>
			<view class="search">
				<up-search shape="square" placeholder="订单号/客户名称" v-model="params.keyword" @custom="handleSearch" @search="handleSearch"></up-search>
			</view>
		</view>
		<!-- 占位 -->
		<view :style="{width: '100%',height: `calc(170rpx + ${statusBarHeight+'px'})`}"></view>
		<view class="content">
			<view class="swiper" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 170rpx)`}">
				<scroll-view scroll-y="true" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 170rpx)`}"
					:scroll-top="scrollTop" 
					@scrolltolower="handleLoad" 
					refresher-background="#f0f3f8">
					<view class="item" v-for="(item,index) in orderData" :key="item.order_id"
						@click="toDetail(item.order_id)">
						<view class="num">
							<text>订单编号：{{item.order_code}}</text>
							<text class="list_type" :style="{color: item.order_pay_status_info === '未支付' ? 'red' : '$theme-color'}">{{item.order_pay_status_info}}</text>
						</view>
						<view class="name">
							买家名称：{{item.delivery_info[0]?.name}}
						</view>
						<view class="name">
							手机号码：{{item.delivery_info[0]?.phone}}
						</view>
						<view class="name">
							买家地址：{{item.delivery_info[0]?.province}}{{item.delivery_info[0]?.city}}{{item.delivery_info[0]?.area}}{{item.delivery_info[0]?.address}}
						</view>
						<view class="money">
							订单金额：{{item.order_pay_price}}元
						</view>
						<view class="time">
							下单时间：{{item.c_time}}
						</view>
						<view class="btn">
							<view class="" @click.stop="handleCall(item.delivery_info[0]?.phone)">
								联系客户
							</view>
						</view>
					</view>
					<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
				</scroll-view>
			</view>
		</view>
		<bc-permission-tip :show="showTip" title="拨打电话权限申请说明" content="我们将获取系统拨打电话功能,用于与客户电话沟通交流"></bc-permission-tip>
	</view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import { throttle, debounce } from "@/utils/tools.js"
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo
	} = storeToRefs(loginInfo)
	
	import { 
		saleOrderList,
	} from "@/api/order.js"
	const statusBarHeight = ref(0)
	const showTip = ref(false)
	const scrollTop = ref(0)
	const loadStatus = ref('loading')
	const orderData = ref([])
	
	const params = reactive({
		company_id: "",
		desc: "123",
		order_by: "id",
		page: 1,
		size: 15,
		status: "4",
		start_date: "",
		end_date: "",
		keyword: "",
		customer_id: ""
	})

	onLoad((options) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		params.company_id = userInfo.value.user_company_id
		getOrder()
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
	
	const handleCall = ((e) =>{
		if(!e){
			uni.$u.toast('找不到该客户号码');
			return
		}
		// 判断是否为安卓移动端
		//#ifdef APP-PLUS
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('phone').then(res =>{
				if(res.data === 1){ //已有权限
					uni.makePhoneCall({
						phoneNumber: e
					})
				}
			}).catch(err =>{
				uni.$u.toast(err.data);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			uni.makePhoneCall({
				phoneNumber: e
			})
		}
		//#endif
		
		//#ifdef H5
		uni.makePhoneCall({
			phoneNumber: e
		})
		//#endif
	})
	
	const toDetail = ((id) =>{
		uni.navigateTo({
			url: "/pages/order/salesOrderDetail?id=" + id
		})
	})
	
	const getOrder = (() =>{
		loadStatus.value = 'loading'
		saleOrderList(params).then((res) => {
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
			height: 170rpx;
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
				
				.customer{
					padding: 20rpx;
					display: flex;
					align-items: center;
					flex-wrap: wrap;
					font-size: 28rpx;
					.customer_item{
						padding: 10rpx 20rpx;
					}
				}
			}
			.search{
				padding: 0rpx 30rpx;
				display: flex;
				align-items: center;
				width: 100%;
				height: 80rpx;
				background-color: #fff;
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
							border: 1px solid $theme-color;
							background-color: $theme-color;
							color: #fff;
						}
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