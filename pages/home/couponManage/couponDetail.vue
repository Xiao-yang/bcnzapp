<template>
	<view class="box">
		<bc-title title="优惠券详情"></bc-title>
		<view class="content" :style="{ 'paddingTop': `calc(20rpx)`}">
			<view class="coupon">
				<view class="price">
					<view class="text" v-if="couponData.coupon_type === 2">
						<text></text>{{couponData.coupon_discount}}%
					</view>
					<view class="text" v-else>
						<text>￥</text>{{couponData.coupon_amount}}
					</view>
				
					<view class="tip" v-if="couponData.coupon_type === 4">
						每满{{couponData.coupon_limit_amount}}元可用
					</view>
					<view class="tip" v-if="couponData.coupon_limit_amount > 0 && couponData.coupon_type !== 4">
						满{{couponData.coupon_limit_amount}}元可用
					</view>
					<view class="tip" v-if="couponData.coupon_max_amount > 0">
						最高可优惠{{couponData.coupon_max_amount}}元
					</view>
				</view>
				<view class="info">
					<view class="name">
						{{couponData.name}}
					</view>
					<view class="time" v-if="couponData.coupon_start_time">
						{{editTime(couponData.coupon_start_time)}} - {{editTime(couponData.coupon_end_time)}}
					</view>
				</view>
			</view>
			
			<view class="cell" v-if="couponData.coupon_usage === 2">
				<view class="">
					剩余可发放数量
				</view>
				<view class="text" style="color: #f56c6c;">
					{{usableQuantity.surplusCount}}张
				</view>
			</view>
			
			<view class="cell" v-if="couponData.coupon_usage === 2">
				<view class="">
					已发放数量
				</view>
				<view class="text" style="color: #f56c6c;">
					{{usableQuantity.giveCount}}张
				</view>
			</view>
			
			<view class="cell">
				<view class="">
					优惠券类型
				</view>
				<view class="text">
					{{couponData.coupon_type === 1 ? '满减券' : couponData.coupon_type === 2 ? '折扣券' : couponData.coupon_type === 3 ? '固定优惠券' : '周期满减券'}}
				</view>
			</view>
			<view class="coupon_list" v-if="couponData && couponData.relation_goods && couponData.relation_goods.length > 0">
				<view class="title">
					<view class="icon"></view>
					<view class="text">
						适用商品
					</view>
					<view class="icon"></view>
				</view>
				<view class="content">
					<view class="item" v-for="item in couponData.relation_goods" :key="item.goods_id">
						<view class="image">
							<bc-image :src="item.goods_image" width="44.5vw" height="44.5vw" radius="10"></bc-image>
						</view>
						<view class="info">
							<view class="name bc-line-2">
								{{item.goods_name}}
							</view>
							<view class="price" style="color: red;">
								￥{{item.goods_web_price}}
							</view>
							<view class="unit">
								<view class="">
									{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + '*' + (item.goods_unit_scale + item.goods_spec)) : ''}}
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<view class="coupon_list" v-if="couponData && couponData.relation_shop && couponData.relation_shop.length > 0">
				<view class="title">
					<view class="icon"></view>
					<view class="text">
						适用商家
					</view>
					<view class="icon"></view>
				</view>
				<view class="content">
					<view class="item1" v-for="item in couponData.relation_shop" :key="item.id">
						<view class="name bc-line-1"></view>
						<view class="phone">
							<view class="image">
								<bc-image :src="item.logo" width="70" height="70" radius="10"></bc-image>
							</view>
							<view class="">
								<view class="bc-line-2">{{item.name}}</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="btns">
			<view class="" @click="handleSendCoupon">
				发放优惠券
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		editTime,
		pageSkipCheck
	} from "@/utils/tools.js"
	import {
		merchantCouponDetail,
	} from '@/api/activity.js'
	
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const { userInfo } = storeToRefs(loginInfo)
	
	const couponData = ref({})
	
	onLoad((options) =>{
		getCouponDetail(options.id)
	})
	
	
    const usableQuantity = computed(() => {
		if(couponData.value.coupon_usage && couponData.value.coupon_usage === 2){
			let data = couponData.value.employee_coupon_list.find(item => item.user == userInfo.value.user_id)
			if(data){
				return {
					surplusCount: data.coupon_surplus_count,
					giveCount: data.coupon_give_count
				}
			}
		}
	});
	
	const handleGoods = ((id) =>{
		uni.navigateTo({
			url: "/pages/mall/home/goods/goodsDetail?id=" + id
		})
	})
	
	const handleSendCoupon = (() =>{
		// 判断该业务员能否发放该优惠券 coupon_usage: 1全部可用
		if(couponData.value.coupon_usage === 2){ // 部分可用
			let index = couponData.value.employee_coupon_list.findIndex(it => it.user == userInfo.value.user_id)
			if(index === -1){
				uni.$u.toast('无法发放该优惠券，请联系管理员');
				return
			}
		}else if(couponData.value.coupon_usage === 3){ // 部分不可用
			let index = couponData.value.employee_coupon_list.findIndex(it => it.user == userInfo.value.user_id)
			if(index !== -1){
				uni.$u.toast('无法发放该优惠券，请联系管理员');
				return
			}
		}else if(couponData.value.coupon_usage === 4){ // 全部不可用
		    uni.$u.toast('无法发放该优惠券，请联系管理员');
			return
		}
		pageSkipCheck('定向发放优惠券', 'page', '发放优惠券', `/pages/home/couponManage/sendCoupon?id=${couponData.value.id}`)
	})
	
	const getCouponDetail = ((id) =>{
		merchantCouponDetail({coupon_id: id}).then(res => {
			couponData.value = res
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page {
		background-color: #f6f7f9;
	}
</style>
<style lang="scss" scoped>
	.box {
		width: 100%;

		.content {
			padding: 20rpx;
			font-size: 28rpx;
			.coupon {
				margin-bottom: 20rpx;
				padding: 30rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				background-color: #fff;
				border-radius: 20rpx;
				border: 1rpx solid #ededed;
				border-left: 15rpx solid #ff7f7e;
			
				.price {
					width: 30%;
					text-align: center;
					border-right: 1rpx dashed #ff7f7e;
			
					.text {
						font-size: 50rpx;
						font-weight: bold;
						color: #fd7d7d;
			
						text {
							font-size: 26rpx;
						}
					}
			
					.tip {
						font-size: 26rpx;
						color: #fd7d7d;
					}
				}
			
				.info {
					padding: 0rpx 10rpx 0rpx 20rpx;
					flex: 1;
			
					.name {
						margin-bottom: 20rpx;
						font-size: 28rpx;
						color: #000;
						font-weight: 500rpx;
					}
			
					.time {
						font-size: 26rpx;
					}
				}
			}
			.cell{
				padding: 10rpx 20rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;
				font-size: 28rpx;
				color: #595959;
				.text{
					font-size: 28rpx;
				}
			}
			.coupon_list{
				.title {
					padding: 30rpx 0rpx 20rpx;
					display: flex;
					justify-content: center;
					align-items: center;
				
					.icon {
						width: 50rpx;
						height: 2rpx;
						background-color: #d9d9d9;
					}
				
					.text {
						margin: 0rpx 20rpx;
						font-size: 26rpx;
					}
				}
				
				.content:after { 
				  content: ''; 
				  width: 31.5%;
				}
				.content {
					padding: 0rpx 10rpx;
					display: flex;
					flex-wrap: wrap;
					justify-content: space-between;
				
					.item {
						width: 44.5vw;
						margin-bottom: 20rpx;
						border-radius: 10rpx;
										
						.image {
							width: 44.5vw;
							height: 44.5vw;
							image{
								width: 44.5vw;
								height: 44.5vw;
								border-radius: 10rpx 10rpx 0rpx 0rpx;
							}
						}
										
						.info {
							padding: 10rpx;
							display: flex;
							flex-direction: column;
							justify-content: space-between;
							height: 165rpx;
							background-color: #fff;
							border-radius: 0rpx 0rpx 10rpx 10rpx;
							.name {
								font-size: 26rpx;
								line-height: 35rpx;
								height: 70rpx;
							}
							.price{
								padding-bottom: 5rpx;
								border-bottom: 1rpx dashed #dddddd;
								font-size: 26rpx;
								line-height: 35rpx;
							}
							.unit{
								margin-top: 5rpx;
								display: flex;
								align-items: center;
								justify-content: space-between;
								font-size: 26rpx;
								color: #626262;
								line-height: 24rpx;
								height: 24rpx;
							}
						}
					}
					.item1 {
						margin-bottom: 20rpx;
						width: 100%;
					
						.name {
							padding: 10rpx 20rpx;
							background-color: #f1b1a7;
							font-size: 26rpx;
							color: #fff;
						}
					
						.phone {
							padding: 10rpx 20rpx;
							display: flex;
							background-color: #fff;
							border-radius: 0rpx 0rpx 10rpx 10rpx;
					
							.image {
								width: 70rpx;
								height: 70rpx;
								margin-right: 20rpx;
								border-radius: 10rpx;
							}
						}
					}
				}
			}
		}
		.btns {
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			height: 110rpx;
			background-color: #fff;
			border-top: 1rpx solid #f8f8f8;
		
			view {
				margin: 0 auto;
				display: flex;
				align-items: center;
				justify-content: center;
				margin-top: 15rpx;
				width: 90%;
				height: 80rpx;
				background-color: #fd7d7d;
				color: #fff;
				font-size: 28rpx;
			}
		}
	}
</style>
