<template>
    <view class='box'>
        <bc-title title="订单商品管理" :border="false"></bc-title>
		<view class="search">
			<view class="item">
				<up-search placeholder="商品名称" v-model="params.keyword" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			</view>
		</view>
		<view class="tabs">
			<up-tabs :list="tabList" @change="handleChange" lineWidth="30" lineColor="#f56c6c" :activeStyle="{
			            color: '#303133',
			            fontWeight: 'bold',
						fontSize: '28rpx'
			        }" :inactiveStyle="{
			            color: '#606266',
						fontSize: '28rpx'
			        }" itemStyle="padding-left: 15px; padding-right: 15px; height: 30px;">
			</up-tabs>
		</view>
		<view class="content">
			<scroll-view 
			    @scrolltolower="handleLoad"
			    scroll-y="true"
				class="list"
			    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 160rpx)`}">
				<view class="item" v-for="(item, index) in goodsList" :key="item.id">
					<view class="title">
						<text class="bc-line-2">{{item.goods_name}}</text>
						<view :style="{color: item.outbound_status_info === '已出库' ? '#2bdc70' : item.outbound_status_info === '部分出库' ? '#FFA500' : '#ccc'}">{{item.outbound_status_info}}</view>
					</view>
					<view class="info">
						<view class="img">
							<bc-image :src="item.goods_image" width="80" height="80" radius="10"></bc-image>
						</view>
						<view class="info_content">
							<view class="info_item" v-if="item.goods_brand">
								<view>商品品牌：</view>
								<view>{{item.goods_brand}}</view>
							</view>
							<view class="info_item" v-if="item.goods_unit">
								<view>商品单位：</view>
								<view>{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}</view>
							</view>
							<view class="info_item">
								<view>支付方式：</view>
								<view>{{item.order_info.payment_method_info}}</view>
 							</view>
							<view class="info_item">
								<view>订单单号：</view>
								<view>{{item.order_info.order_no}}</view>
							</view>
							<view class="info_item">
								<view>买家名称：</view>
								<view>{{item.order_info.buyer_name}}</view>
							</view>
							<view class="info_item" @click="handleCall(item.order_info.buyer_phone)">
								<view>买家电话：</view>
								<view>{{item.order_info.buyer_phone}}<text style="color: #FFA500;font-size: 22rpx;">（点击联系）</text></view>
							</view>
							<view class="info_item">
								<view>买家地址：</view>
								<view>{{item.order_info.buyer_address}}</view>
							</view>
							<view class="info_item">
								<view>已出数量：</view>
								<view>{{item.outbound_count}}</view>
							</view>
							<view class="info_item">
								<view>未出数量：</view>
								<view>{{item.unshipped_count}}</view>
							</view>
						</view>
					</view>
					<view class="btns">
						<view class="" @click="handleDetail(item)">
							订单详情
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor=""></bc-loadmore>
			</scroll-view>
		</view>
    </view>
</template>

<script setup>
	import { pageSkipCheck } from '@/utils/tools.js'
	import {
		merchantMallOrderGoodsList
	} from '@/api/order.js'
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
    const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const goodsList = ref([])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		start_date: "",
		end_date: "",
		employee_id: "",
		warehouse_id: "",
		seller_company: "",
		outbound_status: 0
	})
	const tabList = ref([
		{ name: '全部', id: 0 },
		{ name: '已出库', id: 1 },
		{ name: '部分出库', id: 2 },
		{ name: '未出库', id: 3 }
	])
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		params.employee_id = userInfo.value.user_id
		params.seller_company = userInfo.value.user_company_id
		getOrderGoodsList()
	})
	
	const handleSearch = (() =>{
		goodsList.value = []
		params.page = 1
		getOrderGoodsList()
	})
	
	const handleChange = ((e) =>{
		goodsList.value = []
		params.page = 1
		params.outbound_status = e.id
		getOrderGoodsList()
	})
	
	const handleDetail = ((item) =>{
		uni.navigateTo({
			url: "/pages/order/orderDetail?id=" + item.order_info.id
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
	
	// 获取数据
	const getOrderGoodsList = (() => {
		loadStatus.value = 'loading'
		merchantMallOrderGoodsList(params).then(res => {
			if (params.page == 1) {
				goodsList.value = res.list
			} else {
				goodsList.value = [...goodsList.value, ...res.list]
			}
			if (goodsList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === goodsList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const handleLoad = (() => {
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getOrderGoodsList()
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
		width: 100%;
		
		.search{
			padding: 0rpx 20rpx;
			display: flex;
			align-items: center;
			width: 100%;
			height: 90rpx;
			background-color: #fff;
			.item{
				flex: 1;
			}
		}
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
			width: 100%;
			.list{
				padding: 0rpx 20rpx;
				box-sizing: border-box;
				.item {
					margin-top: 15rpx;
					padding: 20rpx;
					color: #333;
					background-color: #fff;
					border-radius: 20rpx;
					.title{
						display: flex;
						justify-content: space-between;
						align-items: center;
						margin-bottom: 15rpx;
						font-size: 28rpx;
						padding-bottom: 10rpx;
						border-bottom: 1rpx solid #f8f8f8;
						text{
							flex: 1;
						}
						view{
							margin-left: 50rpx;
							display: flex;
							align-items: center;
							font-size: 24rpx;
							color: #92959b;
						}
					}
								
					.info {
						padding: 0rpx 10rpx;
						display: flex;
						
						width: 100%;
						font-size: 28rpx;
						color: #92959b;
						
						.info_content{
							margin-left: 20rpx;
							flex: 1;
							.info_item{
								margin-bottom: 5rpx;
								display: flex;
								width: 100%;
								view:nth-child(1){
								}
								view:nth-child(2){
									flex: 1;
									color: #333;
								}
							}
						}
					}
					.btns{
						margin-top: 20rpx;
						display: flex;
						align-items: center;
						justify-content: flex-end;
						width: 100%;
						view{
							margin-left: 20rpx;
							padding: 5rpx 35rpx;
							font-size: 26rpx;
							color: #484848;
							border-radius: 5rpx;
							border: 1px solid #bbbbbb;
						}
					}
				}
			}
		}
	}
</style>