<template>
    <view class='box' style="padding-bottom: 220rpx;">
		<bc-title title="订单详情"></bc-title>
        <view class="tip" style="margin-bottom: 0rpx;">
        	<view class="">
        		订单状态
        	</view>
			<view class="">
				{{orderData.order_status_info}}
			</view>
        </view>
		<view class="tip" style="margin-bottom: 0rpx;">
			<view class="">
				支付状态
			</view>
			<view class="">
				{{orderData.pay_status_info}}
			</view>
		</view>
		<view class="tip">
 			<view class="">
 				支付方式
 			</view>
 			<view class="">
 				{{orderData ? orderData.payment_method_info : ''}}
 			</view>
 		</view>
		<view class="order_info">
			<view class="title">
				<view class="">
					订单信息
				</view>
				<view class="title_btn" @click="isShow = !isShow">
					<text>{{isShow ? '收起' : '展开'}}</text>
					<up-icon :class="[isShow ? 'active' : 'no_active']" name="arrow-right" color="#606266" size="30rpx"></up-icon>
				</view>
			</view>
			<view class="goods">
				<view class="shop_name">
					{{orderData.seller_company_name}}
				</view>
				<view class="goods_item">
					<view class="goods_info" v-for="item in orderData.order_goods_list" :key="item.goods_id">
						<view class="img">
							<bc-image :src="item.goods_image" width="100rpx" height="100rpx"></bc-image>
						</view>
						<view class="text">
							<view class="name">
								{{item.goods_name}}
							</view>
							<view class="unit" v-if="item.goods_unit">
								{{item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)}}
							</view>
							<view class="price">
								<view style="color: #fb5b07;">
									￥{{item.goods_original_price}}
								</view>
								<view class="">
									x{{item.count}}
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		    <view class="total">
		    	<view class="item">
		    		折扣优惠：<text>￥{{orderData.discount_amount}}</text>
		    	</view>
				<view class="item">
					合计：<text>￥{{orderData.order_price}}</text>
				</view>
		    </view>
			<view class="other" v-show="isShow">
				<view class="other_item">
					<view class="other_title">订单编号：</view>
					<view class="other_info">
						<text>{{orderData.order_no}}</text>
						<text class="other_tip" @click="handleCopy(orderData.order_no)">复制</text>
					</view>
				</view>
				<view class="other_item">
					<view class="other_title">下单时间：</view>
					<view class="other_info">{{orderData.c_time}}</view>
				</view>
				<view class="other_btn">
					<view class="btns" @click="handleCall">
						<up-icon name="phone-fill" color="#6ac62e" size="40rpx"></up-icon>
						<text>联系客服</text>
					</view>
				</view>
			</view>
		</view>
		<view class="other" style="margin-top: 20rpx;margin-bottom: 150rpx;">
			<view class="other_item">
				<view class="other_title">收货地址：</view>
				<view class="other_info">
					<text>{{orderData.buyer_name}}（{{orderData.buyer_phone}}）{{orderData.buyer_province + orderData.buyer_city + orderData.buyer_district + orderData.buyer_town + orderData.buyer_address}}</text>
				</view>
			</view>
			<view class="other_item">
				<view class="other_title">物流方式：</view>
				<view class="other_info">{{orderData.delivery_type_info}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">订单备注：</view>
				<view class="other_info">{{orderData.buyer_note}}</view>
			</view>
		</view>
    </view>
</template>

<script setup>
	import {
		orderDetail
	} from "@/api/order.js"
	const isShow = ref(false)
	const orderId = ref('')
	const orderData = ref()
	
	onLoad((options) =>{
		orderId.value = options.id
		getOrderDetail()
	})
	
	const handleCall = (() =>{
		uni.makePhoneCall({
			phoneNumber: orderData.seller_company_phone
		})
	})
	
	const handleCopy = ((text) =>{
		uni.setClipboardData({
			data: text,
            success: () => {
                uni.$u.toast('已复制单号');
            }
		})
	})
	
	const getOrderDetail = (() =>{
		orderDetail({order_id: orderId.value}).then((res) => {
			orderData.value = res
		}).catch(err =>{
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
		width: 100%;
		font-size: 28rpx;
		.tip{
			margin-bottom: 20rpx;
			padding: 20rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;
			width: 100%;
			background-color: #fff;
		}
		.order_info{
			width: 100%;
			background-color: #fff;
			.title{
				padding: 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				border-bottom: 1rpx solid #f3f4f6;
				.title_btn{
					display: flex;
					align-items: center;
					.active{
						transform: rotate(90deg);
						transition: .3s;
					}
					.no_active{
						transform: rotate(0deg);
						transition: .3s;
					}
				}
			}
			.goods{
				padding: 20rpx;
				.shop_name{
					padding-bottom: 10rpx;
				}
				.goods_item{
					background-color: rgba(240, 243, 248, .4);
					border-radius: 10rpx;
					
					.goods_info{
						padding: 20rpx 30rpx 20rpx;
						display: flex;
						.img{
							margin-right: 20rpx;
							image{
								width: 100rpx;
								height: 100rpx;
							}
						}
						.text{
							flex: 1;
							.name{
							}
							.price{
								display: flex;
								align-items: center;
								justify-content: space-between;
								width: 100%;
							}
							.unit{
								margin-bottom: 10rpx;
								display: inline-block;
								padding: 2rpx 10rpx;
								font-size: 26rpx;
								background-color: #f3f4f6;
								color: #666;
							}
						}
					}
				}
			}
		    .total{
				padding: 0rpx 30rpx 15rpx;
				border-top: 1rpx solid #f3f4f6;
				.item{
					margin-top: 15rpx;
					font-size: 30rpx;
					text-align: right;
					color: #808388;
					text{
						color: #fb5b07;
						font-weight: bold;
					}
				}
			}
		}
		.other{
			padding: 20rpx;
			color: #666;
			background-color: #fff;
			.other_item{
				padding: 0rpx 10rpx 15rpx 10rpx;
				display: flex;
				.other_title{
				}
				.other_info{
					flex: 1;
					.other_tip{
						margin-left: 10rpx;
						color: #fb5b07;
					}
				}
			}
			.other_btn{
			    display: flex;
				justify-content: flex-end;
				.btns{
					padding: 5rpx 20rpx;
					display: flex;
					align-items: center;
					border: 1rpx solid #6ac62e;
					border-radius: 10rpx;
					font-size: 28rpx;
					color: #333;
				}
			}
		}
	    .footer{
			padding: 20rpx 30rpx;
			position: fixed;
			bottom: 0;
			left: 0;
			display: flex;
			align-items: center;
			justify-content: flex-end;
			width: 100%;
			background-color: #fff;
			.btn{
				display: flex;
				align-items: center;
				
				view{
					margin-left: 20rpx;
					padding: 10rpx 20rpx;
					border-radius: 5rpx;
					font-size: 24rpx;
					color: #484848;
					border-radius: 5rpx;
					border: 1px solid #bbbbbb;
				}
				view:nth-child(4){
					border: 1px solid $theme-color;
					background-color: $theme-color;
					color: #fff;
				}
			}
		}
	}
</style>