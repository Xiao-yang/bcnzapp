<template>
    <view class='box'>
        <bc-title title="优惠券管理"></bc-title>
		<view class="content">
			<view class="item" v-for="item in couponList" :key="item.id" @click="handleGoDetail(item.id)">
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
						<view class="name_text">
							{{item.name}}
						</view>
						<view class="btn">
							<view class="" @click.stop="handleSendCoupon(item)">
								发放优惠券
							</view>
						</view>
					</view>
					<view class="time">
						{{editTime(item.coupon_start_time)}} - {{editTime(item.coupon_end_time)}}
					</view>
				</view>
			</view>
			<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
		</view>
    </view>
</template>

<script setup>
	import { editTime, pageSkipCheck } from "@/utils/tools.js"
	import {
		merchantCouponList
	} from "@/api/activity.js"
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const { userInfo } = storeToRefs(loginInfo)
	
	const loadStatus = ref('loading')
	const couponList = ref([])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		role_template : 7
	})
	
	onLoad((options) =>{
		getCouponList()
	})
	
	onReachBottom(() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getCouponList()
		}, 100);
	})
	
	const handleGoDetail = ((id) =>{
		uni.navigateTo({
			url: "/pages/home/couponManage/couponDetail?id=" + id
		})
	})
	
	const handleSendCoupon = ((item) =>{
		// 判断该业务员能否发放该优惠券 coupon_usage: 1全部可用
		if(item.coupon_usage === 2){ // 部分可用
			let index = item.employee_coupon_list.findIndex(it => it.user == userInfo.value.user_id)
			if(index === -1){
				uni.$u.toast('无法发放该优惠券，请联系管理员');
				return
			}
		}else if(item.coupon_usage === 3){ // 部分不可用
			let index = item.employee_coupon_list.findIndex(it => it.user == userInfo.value.user_id)
			if(index !== -1){
				uni.$u.toast('无法发放该优惠券，请联系管理员');
				return
			}
		}else if(item.coupon_usage === 4){ // 全部不可用
		    uni.$u.toast('无法发放该优惠券，请联系管理员');
			return
		}
		pageSkipCheck('定向发放优惠券', 'page', '发放优惠券', `/pages/home/couponManage/sendCoupon?id=${item.id}`)
	})
	
	const getCouponList = (() => {
		loadStatus.value = 'loading'
		merchantCouponList(params).then(res => {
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
</script>

<style>
	page{
		background-color: #f3f4f6;
	}
</style>
<style lang='scss' scoped>
    .box{
		.content{
			padding: 20rpx;
			.item{
				margin-bottom: 20rpx;
				padding: 30rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				background-color: #fff;
				border-radius: 20rpx;
				border: 1rpx solid #ededed;
				border-left: 15rpx solid #ff7f7e;
				.price{
					width: 30%;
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
						display: flex;
						align-items: center;
						justify-content: space-between;
						width: 100%;
						
						.name_text{
							font-size: 28rpx;
							color: #000;
							font-weight: 500rpx;
							flex: 1;
						}
						.btn{
							view{
								padding: 10rpx 15rpx;
								font-size: 26rpx;
								background-color: #fd7d7d;
								color: #fff;
								border-radius: 5rpx;
							}
						}
					}
					.time{
						font-size: 26rpx;
					}
				}
				
			}
		}
	}
</style>