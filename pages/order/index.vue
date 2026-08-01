<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px'}">
			<view class="info">
				<view class="back" @click="goBack">
					<u-icon name="arrow-left" color="#92959b" size="36rpx"></u-icon>
				</view>
				<view class="btn">
					<view class="btn_item" style="font-size: 16px;">
						商城订单
					</view>
				</view>
				<view class="right"></view>
			</view>
			<view class="type" style="background-color: #fff;">
				<view :class="[params.order_type === 1 ? 'active' : '']" @click="handleChangeOrderType(1)">
					商品订单
				</view>
				<view :class="[params.order_type !== 1 ? 'active' : '']" @click="handleChangeOrderType(2)">
					服务订单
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
		<view :style="{width: '100%',height: `calc(370rpx + ${statusBarHeight+'px'})`}"></view>
		<view class="content">
			<swiper class="swiper" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 370rpx)`}"
				@change="handleChangeSwiper" :current="activeTab" :duration="300" previous-margin="0">
				<swiper-item v-for="(item, index) in tabList" :key="item.key">
					<scroll-view scroll-y="true" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 370rpx)`}"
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
							<view class="btn">
								<view class="" @click.stop="handleCall(item.buyer_phone)">
									联系客户
								</view>
								<view style="background-color: #fca61d;border: 1rpx solid #fca61d;" @click.stop="handleOutbound(item)" v-if="identity === 2 && item.order_type === 1 && item.order_goods_outbound_status === '未发货'">
									分配出库
								</view>
							</view>
						</view>
						<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
					</scroll-view>
				</swiper-item>
			</swiper>
		</view>
		<up-popup :show="popupShow" mode="bottom" @close="popupClose">
			<view class="pop">
				<view class="cell">
					<view class="">
						出库仓库：
					</view>
					<uni-data-select v-model="warehouseValue" :localdata="warehouseData" @change="handleChangeAll"
						placeholder="统一仓库"></uni-data-select>
				</view>
				<view class="cell">
					<view class="cell_goods">
						<view class="cell_item" v-for="(item, index) in selectOrder.goodsList" :key="item.id">
							<view class="cell_item_top">
								<view class="cell_img">
									<bc-image :src="item.goods_image" width="120" height="120" radius="10"></bc-image>
								</view>
								<view class="info">
									<view class="name bc-line-1">
										{{item.goods_name}}
									</view>
									<view class="info_item" v-if="item.goods_unit">
										商品规格：{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}
									</view>
									<view class="name">
										商品批次：{{ item.note ? item.note : '' }}
									</view>
									<view class="name" v-for="(it, i) in item.warehouse_info" :key="i">
										{{it.warehouse_name}}库存：{{ goodsUnitStock(item, it.warehouse_stock) || 0 }}
									</view>
									<view class="name">
										要出库数：<text style="color: #e44d44;">{{ item.count ? item.count : item.goods_count }} {{ goodsSpec(item.goods_spec, 1) }}
									    ({{ Number(item.count ? item.count : item.goods_count) * Number(item.goods_unit_scale) }} {{ goodsSpec(item.goods_spec, 0) }})</text>
									</view>
									<view class="info_item" style="display: flex;">
										<text>出库仓库：</text>
										<view class="batch">
											<view class="batch_item" v-for="(it, i) in item.warehouseData" :key="i">
												<view class="batch_input">
													<view class="" @click="handleShow(index, i)" style="flex: 1;">
														<input disabled type="text" placeholder="请选择仓库" style="pointer-events: none;" v-model="it.warehouse_name" />
													</view>
													<view style="display: flex;align-items: center;">
														<input type="munber" placeholder="请填写出库数量" v-model="it.count" @input="handleInput($event, it)" />
														<text>(件)</text>
													</view>
												</view>
												<view class="batch_btn" @click="handleDelBatch(item, i)">
													移除
												</view>
											</view>
											<view class="batch_add" @click="handleAddBatch(item)">
												添加出库仓库
											</view>
										</view>
									</view>
								</view>
							</view>
						</view>
					</view>
				</view>
				<view class="btn">
					<view class="" style="background-color: #e44d44;" @click="popupShow = false">
						取消
					</view>
					<view :class="[isCommit ? 'active' : '']" @click="handleAdd">
						确认
					</view>
				</view>
			</view>
		</up-popup>
		<bc-picker keyName="text" @cancel="showpicker = false" @commit="handleConfirm3" :show="showpicker"
			:columns="warehouseData" :closeOnClickOverlay="true" @close="showpicker = false"></bc-picker>
		<bc-permission-tip :show="showTip" title="拨打电话权限申请说明" content="我们将获取系统拨打电话功能,用于与客户电话沟通交流"></bc-permission-tip>
	</view>
</template>

