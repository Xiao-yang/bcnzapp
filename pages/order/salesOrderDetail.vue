<template>
    <view class='box' style="padding-bottom: 220rpx;">
		<bc-title title="小程序销售订单详情"></bc-title>
        <view class="tip" style="margin-bottom: 0rpx;">
        	<view class="">
        		订单状态
        	</view>
			<view class="">
				{{orderData ? orderData.order_goods_status_info : ''}}
			</view>
        </view>
		<view class="tip" style="margin-bottom: 0rpx;">
			<view class="">
				支付状态
			</view>
			<view class="">
				{{orderData ? orderData.order_pay_status_info : ''}}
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
				<view class="shop_name" v-if="orderData">
					{{orderData.seller_company_name}}
				</view>
				<view class="goods_item" v-if="orderData">
					<view class="goods_info" v-for="item in orderData.goods_list" :key="item.goods_id">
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
									￥{{item.goods_price}}
								</view>
								<view class="">
									x{{item.goods_count}}
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		    <view class="total" v-if="orderData">
				<view class="item">
					订单金额：<text>￥{{orderData.order_origin_price}}</text>
				</view>
				<view class="item">
					共优惠：<text style="margin-right: 20rpx;">￥{{orderData.discount_round}} </text>合计：<text>￥{{orderData.order_sale_price}}</text>
				</view>
		    </view>
			<view class="other" v-show="isShow">
				<view class="other_item">
					<view class="other_title">订单编号：</view>
					<view class="other_info">
						<text>{{orderData ? orderData.order_code : ''}}</text>
						<text class="other_tip" @click="handleCopy(orderData.order_code)">复制</text>
					</view>
				</view>
				<view class="other_item">
					<view class="other_title">下单时间：</view>
					<view class="other_info">{{orderData ? orderData.c_time : ''}}</view>
				</view>
			</view>
		</view>
		<view class="other" style="margin-top: 20rpx;">
			<view class="other_item">
				<view class="other_title">收货地址：</view>
				<view class="other_info" v-if="orderData">
					<text>{{orderData.delivery_info[0].name + orderData.delivery_info[0].phone}} -</text>
					<text>
						{{orderData.delivery_info[0]?.province}}{{orderData.delivery_info[0]?.city}}{{orderData.delivery_info[0]?.area}}{{orderData.delivery_info[0]?.address}}
					</text>
				</view>
			</view>
			<view class="other_item">
				<view class="other_title">物流方式：</view>
				<view class="other_info">{{orderData ? orderData.delivery_info[0].delivery_type_info : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">订单备注：</view>
				<view class="other_info">{{orderData ? orderData.other_fee_note : ''}}</view>
			</view>
		</view>
		
		<view class="footer">
			<view class="btn">
				<view class="btn_item" @click.stop="handleCall(orderData.delivery_info[0].phone)">
					联系客户
				</view>
			</view>
		</view>
		<bc-permission-tip :show="showTip" title="拨打电话权限申请说明" content="我们将获取系统拨打电话功能,用于与客户电话沟通交流"></bc-permission-tip>
    </view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import {
		saleOrderDetail
	} from "@/api/order.js"
	
	const showTip = ref(false)
	const isShow = ref(false)
	const orderId = ref('')
	const orderData = ref()
	const showPop = ref(false)
	const deliverData = ref({
		order_id: "",
		order_no: "",
		delivery_no: "",
		delivery_name: ""
	})
	const isRefund = ref(false)
	onLoad((options) =>{
		orderId.value = options.id
		if(options.refund){
			isRefund.value = true
		}
		getOrderDetail()
	})
	
	const handleCopy = ((text) =>{
		uni.setClipboardData({
			data: text,
            success: () => {
                uni.$u.toast('已复制单号');
            }
		})
	})
	
	const handlePreview = ((arr) =>{
		uni.previewImage({
		    urls: arr
		})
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
	
	const getOrderDetail = (() =>{
		saleOrderDetail({order_id: orderId.value}).then((res) => {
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
					border: 1rpx solid $theme-color;
					border-radius: 10rpx;
					font-size: 28rpx;
					color: #333;
				}
			}
		}
		
		.inventory{
			padding: 0rpx 30rpx;
			background-color: #fff;
			.inventory_title{
				padding: 20rpx 0rpx;
			}
			.inventory_content{
				padding-bottom: 10rpx;
				color: #666666;
				.inventory_item{
					margin-bottom: 15rpx;
					padding: 10rpx;
					background-color: #f8f8f8;
					.cell{
						display: flex;
						view:nth-child(2){
							flex: 1;
						}
						.cell_goods{
							margin: 5rpx 0rpx;
							display: flex;
							align-items: center;
							.cell_goods_img{
								margin-right: 20rpx;
							}
							.cell_goods_info{
								flex: 1;
							}
						}
						.cell_img{
							display: flex;
							align-items: center;
							flex-wrap: wrap;
							image{
								margin-right: 15rpx;
								margin-bottom: 15rpx;
								width: 80rpx;
								height: 80rpx;
							}
						}
					}
				}
			}
		}
		
	    .footer{
			padding: 10rpx 30rpx;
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
					font-size: 26rpx;
					color: #484848;
					border-radius: 5rpx;
					/* border: 1px solid $theme-color; */
					background-color: $theme-color;
					color: #fff;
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