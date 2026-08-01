<template>
	<view class="box">
		<bc-title title="物流路线列表" :text="ckName ? ('(' + ckName + ')') : ''" :showBack="true"></bc-title>
		<view class="top">
			<view class="tabs">
				<view :class="['tabs_item', tabIndex === index ? 'active_tabs' : '']" v-for="(item, index) in tabList"
					:key="item.id" @click="handleTabs(item, index)">
					{{item.name}}
				</view>
			</view>
			<view class="search">
				<u-search placeholder="请输入关键字" v-model="params.keyword" @custom="handleSearch" @search="handleSearch"
					:showAction="true" actionText="搜索" shape="square"></u-search>
				<view class="search_btn" @click="handleClickInput">
					仓库
				</view>
			</view>
		</view>
		<view class="content">
			<scroll-view scroll-y="true"
				:style="{ 'height': `calc(100vh - ${statusBarHeight + 44}px - 170rpx - ${!showTime ? '0rpx' : timeIndex === 2 ? '100rpx' : '50rpx'})`}"
				@scrolltolower="handleLoad">
				<view class="item" v-for="item in orderList" :key="item.order_id">
					<view class="name">
						状&emsp;&emsp;态：{{item.route_status_info}}
					</view>
					<view class="name">
						仓&emsp;&emsp;库：{{item.warehouse_info.warehouse_name}}
					</view>
					<view class="name">
						配送城市：{{item.delivery_province + item.delivery_city }}
					</view>
					<view class="time" style="display: flex;">
						<view>
							订单信息：
						</view>
						<view style="flex: 1;">
							<view v-for="(point, index) in item.point_list" :key="index" style="border-bottom: 1rpx dashed #ff0000;color: #666;">
							    <view>订单号：{{ point.order_no }}</view>
							    <view>收货人：{{ point.buyer_name + point.buyer_phone }}</view>
							    <view>配送点：{{ point.buyer_province + point.buyer_city + point.buyer_district + point.buyer_address }}</view>
							</view>
						</view>
					</view>
					<view class="time">
						创建时间：{{item.c_time}}
					</view>
					<view class="btn">
						<view style="background-color: red;" @click.stop="handleDel(item)" v-if="item.route_status != 1">
							删除
						</view>
						<view class="" @click.stop="handleChange(item)" v-if="item.route_status == 0">
							已安排
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" bgColor="#f8f8f8"></bc-loadmore>
			</scroll-view>
		</view>
		<bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false" @commit="handleConfirm3" :show="showpicker"
			:columns="warehouseData" :closeOnClickOverlay="true" @close="showpicker = false"></bc-picker>
	</view>
</template>

