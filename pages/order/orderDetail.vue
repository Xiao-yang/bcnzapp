<template>
    <view class='box' style="padding-bottom: 220rpx;">
		<bc-title title="订单详情"></bc-title>
        <view class="tip" style="margin-bottom: 0rpx;">
        	<view class="">
        		订单状态
        	</view>
			<view class="">
				{{orderData ? orderData.order_status_info : ''}}
			</view>
        </view>
		<view class="tip" style="margin-bottom: 0rpx;">
			<view class="">
				支付状态
			</view>
			<view class="">
				{{orderData ? orderData.pay_status_info : ''}}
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
		<view class="logistics">
			<view class="top" v-if="expressData && expressData.length > 1">
				<view :class="['top_item', expressIndex === index ? 'active' : '']" v-for="(item, index) in expressData.length" :key="item" @click="expressIndex = index">
					包裹{{index + 1}}
				</view>
			</view>
			<view class="content" v-if="expressData && expressData.length > 0">
				<view class="content_top">
					<view class="text">
						{{expressData[expressIndex].express_name}} {{expressData[expressIndex].code}}
					</view>
				</view>
				<view class="content_steps" v-if="expressData[expressIndex].road.length > 0">
					<up-steps :current="0" direction="column" dot>
						<up-steps-item v-if="isShowExpress" :title="item.context" :desc="item.time" v-for="(item, index) in expressData[expressIndex].road" :key="index"></up-steps-item>
						<up-steps-item v-if="!isShowExpress" :title="expressData[expressIndex].road[0].context" :desc="expressData[expressIndex].road[0].time"></up-steps-item>
					</up-steps>
				</view>
				<view class="content_btn" v-if="expressData[expressIndex].road.length > 0" @click="handleScroll">
					<text>{{isShowExpress ? '收起' : '查看'}}更多物流明细</text>
				</view>
				<view class="no_tip" v-if="expressData[expressIndex].road.length <= 0">
					<up-icon name="car" size="60rpx" color="#666"></up-icon>
					<text>暂无物流信息</text>
				</view>
			</view>
			<view class="address">
				<view class="icon">
					<up-icon name="map" size="40rpx"></up-icon>
				</view>
				<view class="right">
					<view class="title">
						送至 {{orderData.buyer_province}}{{orderData.buyer_city}}{{orderData.buyer_district}}{{orderData.buyer_town}}{{orderData.buyer_address}}
					</view>
					<view class="text">
						{{orderData.buyer_name}} {{orderData.buyer_phone}}
					</view>
				</view>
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
					<view class="goods_info" v-for="item in orderData.order_goods_list" :key="item.goods_id">
						<view class="img">
							<bc-image :src="item.goods_image" width="100rpx" height="100rpx"></bc-image>
						</view>
						<view class="text">
							<view class="name" v-if="item.brand_manager_info.name">
								品牌经理: {{item.brand_manager_info.name}}
							</view>
							<view class="name" v-if="item.sales_manager_info.name">
								销售经理: {{item.sales_manager_info.name}}
							</view>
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
		    <view class="total" v-if="orderData">
				<view class="item">
					订单金额：<text>￥{{orderData.original_price}}</text>
				</view>
				<view class="item" v-if="orderData.relation_user_coupon_amount && orderData.relation_user_coupon_amount > 0">
					优惠券抵扣：<text>￥{{orderData.relation_user_coupon_amount}}</text>
				</view>
				<view class="item" v-if="orderData.relation_user_coupon2_amount && orderData.relation_user_coupon2_amount > 0">
					叠加券抵扣：<text>￥{{orderData.relation_user_coupon2_amount}}</text>
				</view>
		    	<view class="item" v-if="orderData.coupon_amount">
		    		冬储金抵扣：<text>￥{{orderData.coupon_amount}}</text>
		    	</view>
				<view class="item" v-if="orderData.card">
					储值卡抵扣：<text>￥{{orderData.card}}</text>
				</view>
				<view class="item">
					共优惠：<text style="margin-right: 20rpx;">￥{{orderData.discount_amount}} </text>合计：<text>￥{{orderData.order_price}}</text>
				</view>
		    </view>
			<view class="other" v-show="isShow">
				<view class="other_item">
					<view class="other_title">订单编号：</view>
					<view class="other_info">
						<text>{{orderData ? orderData.order_no : ''}}</text>
						<text class="other_tip" @click="handleCopy(orderData.order_no)">复制</text>
					</view>
				</view>
				<view class="other_item">
					<view class="other_title">下单时间：</view>
					<view class="other_info">{{orderData ? orderData.c_time : ''}}</view>
				</view>
				<view class="other_item">
					<view class="other_title">物流方式：</view>
					<view class="other_info">{{orderData ? orderData.delivery_type_info : ''}}</view>
				</view>
				<view class="other_item">
					<view class="other_title">订单备注：</view>
					<view class="other_info">{{orderData ? orderData.buyer_note : ''}}</view>
				</view>
				<view class="other_item" v-if="orderData.apply_refund_list && orderData.apply_refund_list.refund_id">
					<view class="other_title">退款状态：</view>
					<view class="other_info">{{orderData.apply_refund_list.refund_status_info}}</view>
				</view>
				<view class="other_item" v-if="orderData.apply_refund_list && orderData.apply_refund_list.refund_id">
					<view class="other_title">退款金额：</view>
					<view class="other_info">{{orderData.apply_refund_list.refund_amount}}</view>
				</view>
				<view class="other_item" v-if="orderData.apply_refund_list && orderData.apply_refund_list.refund_id">
					<view class="other_title">退款类型：</view>
					<view class="other_info">{{orderData.apply_refund_list.refund_type_info}}</view>
				</view>
				<view class="other_item" v-if="orderData.apply_refund_list && orderData.apply_refund_list.refund_id">
					<view class="other_title">退款原因：</view>
					<view class="other_info">{{orderData.apply_refund_list.refund_note}}</view>
				</view>
				<view class="other_item" v-if="isRefund">
					<view class="other_title">操作状态：</view>
					<view class="other_info">{{orderData.apply_refund_list.employee_status_info}}</view>
				</view>
			</view>
		</view>
		<!-- <view class="other" style="margin-top: 20rpx;">
			<view class="other_item">
				<view class="other_title">收货地址：</view>
				<view class="other_info" v-if="orderData">
					<text>{{orderData.buyer_name}}（{{orderData.buyer_phone}}）{{orderData.buyer_province + orderData.buyer_city + orderData.buyer_district + orderData.buyer_address}}</text>
				</view>
			</view>
		</view> -->
		<view class="inventory" style="margin-top: 20rpx;" v-if="orderData && orderData.warehouse_entry.length > 0">
			<view class="inventory_title">
				出库单
			</view>
			<view class="inventory_content">
				<view class="inventory_item" v-for="item in orderData.warehouse_entry" :key="item.id">
					<view class="cell">
						<view class="">
							出库单号：
						</view>
						<view class="">
							{{item.code}}
							<text style="color: #fb5b07;" @click="handleCopy(item.code)">复制</text>
						</view>
					</view>
					<view class="cell">
						<view class="">
							操作类型：
						</view>
						<view class="">
							{{item.document_type_info}}
						</view>
					</view>
					<view class="cell">
						<view class="">
							出库时间：
						</view>
						<view class="">
							{{item.c_time}}
						</view>
					</view>
					<view class="cell">
						<view class="">
							仓&emsp;&emsp;库：
						</view>
						<view class="">
							{{item.warehouse_name}}
						</view>
					</view>
					<view class="cell">
						<view class="">
							出库商品：
						</view>
						<view class="">
							<view class="cell_goods" v-for="it in item.goods_list" :key="it.id">
								<view class="cell_goods_img">
									<bc-image :src="it.goods_snap.goods_image" width="80rpx" height="80rpx"></bc-image>
								</view>
								<view class="cell_goods_info">
									<view class="bc-line-1">
										{{it.goods_snap.goods_name}}
									</view>
									<view class="">
										{{it.goods_count}}
									</view>
								</view>
							</view>
						</view>
					</view>
					<view class="cell">
						<view class="">
							相关照片：
						</view>
						<view class="">
							<view class="cell_img" @click="handlePreview(item.images_list)">
								<image :src="it" mode="" v-for="(it, i) in item.images_list" :key="i"></image>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		
		<view class="inventory" style="margin-top: 20rpx;" v-if="orderData && orderData.express_list.length > 0">
			<view class="inventory_title">
				出库物流单
			</view>
			<view class="inventory_content">
				<view class="inventory_item" v-for="item in orderData.express_list" :key="item.id">
					<view class="cell">
						<view class="">
							物流单号：
						</view>
						<view class="">
							{{item.code}}
							<text style="color: #fb5b07;" @click="handleCopy(item.code)">复制</text>
						</view>
					</view>
					<view class="cell">
						<view class="">
							操&ensp;作&ensp;人：
						</view>
						<view class="">
							{{item.operator_info.name}}
						</view>
					</view>
					<view class="cell">
						<view class="">
							创建时间：
						</view>
						<view class="">
							{{item.c_time}}
						</view>
					</view>
					<view class="cell">
						<view class="">
							物流公司：
						</view>
						<view class="">
							{{item.express_name}}
						</view>
					</view>
					<view class="cell">
						<view class="">
							司机名称：
						</view>
						<view class="">
							{{item.driver_name}}
						</view>
					</view>
					<view class="cell">
						<view class="">
							司机电话：
						</view>
						<view class="">
							{{item.driver_phone}}
						</view>
					</view>
					<view class="cell">
						<view class="">
							司机车牌：
						</view>
						<view class="">
							{{item.car_number}}
						</view>
					</view>
					<view class="cell">
						<view class="">
							相关照片：
						</view>
						<view class="">
							<view class="cell_img" @click="handlePreview(item.images_list)">
								<image :src="it" mode="" v-for="(it, i) in item.images_list" :key="i"></image>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		
		<view class="footer">
			<view class="btn">
				<view class="btn_item" @click.stop="handleCall(orderData.buyer_phone)">
					联系客户
				</view>
				<view class="btn_item" style="background-color: #909399;" @click.stop="handleRefund(-1)" v-if="isRefund && orderData.apply_refund_list && orderData.apply_refund_list.refund_status === 0 && orderData.apply_refund_list.employee_status === 0">
					拒绝退款
				</view>
				<view class="btn_item" style="background-color: #f56c6c;" @click.stop="handleRefund(1)" v-if="isRefund && orderData.apply_refund_list && orderData.apply_refund_list.refund_status === 0 && orderData.apply_refund_list.employee_status === 0">
					同意退款
				</view>
			</view>
		</view>
		<bc-permission-tip :show="showTip" title="拨打电话权限申请说明" content="我们将获取系统拨打电话功能,用于与客户电话沟通交流"></bc-permission-tip>
    </view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import {
		merchantMallOrderDetail,
		merchantMallRefundApplyListHandle
	} from "@/api/order.js"
	import {
		expressOrderList
	} from "@/api/warehouse.js"
	
	const showTip = ref(false)
	const isShow = ref(true)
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
	const expressData = ref([])
	const expressIndex = ref(0)
	const isShowExpress = ref(false)
	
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
	
	const handleRefund = ((i) =>{
		uni.showModal({
			title: '退款申请',
			content: `是否${i === 1 ? '同意' : '拒绝'}${orderData.value.order_no}订单的退款申请`,
			success: (res) => {
				if (res.confirm) {
					merchantMallRefundApplyListHandle({
						apply_id: orderData.value.apply_refund_list.refund_id,
						employee_status: i
					}).then((res) => {
						uni.$u.toast('操作成功');
						getOrderDetail()
						uni.$emit('editRefund')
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
	
	const getOrderDetail = (() =>{
		merchantMallOrderDetail({order_id: orderId.value}).then((res) => {
			orderData.value = res
			handleGetLogistics()
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
	
	const handleGetLogistics = (() =>{
		expressOrderList({
			page: 1,
			size: 100,
			order_no: orderData.value.order_no,
			order_code: "",
			offline_order_code: "",
		}).then(res => {
			if(res.list && res.list.length > 0){
				expressData.value = res.list
			}else{
				expressData.value = []
			}
		}).catch(err => {
			uni.$u.toast(err.msg)
		})
	})
	
	const handleScroll = (() =>{
		isShowExpress.value = !isShowExpress.value
		if(!isShowExpress.value){
			uni.pageScrollTo({
			  scrollTop: 0,
			  duration: 100  // 动画持续时间，单位ms
			})
		}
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
		.logistics{
			margin-bottom: 15rpx;
			padding: 20rpx;
			background-color: #fff;
			font-size: 28rpx;
			.top{
				margin-bottom: 20rpx;
				padding: 0rpx 0rpx 20rpx 0rpx;
				display: flex;
				width: 100%;
				overflow-x: scroll;
				border-bottom: 1rpx solid #f7f7f7;
				.top_item{
					margin-right: 40rpx;
					flex-shrink: 0;
				}
				.active{
					color: #6cd12d;
				}
			}
			.content{
				margin-bottom: 20rpx;
				border-bottom: 1rpx solid #f7f7f7;
				.content_top{
					margin: 0rpx 0rpx 20rpx;
					display: flex;
					align-items: center;
					.icon{
						image{
							width: 30rpx;
							height: 30rpx;
						}
					}
					.text{
						margin: 0rpx 20rpx 0rpx 10rpx;
						font-size: 26rpx;
						color: #666;
						flex: 1;
					}
					.btn{
						font-size: 27rpx;
						color: #666;
						text:nth-child(2){
							margin: 0rpx 5rpx;
							font-size: 22rpx;
						}
					}
				}
				.content_steps{
					padding: 0rpx 10rpx;
				}
				.content_btn{
					padding: 0rpx 0rpx 10rpx 10rpx;
					color: #666;
					text{
						padding-left: 20px;
						font-size: 24rpx;
					}
				}
				.no_tip{
					padding: 50rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					flex-direction: column;
					font-size: 26rpx;
					color: #666;
				}
			}
			.address{
				display: flex;
				.icon{
					margin-right: 15rpx;
					padding-top: 5rpx;
				}
				.right{
					.title{
						font-size: 28rpx;
						color: #333;
						font-weight: 500;
					}
					.text{
						font-size: 28rpx;
						color: #666;
					}
				}
			}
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