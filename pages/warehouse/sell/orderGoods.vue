<template>
	<view class="box">
		<bc-title title="订单商品列表" :text="ckName ? ('(' + ckName + ')') : ''" :showBack="true"></bc-title>
		<view class="test">
			<view class="search">
				<view class="search_item">
					<u-search shape="square" placeholder="请输入商品名称/条码" v-model="params.goods_keyword" height="60rpx" :clearabled="true"
						@search="handleSearch" @custom="handleSearch"></u-search>
				</view>
				<view class="search_calss" @click="handleClickInput">
					仓库
				</view>
			</view>
		</view>
		<view class="content" :style="{ 'paddingTop': '108rpx'}">
			<view style="border-bottom: 1rpx solid #f8f8f8;" v-for="(item,index) in goodsData" :key="item.id">
				<view class="item">
					<view class="title">
						<text class="bc-line-2">{{item.goods_name}}</text>
						<view :style="{fontSize: '26rpx',color: item.outbound_status_info === '已出库' ? '#2bdc70' : item.outbound_status_info === '部分出库' ? '#FFA500' : '#ccc'}">{{item.outbound_status_info}}</view>
					</view>
					<view class="info">
						<view class="img">
							<bc-image :src="item.goods_image" width="120" height="120" radius="10"></bc-image>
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
								<view>订单编号：</view>
								<view>{{item.order_info.order_no}}</view>
							</view>
							<view class="info_item">
								<view>买家名称：</view>
								<view>{{item.order_info.buyer_name}}</view>
							</view>
							<view class="info_item">
								<view>买家电话：</view>
								<view>{{item.order_info.buyer_phone}}</view>
							</view>
							<view class="info_item">
								<view>买家地址：</view>
								<view>{{item.order_info.buyer_province + item.order_info.buyer_city + item.order_info.buyer_district + item.order_info.buyer_address}}</view>
							</view>
							<view class="info_item">
								<view>已出数量：</view>
								<view>{{item.outbound_count}}件</view>
							</view>
							<view class="info_item">
								<view>未出数量：</view>
								<view>{{item.unshipped_count}}件</view>
							</view>
						</view>
					</view>
					<view class="btns">
						<view class="" @click="handleGoOrder(item)">订单详情</view>
					</view>
				</view>
			</view>
			<bc-loadmore :status="loadStatus" bgColor="#f8f8f8"></bc-loadmore>
		</view>
		<bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false" @commit="handleConfirm1" :show="showpicker"
			:columns="warehouseData" :closeOnClickOverlay="true" @close="showpicker = false"></bc-picker>
	</view>
</template>

<script setup>
    import {
		merchantMallOrderGoodsList,
		warehouseList
	} from '@/api/warehouse.js'
	
	const defaultIndex = ref([0])
	const loadStatus = ref('loading')
	const statusBarHeight = ref(0)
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
	const goodsData = ref([])
	const showpicker = ref(false)
	const warehouseData = ref([])
	const ckName = ref('')
	
	onLoad((options) =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		getWarehouseList()
	})
	
	onReachBottom(() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getList()
		}, 100);
	})
	
	const handleGoOrder = ((item) =>{
		uni.navigateTo({
			url: `/pages/warehouse/sell/detail?id=${item.order_info.order_id}&warehouse=` + params.warehouse_id
		})
	})
	
	const handleClickInput = (() =>{
		showpicker.value = true
	})
	
	const handleConfirm1 = ((e,index) =>{
		defaultIndex.value = [index]
		params.warehouse_id = e.warehouse_id
		showpicker.value = false
		params.page = 1
		goodsData.value = []
		getList()
		if(e.warehouse_name){
			if(e.warehouse_name.length > 5){
				ckName.value = e.warehouse_name.slice(0, 5) + '...'
			}else{
				ckName.value = e.warehouse_name
			}
		}
	})
	
	const handleSearch = (() =>{
		params.page == 1
		getList()
	})
	
	const getList = ((item) =>{
		loadStatus.value = 'loading';
		merchantMallOrderGoodsList(params).then(res => {
			if (params.page == 1) {
				goodsData.value = res.list
			} else {
				goodsData.value = [...goodsData.value, ...res.list]
			}
			if (goodsData.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === goodsData.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const getWarehouseList = (() =>{
		warehouseList().then(res => {
			warehouseData.value = res.list
			params.warehouse_id = warehouseData.value[0].warehouse_id
			getList()
			
			if(warehouseData.value[0].warehouse_name){
				if(warehouseData.value[0].warehouse_name.length > 5){
					ckName.value = warehouseData.value[0].warehouse_name.slice(0, 5) + '...'
				}else{
					ckName.value = warehouseData.value[0].warehouse_name
				}
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f8f8f8;
	}
</style>
<style lang="scss" scoped>
	.box {
		width: 100%;
		background-color: #f8f8f8;

		::v-deep .u-tabs__wrapper__nav__item {
			width: 33% !important;
			background-color: #fff;
		}

		::v-deep .u-tabs {
			width: 100% !important;
		}

		.test {
			position: fixed;
			left: 0;
			width: 100%;
			z-index: 999;

			.tabs {
				padding: 0rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 88rpx;
				font-size: 28rpx;
				box-sizing: border-box;
				border-top: 1rpx solid #f8f8f8;
				border-bottom: 1rpx solid #f8f8f8;
				background-color: #fff;

			}

			.search {
				padding: 10rpx 30rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;
				width: 100%;
				height: 88rpx;
				color: #00a0ac;
				background-color: #fff;
				box-sizing: border-box;
				border-bottom: 1rpx solid #f8f8f8;

				.search_item {
					flex: 1;
				}

				.search_qr {
					margin: 0rpx 10rpx;
				}

				.search_calss {
					font-size: 28rpx;
				}
			}
		}

		.content {
			padding: 0rpx 20rpx;
			padding-top: 88rpx;
			width: 100%;

			.item {
				margin-bottom: 20rpx;
				padding: 15rpx 20rpx;
				width: 100%;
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
						margin-right: 5rpx;
						flex: 1;
					}
				}
							
				.info {
					padding: 0rpx 10rpx;
					display: flex;
					
					width: 100%;
					font-size: 26rpx;
					color: #92959b;
					.img{
						image{
							width: 100rpx;
							height: 100rpx;
							border-radius: 10rpx;
						}
					}
					.info_content{
						margin-left: 20rpx;
						flex: 1;
						.info_item{
							margin-bottom: 2rpx;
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
					display: flex;
					justify-content: flex-end;
					width: 100%;
					view{
						padding: 5rpx 25rpx;
						font-size: 24rpx;
						color: #666;
						border: 1rpx solid #c7c7c7;
						border-radius: 10rpx;
					}
				}
			}

			.check {
				padding: 10rpx;
				margin-bottom: 20rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;
				width: 100%;
				background-color: #f8f8f8;
				border-radius: 20rpx;
				box-sizing: border-box;

				.text {
					margin-left: 20rpx;
					font-size: 26rpx;
				}
			}

			.time {
				margin-bottom: 20rpx;
				font-size: 26rpx;
				color: #666;
			}
		}
	}
</style>