<script setup>
	import {
		logisticsRouteList,
		logisticsRouteStatus,
		warehouseList
	} from '@/api/warehouse.js'
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	const statusBarHeight = ref(0)
	const loadStatus = ref('loading')
	const tabIndex = ref(0)
	const tabList = ref([{
    		name: '全部',
    		id: 0
    	},
    	{
    		name: '未安排',
    		id: 1
    	},
    	{
    		name: '已安排',
    		id: 2
    	}
    ])
	const params = reactive({
    	company_id: "",
    	desc: "123",
    	order_by: "",
    	page: 1,
    	size: 20,
    	search_type: 0, //1 全部 2 未支付 3 未发货
    	key_word: "",
    	warehouse_id: ""
    })
	const orderList = ref([])
	const ckName = ref("")
	const showTime = ref(false)
	const showpicker = ref(false)
	const warehouseData = ref([{
    	warehouse_name: '全部',
    	warehouse_id: '0'
    }])
	const defaultIndex = ref([0])
	
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		params.company_id = userInfo.value.user_company_id
		getWarehouseList()
	}) 
	
	const handleClickInput = (() =>{
		showpicker.value= true
	})
	const handleConfirm3 = ((e,index) =>{
		defaultIndex.value= [index]
		params.warehouse_id = e.warehouse_id
		ckName.value= e.warehouse_name.slice(0, 5)
		showpicker.value= false
		params.page = 1
		orderList.value= []
		getOrderList()
	})
	const getWarehouseList = ((code) =>{
		warehouseList().then(res => {
			warehouseData.value= [...warehouseData.value, ...res.list]
			ckName.value= warehouseData.value[0].warehouse_name.slice(0, 5)
			params.warehouse_id = warehouseData.value[0].warehouse_id
			getOrderList()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const handleDel = ((item) =>{
		uni.showModal({
			title: '提示',
			content: '是否删除该物流路线？',
			success: async res => {
				if (res.confirm) {
					logisticsRouteStatus({
						id: item.id,
						status: 0,
					}).then(res =>{
						uni.$u.toast("删除成功");
						handleSearch()
					}).catch(err =>{
						uni.$u.toast(err);
					})
					
				}
			}
		})
	})
	const handleChange = ((item) =>{
		uni.showModal({
			title: '提示',
			content: '是否确认该物流路线已安排',
			success: async res => {
				if (res.confirm) {
					logisticsRouteStatus({
						id: item.id,
						status: 1,
					}).then(res =>{
						uni.$u.toast("确认成功");
						handleSearch()
					}).catch(err =>{
						uni.$u.toast(err);
					})
					
				}
			}
		})
	})
	const handleSearch = (() =>{
		params.page = 1
		orderList.value= []
		getOrderList()
	})
	const handleTabs = ((item, index) =>{
		if (index === tabIndex.value) return
		tabIndex.value= index
		params.page = 1
		params.search_type = item.id
		orderList.value= []
		getOrderList()
	})
	const getOrderList = (() =>{
		loadStatus.value= 'loading'
		logisticsRouteList(params).then(res => {
			if (params.page == 1) {
				orderList.value= res.list
			} else {
				orderList.value= [...orderList.value, ...res.list]
			}
			if (orderList.value.length === 0) {
				loadStatus.value= 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value= 'nomore';
			} else if (res.count === orderList.value.length) {
				loadStatus.value= 'nomore';
			} else {
				loadStatus.value= 'loadmore';
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const handleLoad = (() =>{
		if (loadStatus.value!= 'loadmore') {
			return false
		}
		loadStatus.value= 'loading'
		params.page += 1
		setTimeout(() => {
			getOrderList()
		}, 100);
	})
</script>

<style>
	page {
		background-color: #f8f8f8;
	}
</style>
<style lang="scss" scoped>
	.box {
		.top {
			padding: 10rpx 20rpx;
			font-size: 28rpx;
			background-color: #fff;
			border-bottom: 1rpx solid #f8f8f8;
			.tabs {
				margin: 10rpx 0rpx;
				display: flex;
				align-items: center;
				justify-content: space-around;
				height: 60rpx;

				.tabs_item {
					height: 60rpx;
					line-height: 60rpx;
					text-align: center;
				}

				.active_tabs {
					color: #6fcb28;
					border-bottom: 2rpx solid #6fcb28;
				}
			}

			.search {
				display: flex;
				align-items: center;
				height: 70rpx;
				.search_btn{
					padding: 5rpx 0rpx 5rpx 5rpx;
					color: #6fcb28;
				}
			}
		}

		.content {
			padding: 0rpx 20rpx;

			.item {
				margin-top: 15rpx;
				padding: 20rpx 25rpx;
				background-color: #FFFFFF;

				.num {
					font-size: 27rpx;
					display: flex;
					justify-content: space-between;

					.list_type {
						color: $theme-color;
						font-size: 24rpx;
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

				.btn {
					margin-top: 20rpx;
					display: flex;
					align-items: center;
					justify-content: flex-end;
					width: 100%;

					view {
						margin-left: 20rpx;
						padding: 5rpx 30rpx;
						font-size: 26rpx;
						color: #484848;
						border-radius: 5rpx;
						background-color: #2e97de;
						color: #fff;
					}
				}
			}
		}
	}
</style>