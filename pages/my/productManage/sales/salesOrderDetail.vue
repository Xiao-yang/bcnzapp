<template>
    <view class='box' style="padding-bottom: 220rpx;">
		<bc-title :title="type === 'boss' ? '线下销售订单老板审批详情' : '线下销售订单财务审批详情'"></bc-title>
		<view class="tip" style="margin-bottom: 0rpx;">
			<view class="">
				财务审核状态
			</view>
			<view :style="{color: orderData.finance_review_status == 2 ? '#03db6c' : orderData.finance_review_status == 3 ? 'red' : ''}">
				{{orderData ? orderData.finance_review_status_info : ''}}
			</view>
		</view>
        <view class="tip" style="margin-bottom: 0rpx;">
        	<view class="">
        		老板审核状态
        	</view>
			<view :style="{color: orderData.boss_review_status == 2 ? '#03db6c' : orderData.boss_review_status == 3 ? 'red' : ''}">
				{{orderData ? orderData.boss_review_status_info : ''}}
			</view>
        </view>
		<view class="tip" style="margin-bottom: 0rpx;">
			<view class="">
				订单状态
			</view>
			<view class="">
				{{orderData ? orderData.order_goods_status_info : ''}}
			</view>
		</view>
		<view class="tip">
			<view class="">
				支付状态
			</view>
			<view class="">
				{{orderData ? orderData.order_pay_status_info : ''}}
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
  						送至 {{orderData.buyer_province}}{{orderData.buyer_city}}{{orderData.buyer_district}}{{orderData.buyer_address}}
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
							<view class="name" v-if="item.brand_manager_info.name">
								品牌经理: {{item.brand_manager_info.name}}
							</view>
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
		    </view>
			<view class="other">
				<view class="other_item">
					<view class="other_title">订单编号：</view>
					<view class="other_info">
						<text>{{orderData ? orderData.order_code : ''}}</text>
						<text class="other_tip" @click="handleCopy(orderData.order_code)">复制</text>
					</view>
				</view>
				<view class="other_item">
					<view class="other_title">下单时间：</view>
					<view class="other_info">{{orderData ? orderData.order_create_time : ''}}</view>
				</view>
				<view class="other_item">
					<view class="other_title">相关图片：</view>
					<view class="other_info">
						<view style="display: flex;flex-wrap: wrap;" @click="handlePreview(orderData.order_image_list)">
							<image style="display: block;width: 120rpx;height: 120rpx;margin: 0rpx 10rpx 10rpx 0rpx;" v-for="(it, i) in orderData.order_image_list" :key="i" :src="it"></image>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="other" style="margin-top: 20rpx;">
			<view class="other_item">
				<view class="other_title">物流单号：</view>
				<view class="other_info">{{orderData ? orderData.order_info : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">商品总金额(元)：</view>
				<view class="other_info">{{orderData ? orderData.order_origin_price : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">折扣(%)：</view>
				<view class="other_info">{{orderData ? orderData.discount_percent : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">折扣优惠(元)：</view>
				<view class="other_info">{{orderData ? orderData.discount_round : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">其他费用(元)：</view>
				<view class="other_info">{{orderData ? orderData.other_fee : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">其他费用说明：</view>
				<view class="other_info">{{orderData ? orderData.other_fee_note : ''}}</view>
			</view>
			<view class="other_item" v-if="orderData.return_order">
				<view class="other_title">已退款金额(元)：</view>
				<view class="other_info">{{orderData ? orderData.return_order.amount : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">客户名称：</view>
				<view class="other_info">{{orderData ? orderData.customer_info.name : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">客户电话：</view>
				<view class="other_info">{{orderData ? orderData.customer_info.phone : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">客户收货地址：</view>
				<view class="other_info">{{ orderData.buyer_name }}-{{ orderData.buyer_phone }}-{{ orderData.buyer_province }}-{{orderData.buyer_city }}-{{orderData.buyer_area }}-{{orderData.buyer_address }}</view>
			</view>
			<view class="other_item">
				<view class="other_title">客户备注：</view>
				<view class="other_info">{{ orderData.customer_info.note }}</view>
			</view>
			<!-- <view class="other_item">
				<view class="other_title">客户账户信息：</view>
				<view class="other_info">{{ orderData.payment_note }}</view>
			</view> -->
			<view class="other_item" v-if="orderData.create_operator">
				<view class="other_title">操作人：</view>
				<view class="other_info">{{orderData ? orderData.create_operator.name : ''}}</view>
			</view>
			<view class="other_item" v-if="orderData.create_operator">
				<view class="other_title">操作人电话：</view>
				<view class="other_info">{{orderData ? orderData.create_operator.phone : ''}}</view>
			</view>
		</view>
		
		<view class="footer" v-if="type === 'boss' && orderData.boss_review_status == 1">
			<view class="btn">
				<view class="btn_item" style="background-color: #f56c6c;" @click.stop="handleReview(3)">
					拒绝
				</view>
				<view class="btn_item" @click.stop="handleReview(2)">
					同意
				</view>
			</view>
		</view>
		<view class="footer" v-if="type === 'finance' && orderData.finance_review_status == 1">
			<view class="btn">
				<view class="btn_item" style="background-color: #f56c6c;" @click.stop="handleReview(3)">
					拒绝
				</view>
				<view class="btn_item" @click.stop="handleReview(2)">
					同意
				</view>
			</view>
		</view>
		<up-popup :show="showPop" mode="center">
 			<view class="pop">
 				<view :style="{color: reviewData.status === 2 ? '#00a0ac' : '#f56c6c', textAlign: 'center', marginBottom: '20rpx', fontSize: '32rpx'}">
 					{{reviewData.status === 2 ? '同意审批' : '拒绝审批'}}
 				</view>
 				<view class="cell">
 					<view class="title">订单&emsp;编号：</view>
 					<view class="text">{{reviewData.order}}</view>
 				</view>
				<view class="cell">
 					<view class="title">赊销&emsp;额度：</view>
 					<view class="text">{{reviewData.credit_sales}} 元</view>
 				</view>
 				<view class="cell">
 					<view class="title">已使用额度：</view>
 					<view class="text">{{reviewData.total_amount}} 元</view>
 				</view>
 				<view class="cell">
 					<view class="title">剩余&emsp;额度：</view>
 					<view class="text">{{reviewData.credit_sales - reviewData.total_amount}} 元</view>
 				</view>
 				<view class="cell">
 					<view class="title">备&emsp;&emsp;注：</view>
 					<view class="text">
 						<textarea type="text" placeholder="备注" :auto-height="true" maxlength="50" v-model="reviewData.note" />
 					</view>
 				</view>
 				<view class="btn">
 					<view :class="[reviewData.status === 2 ? 'a' : 'b']" @click="showPop = false">
 						取消
 					</view>
 					<view class="" :style="{backgroundColor: reviewData.status === 2 ? '#00a0ac' : '#f56c6c'}" @click="handleCommit">
 						确认审批
 					</view>
 				</view>
 			</view>
 		</up-popup>
    </view>
</template>

<script setup>
	import {
		offlineOrderDetail,
		offlineOrderReview,
 		creditSalesReport
	} from "@/api/order.js"
	import {
 		expressOrderList
 	} from "@/api/warehouse.js"
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo
	} = storeToRefs(loginInfo)
	
	const orderId = ref('')
	const orderData = ref()
	const type = ref('')
	const showPop = ref(false)
 	const reviewData = ref({
 		status: 2,
 		order: '',
 		note: '',
 		credit_sales: 0,
 		total_amount: 0,
 	})
	const expressData = ref([])
  	const expressIndex = ref(0)
  	const isShowExpress = ref(false)
	
	onLoad((options) =>{
		orderId.value = options.id
		type.value = options.type
		getOrderDetail()
	})
	
	const handlePreview = ((arr) =>{
		uni.previewImage({
		    urls: arr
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
	
	const handleReview = ((index) =>{
		uni.showLoading({
 			title: '加载中',
 			mask: true
 		})
		reviewData.value.order = orderData.value.order_code
 		reviewData.value.id = orderData.value.id
 		reviewData.value.status = index
		// 如果是财务审核则需要获取业务员的
 		creditSalesReport({
 			company_id: userInfo.value.user_company_id,
 			user_id: orderData.value.create_by,
 			year: orderData.value.c_time.split('-')[0],
 		}).then(res => {
 			if(res && res.length > 0){
 				reviewData.value.credit_sales = res[0].credit_sales
 				reviewData.value.total_amount = res[0].total_amount
 			}else{
 				uni.$u.toast('赊销额度查询失败');
 			}
 			showPop.value = true
 		}).catch(err =>{
 			uni.$u.toast(err.msg);
 		}).finally(() =>{
 			uni.hideLoading()
 		})
	})
	
	const handleCommit = (() =>{
 		offlineOrderReview({
 			order_id: reviewData.value.id,
 			review_type: type.value === 'boss' ? 1 : 2,
 			status: reviewData.value.status,
 			boss_review_note: type.value === 'boss' ? reviewData.value.note : '',
 			finance_review_note: type.value === 'boss' ? '' : reviewData.value.note
 		}).then(res => {
 			uni.$u.toast('操作成功');
 			showPop.value = false
			reviewData.value.note = ''
 			getOrderDetail()
 			uni.$emit('editReview')
 		}).catch(err =>{
 			uni.$u.toast(err.msg);
 		})
 	})
	
	const getOrderDetail = (() =>{
		offlineOrderDetail({
            order_id: orderId.value,
            role_template: 7
        }).then((res) => {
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
  			order_no: "",
  			order_code: "",
  			offline_order_code: orderData.value.order_code,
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
			padding: 15rpx 30rpx;
			position: fixed;
			bottom: 0;
			left: 0;
			display: flex;
			align-items: center;
			justify-content: flex-end;
			width: 100%;
			background-color: #fff;
			border-top: 1rpx solid #f3f4f6;
			.btn{
				display: flex;
				align-items: center;
				
				view{
					margin-left: 20rpx;
					padding: 10rpx 30rpx;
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
			padding: 30rpx 40rpx 20rpx;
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
				justify-content: space-between;
				width: 100%;
				height: 70rpx;
				font-size: 28rpx;
				color: #fff;
				/* background-color: $theme-color; */
				view{
					padding: 10rpx 20rpx;
					width: 48%;
					border-radius: 10rpx;
					text-align: center;
				}
				.a{
					background-color: #FFFFFF;
					color: #00a0ac;
					border: 1rpx solid #00a0ac;
				}
				.b{
					background-color: #FFFFFF;
					color: #f56c6c;
					border: 1rpx solid #f56c6c;
				}
			}
		}
	}
</style>