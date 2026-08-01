<template>
    <view class='box'>
        <bc-title title="库存预警列表" :text="ckName ? ('(' + ckName + ')') : ''" :border="false"></bc-title>
		<view class="search">
			<view class="item">
				<up-search placeholder="商品名称" v-model="params.goods_keyword" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			    <view class="search_btn" @click="handleClickInput">
			    	仓库
			    </view>
			</view>
		</view>
		<view class="content">
			<scroll-view 
			    @scrolltolower="handleLoad"
			    scroll-y="true"
				class="list"
			    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 90rpx)`}">
				<view class="item" v-for="(item, index) in goodsList" :key="item.goods_id">
					<view class="title">
						<text class="bc-line-2">{{item.goods_name}}</text>
					</view>
					<view class="info">
						<view class="img">
							<bc-image :src="item.goods_image" width="120" height="120" radius="10"></bc-image>
						</view>
						<view class="info_content">
							<view class="info_item" v-if="item.brand_manager">
								<view>品牌经理：</view>
								<view style="color: #f56c6c;">{{item.brand_manager_info.name}}</view>
							</view>
							<view class="info_item" v-if="item.goods_brand">
								<view>商品品牌：</view>
								<view>{{item.goods_brand}}</view>
							</view>
							<view class="info_item" v-if="item.goods_unit">
								<view>商品单位：</view>
								<view>{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}</view>
							</view>
							<view class="info_item">
								<view>宝乡通价：</view>
								<view>{{item.goods_web_price}}元</view>
							</view>
							<view class="info_item">
								<view>小程序价：</view>
								<view>{{item.goods_mini_program_price}}元</view>
							</view>
							<view class="info_item">
								<view>预警数量：</view>
								<view>
								    {{item.goods_stock_warning}}{{item.goods_spec ? `${item.goods_spec.split('/')[0]}` : ''}}
								    <text>({{parseInt(Number(item.goods_stock_warning) / Number(item.goods_unit_scale)) ? parseInt(Number(item.goods_stock_warning) / Number(item.goods_unit_scale)) : 0}}{{item.goods_unit_scale || item.goods_unit_scale == '0' ? '件' : ''}}{{(item.goods_stock_warning % item.goods_unit_scale) ? (item.goods_stock_warning % item.goods_unit_scale + (item.goods_unit_name ? item.goods_unit_name.slice(item.goods_unit_name.indexOf('/')+1) : '')) : ''}})</text>
								</view>
							</view>
							<view class="info_item" v-if="item.warehouse_info.length > 0" v-for="it in item.warehouse_info" :key="it.warehouse_id">
								<view>{{it.warehouse_name}}：</view>
								<view style="color: #f56c6c;">
								    {{it.warehouse_stock}}{{item.goods_spec ? `${item.goods_spec.split('/')[0]}` : ''}}
								    <text>({{parseInt(Number(it.warehouse_stock) / Number(item.goods_unit_scale)) ? parseInt(Number(it.warehouse_stock) / Number(item.goods_unit_scale)) : 0}}{{item.goods_unit_scale || item.goods_unit_scale == '0' ? '件' : ''}}{{(it.warehouse_stock % item.goods_unit_scale) ? (it.warehouse_stock % item.goods_unit_scale + (item.goods_unit_name ? item.goods_unit_name.slice(item.goods_unit_name.indexOf('/')+1) : '')) : ''}})</text>
								</view>
							</view>
						</view>
					</view>
					<view class="btns">
						<view @click="handleGo(item)" style="background-color: #f56c6c;border: #f56c6c;color: #fff;">
							去进货
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor=""></bc-loadmore>
			</scroll-view>
		</view>
		<bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false" @commit="handleConfirm3" :show="showpicker"
			:columns="warehouseData" :closeOnClickOverlay="true" @close="showpicker = false"></bc-picker>
    </view>
</template>

<script setup>
	import { pageSkipCheck } from '@/utils/tools.js'
	import {
		merchantApiGoodsListV2,
		employeeGoodsRecovery
	} from '@/api/customer.js'
	import {
		warehouseList
	} from '@/api/warehouse.js'
	import {
		zrGoodsUpdate
	} from '@/api/home.js'
	
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
    const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const goodsList = ref([])
	const params = reactive({
		warehouse_id: "",
		desc: "123",
		order_by: "id",
		status: 1,
		goods_keyword: "",
		show_in_shop: 0,
		inventory_alert: "1",
		page: 1,
		size: 20
	})
	const timer = ref(null)
	const showpicker = ref(false)
	const warehouseData = ref([
		{warehouse_name: '全部', warehouse_id: ''}
	])
	const defaultIndex = ref([0])
	const ckName = ref()
	const bossFinance = ref([])
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		bossFinance.value = uni.getStorageSync('bossFinance')
		// 如果不是老板财务管理员只能看自己的进货订单
		if(bossFinance.value.includes(1) || bossFinance.value.includes(2) || bossFinance.value.includes(6)){
			params.brand_manager_id = 0
		}else{
			params.brand_manager_id = userInfo.value.user_id
		}
		getWarehouseList()
	})
	
	onShow(() =>{
		uni.$on('changeProduct', (data) => {
			params.page = 1
			goodsList.value = []
			getMyGoodsList()
		})
	})
	
	onUnload(() =>{
		uni.$off('changeProduct');
	})
	
	const handleClickInput = (() =>{
		showpicker.value = true
	})
	
	const handleConfirm3 = ((e,index) =>{
		defaultIndex.value = [index]
		params.warehouse_id = e.warehouse_id
		ckName.value = e.warehouse_name.slice(0, 5)
		showpicker.value = false
		handleSearch()
	})
	
	const handleGo = (() =>{
		uni.navigateTo({
			url: "/pages/home/purchaseManage/index"
		})
	})
	
	const handleSearch = (() =>{
		goodsList.value = []
		params.page = 1
		getMyGoodsList()
	})
	
	// 获取数据
	const getMyGoodsList = (() => {
		loadStatus.value = 'loading'
		merchantApiGoodsListV2(params).then(res => {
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
			getMyGoodsList()
		}, 100);
	})
	
	const getWarehouseList = ((code) =>{
		warehouseList().then(res => {
			warehouseData.value = [...warehouseData.value , ...res.list]
			
			ckName.value = warehouseData.value[0].warehouse_name.slice(0, 5)
			params.warehouse_id = warehouseData.value[0].warehouse_id
			getMyGoodsList()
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
				display: flex;
				align-items: center;
				.search_btn{
					padding: 5rpx 0rpx 5rpx 5rpx;
					color: #00a0ac;
					font-size: 30rpx;
				}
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