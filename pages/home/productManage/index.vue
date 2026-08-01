<template>
    <view class='box'>
        <bc-title title="商品管理" :border="false" rightBtn="添加商品" @rightClick="handleSelectGoods"></bc-title>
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
						<view :style="{color: item.show_in_shop === 1 ? '#FFA500' : '#ccc'}">{{item.show_in_shop === 1 ? '公司已上架' : '公司已下架'}}</view>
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
								<view>宝乡通价：</view>
								<view>{{item.goods_web_price}}元</view>
							</view>
							<view class="info_item">
								<view>V&nbsp;I&nbsp;P&nbsp;&ensp;价：</view>
								<view>{{item.vip_price}}元</view>
							</view>
							<!-- <view class="info_item">
								<view>宝秤农资价：</view>
								<view>{{item.goods_sale_price}}元</view>
							</view> -->
							<view class="info_item" v-if="item.warehouse_info.length > 0" v-for="it in item.warehouse_info" :key="it.warehouse_id">
								<view>{{it.warehouse_name}}：</view>
								<view v-if="it.warehouse_stock">{{it.warehouse_stock}}{{item.goods_spec ? `${item.goods_spec.split('/')[0]}` : ''}}({{parseInt(Number(it.warehouse_stock) / Number(item.goods_unit_scale)) ? parseInt(Number(it.warehouse_stock) / Number(item.goods_unit_scale)) : 0}}{{item.goods_unit_scale || item.goods_unit_scale == '0' ? '件' : ''}}{{(it.warehouse_stock % item.goods_unit_scale) ? (it.warehouse_stock % item.goods_unit_scale + (item.goods_unit_name ? item.goods_unit_name.slice(item.goods_unit_name.indexOf('/')+1) : '')) : ''}})</view>
							</view>
						</view>
					</view>
					<view class="btns">
						<view class="" @click="handleSet(item.id)">
							设置可见采购商
						</view>
						<view @click="handleEdit(item.id, item.price_range)">
							编辑
						</view>
						<view @click="handleDelist(item.id)" v-if="current === 0">
							下架
						</view>
						<view style="border: 1rpx solid #00a0ac;color: #00a0ac;" @click="handleListing(item.id)" v-else>
							上架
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
		merchantMyGoodsList,
		employeeGoodsRecovery
	} from '@/api/customer.js'
	
    const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const goodsList = ref([])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		warehouse_id: "",
		is_default: "",
		show_in_shop: "",
		goods_status: 1
	})
	const tabList = ref([
		{ name: '销售中', id: 1 },
		{ name: '已下架', id: -1 }
	])
	const current = ref(0)
	const isUpdate = ref(false)
	const timer = ref(null)
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		getMyGoodsList()
	})
	
	onShow(() =>{
		if(isUpdate.value){
			isUpdate.value = false
			params.page = 1
			goodsList.value = []
			getMyGoodsList()
		}
		
		uni.$on('editProduct', (data) => {
			params.page = 1
			goodsList.value = []
			getMyGoodsList()
		})
	})
	
	onUnload(() =>{
		uni.$off('editProduct');
	})
	
	const handleSelectGoods = (() =>{
		isUpdate.value = true
		uni.navigateTo({
			url: "/pages/home/productWarehouse/index"
		})
	})
	
	const handleChange = ((e) =>{
		clearTimeout(timer.value)
		timer.value = setTimeout(() =>{
			current.value = e.index
			params.goods_status = e.id
			params.page = 1
			goodsList.value = []
			getMyGoodsList()
		},300)
	})
	
	const handleSet = ((id) =>{
		pageSkipCheck('编辑商品可见不可见', 'page', '设置可见采购商', '/pages/home/productManage/settingVisible?id=', id)
	})
	
	const handleEdit = ((id, price) =>{
		pageSkipCheck('编辑商品价格', 'page', '编辑', `/pages/home/productManage/editProduct?id=${id}&maxPrice=${price.max_price}&minPrice=${price.min_price}`)
	})
	
	const handleDelist = ((id) =>{
		if(pageSkipCheck('编辑商品下架', 'btn', '下架')){
			uni.showModal({
				title: '提示',
				content: '是否下架该商品',
				success: (res) => {
					if (res.confirm) {
						employeeGoodsRecovery({goods_id: id, goods_status: -1}).then((res) => {
							uni.$u.toast("下架成功");
							goodsList.value = []
							params.page = 1
							getMyGoodsList()
			            }).catch(err => {
			            	uni.$u.toast(err.msg);
			            })
					}
				}
			});
		}
	})
	
	const handleListing = ((id) =>{
		if(pageSkipCheck('编辑商品上架', 'btn', '上架')){
			uni.showModal({
				title: '提示',
				content: '是否上架该商品',
				success: (res) => {
					if (res.confirm) {
						employeeGoodsRecovery({goods_id: id, goods_status: 1}).then((res) => {
							uni.$u.toast("上架成功");
							goodsList.value = []
							params.page = 1
							getMyGoodsList()
			            }).catch(err => {
			            	uni.$u.toast(err.msg);
			            })
					}
				}
			});
		}
	})
	
	const handleSearch = (() =>{
		goodsList.value = []
		params.page = 1
		getMyGoodsList()
	})
	
	// 获取数据
	const getMyGoodsList = (() => {
		loadStatus.value = 'loading'
		merchantMyGoodsList(params).then(res => {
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
			if(params.goods_status === 1){
				tabList.value[0].name = '销售中(' + res.count +')'
			}else{
				tabList.value[1].name = '已下架(' + res.count +')'
			}
			getMyGoodsList1()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const getMyGoodsList1 = (() => {
		merchantMyGoodsList({
		    desc: "yes",
		    order_by: "id",
		    page: 1,
		    size: 1,
		    keyword: params.keyword,
		    warehouse_id: "",
		    is_default: "",
		    goods_status: current.value === 0 ? -1 : 1
		}).then(res => {
			if(current.value === 0){
				tabList.value[1].name = '已下架(' + res.count +')'
			}else{
				tabList.value[0].name = '销售中(' + res.count +')'
			}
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