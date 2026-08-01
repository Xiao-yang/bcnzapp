<template>
    <view class='box'>
        <bc-title title="商品管理" :text="ckName ? ('(' + ckName + ')') : ''" :border="false" rightBtn="添加商品" @rightClick="handleAddGoods"></bc-title>
		<view class="search">
			<view class="item">
				<up-search placeholder="商品名称" v-model="params.goods_keyword" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			    <view class="search_btn" @click="handleClickInput">
			    	仓库
			    </view>
			</view>
			<view class="tabs">
				<up-dropdown active-color="#f56c6c" height="60rpx" duration="0" ref="DropdownRef">
					<up-dropdown-item :title="'品牌经理：' + title1">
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
		
		<view class="content">
			<scroll-view 
			    @scrolltolower="handleLoad"
			    scroll-y="true"
				class="list"
			    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 150rpx)`}">
				<view class="item" v-for="(item, index) in goodsList" :key="item.goods_id">
					<view class="title">
						<text class="bc-line-2">{{item.goods_name}}</text>
						<view :style="{color: item.show_in_shop !== 1 ? 'red' : '#00a0ac'}">{{item.show_in_shop === 1 ? '已上架' : '已下架'}}</view>
					</view>
					<view class="info">
						<view class="img" @click="handleView(item.goods_image)">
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
							<view class="info_item" v-if="item.warehouse_info.length > 0" v-for="it in item.warehouse_info" :key="it.warehouse_id">
								<view>{{it.warehouse_name}}：</view>
								<view>
								    {{it.warehouse_stock}}{{item.goods_spec ? `${item.goods_spec.split('/')[0]}` : ''}}
								    <text>({{parseInt(Number(it.warehouse_stock) / Number(item.goods_unit_scale)) ? parseInt(Number(it.warehouse_stock) / Number(item.goods_unit_scale)) : 0}}{{item.goods_unit_scale || item.goods_unit_scale == '0' ? '件' : ''}}{{(it.warehouse_stock % item.goods_unit_scale) ? (it.warehouse_stock % item.goods_unit_scale + (item.goods_unit_name ? item.goods_unit_name.slice(item.goods_unit_name.indexOf('/')+1) : '')) : ''}})</text>
								</view>
							</view>
						</view>
					</view>
					<view class="btns">
						<view class="" @click="handleSet(item.id)">
							设置可见采购商
						</view>
						<view @click="handleDetail(item)" style="background-color: #00a0ac;border: #00a0ac;color: #fff;">
							详情
						</view>
						<view @click="handleDel(item)" style="background-color: #f56c6c;border: #f56c6c;color: #fff;">
							删除
						</view>
						<view @click="handleEdit(item)">
							编辑
						</view>
						<view style="margin-top: 10rpx;" @click="handleTown(item.id)">
							设置一品一镇
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor=""></bc-loadmore>
			</scroll-view>
		</view>
		<bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false" @commit="handleConfirm3" :show="showpicker"
			:columns="warehouseData" :closeOnClickOverlay="true" @close="showpicker = false"></bc-picker>
		<up-popup :show="showPop" mode="center" bgColor="transparent">
			<view class="pop">
				<view class="cell">
					<view class="title">商品名称：</view>
					<view class="text">{{goodsInfo.goods_name}}</view>
				</view>
				<view class="cell">
					<view class="title">商品分类：</view>
					<view class="text">{{goodsInfo.goods_category}}</view>
				</view>
				<view class="cell">
					<view class="title">适销区域：</view>
					<view class="text">
					    <text v-for="(it, i) in goodsInfo.goods_suitable_area_name" :key="i">{{ it }}</text>
					</view>
				</view>
				<view class="cell">
					<view class="title">登记证号：</view>
					<view class="text">{{goodsInfo.goods_pd_no}}</view>
				</view>
				<view class="cell">
					<view class="title">商品详情：</view>
					<view class="text">
						<mp-html :content="goodsInfo.goods_info" />
					</view>
				</view>
			</view>
			<view class="pop_btn">
				<u-icon name="close" color="#fff" size="60rpx" @click="showPop = false"></u-icon>
			</view>
		</up-popup>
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
		zrGoodsUpdate,
		employeeList
	} from '@/api/home.js'
	
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isEmployee,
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
		inventory_alert: "0",
		page: 1,
		size: 20,
		brand_manager_id: 0
	})
	const timer = ref(null)
	const showpicker = ref(false)
	const warehouseData = ref([
		{warehouse_name: '全部', warehouse_id: ''}
	])
	const defaultIndex = ref([0])
	const ckName = ref()
	const bossFinance = ref([])
	const title1 = ref('全部')
	const option = ref([{ label: '全部', value: '' }])
	const DropdownRef = ref(null);
	const showPop = ref(false)
	const goodsInfo = ref({})
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		bossFinance.value = uni.getStorageSync('bossFinance')
		getWarehouseList()
		getEmployeeList()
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
	
	const handleSet = ((id) =>{
		pageSkipCheck('编辑商品可见不可见', 'page', '设置可见采购商', '/pages/home/productManage/settingVisible?id=', id)
	})
	
	const handleTown = ((id) =>{
		uni.navigateTo({
			url: "/pages/my/productManage/townList?id=" + id
		})
	})
	
	const handleView = ((item) =>{
		uni.previewImage({
			urls: [item]
		});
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
	
	const handleAddGoods = (() =>{
		uni.navigateTo({
			url: "/pages/my/productManage/addProduct"
		})
	})
	
	const handleDel = ((item) =>{
		if((!bossFinance.value.includes(1) || !bossFinance.value.includes(2) || !bossFinance.value.includes(6)) && item.brand_manager && item.brand_manager != userInfo.value.user_id && isEmployee.value){
			uni.$u.toast('无法删除其他品牌经理商品')
			return
		}
		uni.showModal({
			title: '提示',
			content: '是否删除该商品',
			success: (res) => {
				if (res.confirm) {
					item.status = 0
					zrGoodsUpdate(item).then(res =>{
						uni.$u.toast('删除成功')
						handleSearch()
					}).catch(err => {
						uni.hideLoading();
						uni.$u.toast(err.msg);
					})
				}
			}
		});
	})
	
	const handleEdit = ((item) =>{
		if((!bossFinance.value.includes(1) || !bossFinance.value.includes(2) || !bossFinance.value.includes(6)) && item.brand_manager && item.brand_manager != userInfo.value.user_id && isEmployee.value){
			uni.$u.toast('无法修改其他品牌经理商品')
			return
		}
		uni.navigateTo({
			url: "/pages/my/productManage/addProduct?id=" + item.goods_id
		})
	})
	
	const handleDetail = ((item) =>{
		goodsInfo.value = item
		showPop.value = true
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
	
	const getEmployeeList = (() =>{
		employeeList({
			desc: "yes",
			order_by: "id",
			page: 1,
			size: 10000,
			keyword: "",
			company_id: userInfo.value.user_company_id
		}).then(res => {
			if(res.list && res.list.length > 0){
				let arr = res.list.map(item => {
				    return {
				  	    label: item.name,
				  	    value: item.user_id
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
		params.brand_manager_id = item.value
		handleSearch()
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
			width: 100%;
			height: 150rpx;
			background-color: #fff;
			.item{
				display: flex;
				align-items: center;
				padding: 0rpx 20rpx;
				.search_btn{
					padding: 5rpx 0rpx 5rpx 5rpx;
					color: #00a0ac;
					font-size: 30rpx;
				}
			}
			.tabs{
				margin-top: 20rpx;
				height: 60rpx;
				background-color: #fff;
				z-index: 9999;
				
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
							margin-left: 30rpx;
							font-size: 26rpx;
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
						flex-wrap: wrap;
						width: 100%;
						view{
							margin-left: 15rpx;
							padding: 5rpx 25rpx;
							font-size: 26rpx;
							color: #484848;
							border-radius: 5rpx;
							border: 1px solid #bbbbbb;
						}
					}
				}
			}
		}
	
	    .pop{
			margin-bottom: 20rpx;
			padding: 20rpx;
			width: 80vw;
			height: 60vh;
			overflow-y: scroll;
			background-color: #fff;
			.cell{
				padding: 5rpx 0rpx;
				display: flex;
				font-size: 28rpx;
				.title{
					color: #333;
				}
				.text{
					color: #666;
					word-break: break-word;
					flex: 1;
					text{
						padding-right: 15rpx;
					}
				}
			}
		}
		.pop_btn{
			display: flex;
			justify-content: center;
		}
	}
</style>