<script setup>
	import { goodsSpec, goodsUnitStock } from '@/utils/tools.js'
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import { throttle, debounce } from "@/utils/tools.js"
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo,
		identity
	} = storeToRefs(loginInfo)
	
	import { 
		merchantMallOrderList,
	} from "@/api/order.js"
	import {
		merchantMyCustomerList
	} from '@/api/customer.js'
	import {
		warehouseList,
		mallOrderBindingWarehouseV3
	} from '@/api/warehouse.js'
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
		name: '待收货'
	}, {
		key: 5,
		name: '已完成'
	}])
	
	const params = reactive({
		page: 1,
		size: 20,
		keyword: "",
		status: 0,
		desc: "yes",
		order_by: "id",
		customer_id: "",
		employee_id: "",
		start_date: "",
		end_date: "",
		export: 0,
		order_type: 1,
		role_template : 7
	})
	const option = ref([{ label: '全部', value: '' }])
	const title1 = ref('全部')
	const DropdownRef = ref(null);
	const popupShow = ref(false)
	const warehouseData = ref([])
	const warehouseValue = ref('')
	const selectOrder = reactive({
		orderId: '',
		goodsList: []
	})
	const showpicker = ref(false)
	const goodsIndex = ref('')
	const warehouseIndex = ref('')

	onLoad((options) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		console.log(options);
		params.status = Number(options.id)
		if(options.index){
			params.employee_id = userInfo.value.user_id
			activeTab.value = Number(options.index)
		}
		getOrder()
		getMyCustomerList()
		getWarehouseList()
	})
	
	// 返回
	const goBack = (() =>{
		uni.navigateBack()
	})
	
	const handleOutbound = ((item) =>{
		warehouseValue.value = ''
		selectOrder.orderId = item.order_id
		const newArr = item.order_goods_list.map(it => {
			return {
				...it,
				warehouseData: [
					{
						mall_goods_id: it.mall_goods_id,
						warehouse_id: '',
						warehouse_name: '',
						count: '',
					}
				]
			}
		})
		selectOrder.goodsList = newArr
		popupShow.value = true
	})
	
	const handleAddBatch = ((item) =>{
		item.warehouseData.push({
			mall_goods_id: item.mall_goods_id,
			warehouse_id: '',
			warehouse_name: '',
			count: '',
		})
	})
	
	const handleDelBatch = ((item, i) =>{
		if(item.warehouseData.length <= 1){
			uni.$u.toast(`至少保留一个出库仓库`);
			return
		}
		item.warehouseData.splice(i, 1)
	})
	
	const handleInput = ((e, it) =>{
		let value = e.detail.value.replace(/[^\d]/g, '');
		value = value.replace(/^0+/, '');
		it.count = value === '' ? '' : value;
	})
	
	const popupClose = (() =>{
		popupShow.value = false
	})
	
	const handleChangeAll = ((e) =>{
		let data = warehouseData.value.find(item => item.value == e)
		warehouseValue.value = e
		selectOrder.goodsList.forEach(item =>{
			item.warehouseData[0].warehouse_id = e
			item.warehouseData[0].warehouse_name = data.text
			item.warehouseData[0].count = item.count
		})
	})
	
	const handleChange = ((e, item) =>{
		item.warehouse_id = e
	})
	
	const handleAdd = (() =>{
		const valid = validateGoodsDataWithDetails(selectOrder.goodsList)
		if(!valid.isValid){
			uni.$u.toast(valid.message);
			return
		}
		console.log(selectOrder.goodsList.map(item => item.warehouseData).flat());
		uni.showLoading({
			title: '操作中',
			mask: true
		})
		mallOrderBindingWarehouseV3({
			order_id: selectOrder.orderId,
			goods_list: selectOrder.goodsList.map(item => item.warehouseData).flat()
		}).then((res) => {
			uni.hideLoading()
			uni.showToast({
				icon: 'success',
				title: ' 操作成功'
			})
			popupShow.value = false
		}).catch(err =>{
			uni.hideLoading()
			uni.$u.toast(err.msg);
		})
	})
	
	const validateGoodsDataWithDetails = ((goodsList) =>{
		if (!goodsList || !Array.isArray(goodsList) || goodsList.length === 0) {
		    return { isValid: false, message: '商品列表为空或格式错误' };
		}
		
		for (let i = 0; i < goodsList.length; i++) {
		    const goods = goodsList[i];
		    
		    if (!goods.warehouseData || !Array.isArray(goods.warehouseData)) {
		        return { 
		            isValid: false, 
		            message: `商品 ${goods.goods_name} (${goods.goods_id}) 的warehouseData不存在或不是数组` 
		        };
		    }
		    
		    if (goods.warehouseData.length === 0) {
		        return { 
		            isValid: false, 
		            message: `商品 ${goods.goods_name} (${goods.goods_id}) 的warehouseData为空` 
		        };
		    }
		    
		    let totalCount = 0;
		    
		    for (let j = 0; j < goods.warehouseData.length; j++) {
		        const warehouse = goods.warehouseData[j];
		        
		        // 检查warehouse_id
		        if (!warehouse.warehouse_id || warehouse.warehouse_id === '') {
		            return { 
		                isValid: false, 
		                message: `请选择商品 ${goods.goods_name} 的出库仓库` 
		            };
		        }
		        
		        // 检查count
		        if (warehouse.count === null || warehouse.count === undefined || warehouse.count === '') {
		            return { 
		                isValid: false, 
		                message: `请填写商品 ${goods.goods_name} 的出库数量且不能为0` 
		            };
		        }
		        
		        const count = Number(warehouse.count);
		        if (isNaN(count)) {
		            return { 
		                isValid: false, 
		                message: `请填写正确的商品 ${goods.goods_name} 的出库数量` 
		            };
		        }
		        
		        totalCount += count;
		    }
		    
		    const externalCount = Number(goods.count);
		    if (isNaN(externalCount)) {
		        return { 
		            isValid: false, 
		            message: `商品 ${goods.goods_name} 的count不是有效数字` 
		        };
		    }
		    
		    if (totalCount !== externalCount) {
		        return { 
		            isValid: false, 
		            message: `商品 ${goods.goods_name} 的仓库分配数量(${totalCount})与要出库数量(${externalCount})不匹配` 
		        };
		    }
		}
		
		return { isValid: true, message: '所有数据验证通过' };
	})
	
	const handleChangeOrderType = ((type) =>{
		params.order_type = type
		handleSearch()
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
			url: "/pages/order/orderDetail?id=" + id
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
	
	const getWarehouseList = ((code) =>{
		warehouseList().then(res => {
			warehouseData.value = res.list.map(item => {
				return{
					text: item.warehouse_name,
					value: item.warehouse_id
				}
			})
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleShow = ((index, i) =>{
		goodsIndex.value = index
		warehouseIndex.value = i
		showpicker.value = true
	})
	
	const handleConfirm3 = ((e,index) =>{
		selectOrder.goodsList[goodsIndex.value].warehouseData[warehouseIndex.value].warehouse_name = e.text
		selectOrder.goodsList[goodsIndex.value].warehouseData[warehouseIndex.value].warehouse_id = e.value
		showpicker.value = false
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
			
			.type{
				display: flex;
				align-items: center;
				justify-content: center;
				width: 100%;
				height: 60rpx;
				background-color: #fff;
				view{
					padding: 5rpx 30rpx;
					color: #00a0ac;
					font-size: 28rpx;
					font-weight: 500;
					border: 1rpx solid #00a0ac;
				}
				.active{
					background-color: #00a0ac;
					color: #fff;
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
	
		.pop {
			padding: 20rpx 20rpx 20rpx;
			box-sizing: border-box;
			color: #333;
		
			.cell {
				padding: 15rpx 0rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				font-size: 28rpx;
				box-sizing: border-box;
				border-bottom: 1rpx solid #f8f8f8;
				
				.cell_goods{
					padding: 10rpx;
					width: 100%;
					height: 50vh;
					overflow-y: scroll;
					font-size: 27rpx;
					overflow-y: scroll;
					background-color: #f3f4f6;
					.cell_item{
						border-bottom: 6rpx dashed #fa685d;
						.cell_item_top{
							padding: 10rpx 0rpx;
							display: flex;
							.cell_img{
								margin-right: 20rpx;
								image{
									width: 120rpx;
									height: 120rpx;
								}
							}
							.info{
								flex: 1;
							}
							.info_item{
								.batch{
									flex: 1;
									.batch_item{
										padding-left: 10rpx;
										margin-top: 10rpx;
										display: flex;
										align-items: self-start;
										background-color: #fff;
										border-radius: 10rpx 20rpx 10rpx 10rpx;
									    .batch_input{
											margin-right: 15rpx;
											flex: 1;
											input{
												padding: 12rpx 15rpx;
												font-size: 26rpx;
												border-radius: 5rpx;
												border-bottom: 1rpx solid #ddd;
											}
										}	
										.batch_btn{
											padding: 5rpx 10rpx;
											font-size: 26rpx;
											color: #fff;
											background-color: #fa685d;
											border-radius: 0rpx 20rpx 0rpx 20rpx;
										}
									}
									.batch_add{
										margin-top: 10rpx;
										display: inline-block;
										padding: 8rpx 20rpx;
										font-size: 26rpx;
										color: #fff;
										background-color: #00a0ac;
									}
								}
							}
						}
					}
				}
				.item {
					flex: 1;
				}
			}
		
			.btn {
				width: 100%;
				display: flex;
				justify-content: space-around;
				align-items: center;
		
				view {
					width: 40%;
					padding: 20rpx 40rpx;
					box-sizing: border-box;
					text-align: center;
					background-color: #00a0ac;
					color: #fff;
					font-size: 28rpx;
				}
				
				.active{
					background-color: #ccc;
					color: #fff;
				}
			}
		}
	}
</style>