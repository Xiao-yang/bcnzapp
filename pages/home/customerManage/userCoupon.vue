<template>
    <view class='box'>
        <bc-title title="客户优惠券管理" :border="false"></bc-title>
		<view class="tabs">
			<up-tabs @change="handleChangeTab" :list="tabList" lineWidth="30" lineColor="#f56c6c" :activeStyle="{
			            color: '#303133',
			            fontWeight: 'bold',
						fontSize: '30rpx'
			        }" :inactiveStyle="{
			            color: '#606266',
						fontSize: '30rpx'
			        }" itemStyle="padding-left: 15px; padding-right: 15px; height: 34px;">
			</up-tabs>
		</view>
		<view class="content" :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 70rpx)`}">
			<scroll-view
			    @scrolltolower="handleLoad"
			    scroll-y="true"
				class="list"
			    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 70rpx)`}">
				<view :class="[params.status === 1 ? 'item' : 'item1']" v-for="item in couponList" :key="item.id">
					<view class="price">
						<view class="text" v-if="item.coupon_type === 2">
							<text></text>{{item.coupon_discount}}%
						</view>
						<view class="text" v-else>
							<text>￥</text>{{item.coupon_amount}}
						</view>
						
						<view class="tip" v-if="item.coupon_type === 4">
							每满{{item.coupon_limit_amount}}元可用
						</view>
						<view class="tip" v-if="item.coupon_limit_amount > 0 && item.coupon_type !== 4">
							满{{item.coupon_limit_amount}}元可用
						</view>
						<view class="tip" v-if="item.coupon_max_amount > 0">
							最高可优惠{{item.coupon_max_amount}}元
						</view>
						<!-- <view class="tip">
							{{item.coupon_type === 1 ? '满减券' : item.coupon_type === 2 ? '折扣券' : item.coupon_type === 3 ? '固定优惠券' : '周期满减券'}}
						</view> -->
					</view>
					<view class="info">
						<view class="name">
							{{item.coupon.name}}
						</view>
						<view class="time">
							{{item.note}}
						</view>
					</view>
					<view class="btn" v-show="params.status === 1">
						<view class="" @click.stop="handleSendCoupon(item.id)">
							吊销优惠券
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
			</scroll-view>
		</view>
    </view>
</template>

<script setup>
	import { editTime } from "@/utils/tools.js"
	import {
		merchantCouponUserList,
		merchantCouponUserUpdate
	} from "@/api/activity.js"
	
	const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const couponList = ref([])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		coupon_id: "",
		user_id: "",
		status: 1,
		start_time: "",
		end_date: ""
	})
	const tabList = ref([
	    { name: '未使用优惠券', id: 1 },  
	    { name: '已失效优惠券', id: -1 }
	])
	
	onLoad((options) =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		params.user_id = options.id
		getCouponList()
	})
	
	const handleSendCoupon = ((id) =>{
		uni.showModal({
			title: '提示',
			content: '是否吊销该优惠券',
			success: (res) => {
				if (res.confirm) {
					merchantCouponUserUpdate({
						coupon_user_id: id,
						status: -1
					}).then(res => {
						uni.$u.toast('优惠券吊销成功');
						params.page = 1
						couponList.value = []
						getCouponList()
					}).catch(err => {
						uni.$u.toast(err.msg);
					})
				}
			}
		});
		
	})
	
	const handleChangeTab = ((e) =>{
		params.page = 1
		params.status = e.id
		couponList.value = []
		getCouponList()
	})
	
	const getCouponList = (() => {
		loadStatus.value = 'loading'
		console.log(params);
		merchantCouponUserList(params).then(res => {
			if (params.page == 1) {
				couponList.value = res.list
			} else {
				couponList.value = [...couponList.value, ...res.list]
			}
			if (couponList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === couponList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err => {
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
			getCouponList()
		}, 100);
	})
</script>

<style>
	page{
		background-color: #f3f4f6;
	}
</style>
<style lang='scss' scoped>
    .box{
		.tabs{
			height: 70rpx;
			background-color: #fff;
			border-bottom: 1rpx solid #f0f3f8;
			::v-deep .u-tabs__wrapper__nav__item{
				width: 50%;
				height: 70rpx !important;
				font-size: 30rpx !important;
			}
		}
		.content{
			padding: 0rpx 20rpx;
			.item{
				margin-top: 20rpx;
				padding: 30rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				background-color: #fff;
				border-radius: 20rpx;
				border: 1rpx solid #ededed;
				border-left: 15rpx solid #ff7f7e;
				.price{
					width: 40%;
					text-align: center;
					border-right: 1rpx dashed #9d9d9d;
					.text{
						font-size: 50rpx;
						font-weight: bold;
						color: #fd7d7d;
						text{
							font-size: 26rpx;
						}
					}
					.tip{
						font-size: 26rpx;
						color: #fd7d7d;
					}
				}
				.info{
					padding: 0rpx 10rpx 0rpx 20rpx;
					flex: 1;
					.name{
						margin-bottom: 20rpx;
						font-size: 28rpx;
						color: #000;
						font-weight: 500rpx;
					}
					.time{
						font-size: 26rpx;
					}
				}
				.btn{
					view{
						padding: 10rpx 15rpx;
						font-size: 26rpx;
						background-color: #f2f2f2;
						color: #333;
						border-radius: 5rpx;
					}
				}
			}
			
			.item1{
				margin-top: 20rpx;
				padding: 30rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				background-color: #fff;
				border-radius: 20rpx;
				border: 1rpx solid #ededed;
				border-left: 15rpx solid #9d9d9d;
				.price{
					width: 40%;
					text-align: center;
					border-right: 1rpx dashed #9d9d9d;
					.text{
						font-size: 50rpx;
						font-weight: bold;
						color: #9d9d9d;
						text{
							font-size: 26rpx;
						}
					}
					.tip{
						font-size: 26rpx;
						color: #9d9d9d;
					}
				}
				.info{
					padding: 0rpx 10rpx 0rpx 20rpx;
					flex: 1;
					.name{
						margin-bottom: 20rpx;
						font-size: 28rpx;
						color: #9d9d9d;
						font-weight: 500rpx;
					}
					.time{
						font-size: 26rpx;
						color: #9d9d9d;
					}
				}
			}
		}
	}
</style>