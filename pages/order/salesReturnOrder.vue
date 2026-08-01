<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px'}">
			<view class="info">
				<view class="back" @click="goBack">
					<u-icon name="arrow-left" color="#92959b" size="36rpx"></u-icon>
				</view>
				<view class="btn">
					<view class="btn_item" style="font-size: 16px;">
						退货订单
					</view>
				</view>
				<view class="right"></view>
			</view>
			<!-- <view class="tabs">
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
			</view> -->
			<view class="search">
				<up-search shape="square" placeholder="订单号/客户名称" v-model="params.keyword" @custom="handleSearch" @search="handleSearch"></up-search>
			</view>
			<view class="tabs">
				<up-dropdown active-color="#f56c6c" height="70rpx" duration="0" ref="DropdownRef">
 					<up-dropdown-item :title="title1">
 						<view class="slot-content" style="background-color: #FFFFFF;">
 							<scroll-view scroll-y="true" style="max-height: 50vh;">
 								<view class="customer">
 									<view class="customer_item" v-for="item in option" :key="item.value" @click="handleChangeDropdown(item)">{{item.label}}</view>
 								</view>
 							</scroll-view>
 						</view>
 					</up-dropdown-item>
 				</up-dropdown>
			</view>
		</view>
		<!-- 占位 -->
		<view :style="{width: '100%',height: `calc(240rpx + ${statusBarHeight+'px'})`}"></view>
		<view class="content">
			<swiper class="swiper" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 240rpx)`}"
				@change="handleChangeSwiper" :current="activeTab" :duration="300" previous-margin="0">
				<swiper-item>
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
								买家名称：{{item.buyer_name}}
							</view>
							<view class="name">
								登录号码：{{item.buyer}}
							</view>
							<view class="name">
								收货号码：{{item.buyer_phone}}
							</view>
							<view class="name">
								买家地址：{{item.buyer_province + item.buyer_city + item.buyer_district + item.buyer_address}}
							</view>
							<view class="money">
								订单金额：{{item.order_price}}元
							</view>
							<view class="time">
								下单时间：{{item.c_time}}
							</view>
							<view class="time">
								操作状态：{{item.refund_apply_list[0].employee_status_info}}
							</view>
							<view class="btn">
								<view class="" @click.stop="handleCall(item.buyer_phone)">
									联系客户
								</view>
								<view style="background-color: #909399;" @click.stop="handleRefund(item, -1)" v-if="item.refund_apply_list[0].refund_status === 0 && item.refund_apply_list[0].employee_status === 0">
									拒绝退款
								</view>
								<view style="background-color: #f56c6c;" @click.stop="handleRefund(item, 1)" v-if="item.refund_apply_list[0].refund_status === 0 && item.refund_apply_list[0].employee_status === 0">
									同意退款
								</view>
							</view>
						</view>
						<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
					</scroll-view>
				</swiper-item>
			</swiper>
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
		merchantMallOrderList,
		merchantMallRefundApplyListHandle
	} from "@/api/order.js"
	import {
		merchantMyCustomerList
	} from '@/api/customer.js'
	const statusBarHeight = ref(0)
	const showTip = ref(false)
	const scrollTop = ref(0)
	const refresher = ref(false)
	const timer = ref(null)
	const timer1 = ref(null)
	const timer2 = ref(null)
	const activeTab = ref(0)
	const loadStatus = ref('loading')
	const orderData = ref([])
	
	const params = reactive({
		page: 1,
		size: 20,
		keyword: "",
		status: 7,
		desc: "yes",
		order_by: "id",
		customer_id: "",
		employee_id: "",
		start_date: "",
		end_date: "",
		export: 0,
		role_template : 7
	})
	const option = ref([{ label: '全部', value: '' }])
	const title1 = ref('全部')
	const DropdownRef = ref(null);

	onLoad((options) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		params.employee_id = userInfo.value.user_id
		getOrder()
		getMyCustomerList()
	})
	
	onShow(() =>{
		uni.$on('editRefund', (data) => {
			orderData.value = []
			params.page = 1
			getOrder()
		})
	})
	
	onUnload(() =>{
		uni.$off('editRefund');
	})
	
	// 返回
	const goBack = (() =>{
		uni.navigateBack()
	})
	
	const handleSearch = (() =>{
		params.page = 1
		getOrder()
	})
	
	const handleRefund = ((item, i) =>{
		uni.showModal({
			title: '退款申请',
			content: `是否${i === 1 ? '同意' : '拒绝'}${item.order_no}订单的退款申请`,
			success: (res) => {
				if (res.confirm) {
					merchantMallRefundApplyListHandle({
						apply_id: item.refund_apply_list[0].refund_id,
						employee_status: i
					}).then((res) => {
						uni.$u.toast('操作成功');
						orderData.value = []
						params.page = 1
						getOrder()
		            }).catch(err => {
		            	uni.$u.toast(err.msg);
		            })
				}
			}
		});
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
			params.status = activeTab.value > 3 ? (activeTab.value + 1) : activeTab.value
		}
		getOrder()
	},300)
	
	const toDetail = ((id) =>{
		uni.navigateTo({
			url: "/pages/order/orderDetail?refund=1&id=" + id
		})
	})
	
	const getOrder = (() =>{
		loadStatus.value = 'loading'
		merchantMallOrderList(params).then((res) => {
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
	
	const getMyCustomerList = (() =>{
		merchantMyCustomerList({
			desc: "yes",
			order_by: "id",
			page: 1,
			size: 10000,
			keyword: "",
			role_template : 7
		}).then(res => {
			if(res.list && res.list.length > 0){
				let arr = res.list.map(item => {
				    return {
				  	    label: item.name,
				  	    value: item.user
				    }
				})
				option.value = [...option.value, ...arr]
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleChangeDropdown = ((item) =>{
		DropdownRef.value.close()
		title1.value = item.label
		params.customer_id = item.value
		orderData.value = []
		params.page = 1
		getOrder()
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
							padding: 10rpx 20rpx;
							font-size: 24rpx;
							color: #484848;
							border-radius: 5rpx;
							/* border: 1px solid $theme-color; */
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