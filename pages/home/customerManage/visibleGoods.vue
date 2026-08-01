<template>
    <view class='box'>
        <bc-title title="可见商品" :border="false"></bc-title>
		<view class="search">
			<view class="item">
				<up-search placeholder="商品名称" v-model="params.keyword" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			</view>
		</view>
		<!-- <view class="tabs">
			<up-dropdown active-color="#f56c6c" height="70rpx" duration="0">
				<up-dropdown-item @change="handleChange" v-model="value2" :title="optionsTitle" :options="option"></up-dropdown-item>
			</up-dropdown>
		</view> -->
		<view class="content">
			<scroll-view 
			    @scrolltolower="handleLoad"
			    scroll-y="true"
				class="list"
			    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 90rpx)`}">
				<view class="item" v-for="(item, index) in goodsList" :key="item.id">
					<view class="title">
						<text class="bc-line-2">{{item.goods_name}}</text>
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
								<view>VIP&ensp;价格：</view>
								<view>{{item.vip_price}}元</view>
							</view>
							<!-- <view class="info_item">
								<view>宝秤农资价：</view>
								<view>{{item.goods_sale_price}}元</view>
							</view> -->
						</view>
					</view>
					<view class="btns">
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor=""></bc-loadmore>
			</scroll-view>
		</view>
    </view>
</template>

<script setup>
	import {
		customerGoodsList,
		merchantMyCustomerList
	} from '@/api/customer.js'
	import {
		userCompanyDeliverAddressList
	} from "@/api/utils.js"
	
    const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const goodsList = ref([])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
	    customer_id: "",
		province: "",
		city: "",
		district: ""
	})
	const option = ref([])
	const specialGoods = ref(null)
	const value2 = ref('')
	const optionsTitle = ref('客户')
	
	onLoad((options) =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		params.customer_id = options.id
		value2.value = options.id
		
		userCompanyDeliverAddressList({
			page: 1,
			size: 1,
			status: 1,
			user_id: options.user ? options.user : ''
		}).then(res => {
			if(res.list && res.list.length > 0){
				params.province = res.list[0].province
				params.city = res.list[0].city
				params.district = res.list[0].district
			}
			getGoodsList()
		}).catch(err => {
			getGoodsList()
		})
	})
	
	const handleSearch = (() =>{
		goodsList.value = []
		params.page = 1
		getGoodsList()
	})
	
	const handleChange = ((e) =>{
		let item = option.value.find(item => item.value == e)
		optionsTitle.value = item.label
		params.customer_id = e
		value2.value = e
		params.page = 1
		goodsList.value = []
		getGoodsList()
	})
	
	// 获取数据
	const getGoodsList = (() => {
		loadStatus.value = 'loading'
		customerGoodsList(params).then(res => {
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
			getGoodsList()
		}, 100);
	})
	
	const getMyCustomerList = (() =>{
		merchantMyCustomerList({
			desc: "yes",
			order_by: "id",
			page: 1,
			size: 10000,
			keyword: "",
			export: 0,
			status: 1,
			role_template : 7
		}).then(res => {
			if(res.list && res.list.length > 0){
				let arr = res.list.map(item => {
				    return {
				  	    label: item.name,
				  	    value: item.id
				    }
				})
				option.value = arr
			}
			console.log(option.value);
			getGoodsList()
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
			}
		}
		.tabs{
			height: 70rpx;
			background-color: #fff;
			border-bottom: 1rpx solid #f0f3f8;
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
							font-size: 26rpx;
							color: #92959b;
						}
					}
								
					.info {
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
						display: flex;
						align-items: center;
						justify-content: flex-end;
						width: 100%;
						view{
							margin-left: 20rpx;
							padding: 6rpx 25rpx;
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