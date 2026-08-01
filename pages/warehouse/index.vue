<template>
	<view class="box">
		<bc-title title="仓库管理" rightBtn="我的仓库" @rightClick="handleRightClick"></bc-title>
		<view class="warehouse">
			<view class="warehouse_info">
				<view class="new" v-if="notifyList.length > 0 && notifyList[0].message_status !== 2" @click="handleNotify">
				    <u-icon name="bell-fill" color="red" size="35rpx"></u-icon>
					<view class="">{{notifyList[0].title}}</view>
					<view class="badge">
						<up-badge max="99" :value="notifyCount"></up-badge>
					</view>
				</view>
				<view class="new" v-else @click="handleNotify">
					暂无新消息
				</view>
			</view>
			<view class="warehouse_box" v-for="item in warehouseManage" :key="item.id">
				<view class="warehouse_title">
					<view class="icon"></view>
					<text>{{item.title}}</text>
				</view>
				<view class="warehouse_item" v-for="(it, i) in item.content" :key="i" @click="handleGoWarehouse(it.id)">
					<image :src="it.img" mode=""></image>
					<view class="">{{it.text}}</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import { merchantMyNotifyMessageList } from '@/api/chat.js'
	
	const notifyList = ref([])
	const notifyCount = ref(0)
	const warehouseManage = ref([
		{id: 3, title: '宝乡通商城销售出库管理', content: [
			{id: 2, img: '/static/icon/warehouse/chuku.png', text: '按销售单出库'},
			{id: 11, img: '/static/icon/warehouse/chuku2.png', text: '线下销售单出库'},
			{id: 7, img: '/static/icon/warehouse/spck.png', text: '商品出库'},
			{id: 8, img: '/static/icon/warehouse/chuku1.png', text: '销售订单商品列表'},
			{id: 12, img: '/static/icon/warehouse/wuliu.png', text: '物流线路列表'}
		]},
		{id: 2, title: '入库管理', content: [
			{id: 6, img: '/static/icon/warehouse/sprk.png', text: '商品入库'}
		]},
		{id: 1, title: '库存管理', content: [
			{id: 3, img: '/static/icon/warehouse/Inventory.png', text: '库存盘点'}
		]},
		{id: 4, title: '退货管理', content: [
			{id: 5, img: '/static/icon/warehouse/thd.png', text: '销售退货列表'}
		]},
		{id: 5, title: '调拨管理', content: [
			{id: 4, img: '/static/icon/warehouse/db.png', text: '仓库调拨'}
		]}
	])
	
	onShow(() => {
		getNotifyMessageList()
	})
	
	const handleRightClick = (() =>{
		uni.navigateTo({
			url: "/pages/warehouse/warehouseList"
		})
	})
	
	const handleNotify = (() =>{
		uni.navigateTo({
			url: "/pages/warehouse/notify/index"
		})
	})
	
	const handleGoWarehouse = ((id) =>{
		if (id === 1) {
		    uni.navigateTo({
		    	url: "/pages/warehouse/restock/index"
		    })
		}else if (id === 2) {
		    uni.navigateTo({
		    	url: "/pages/warehouse/sell/index"
		    })
		}else if (id === 3) {
		    uni.navigateTo({
		    	url: "/pages/warehouse/takeStock/index"
		    })
		}else if (id === 4) {
		    uni.navigateTo({
		    	url: "/pages/warehouse/allot/index"
		    })
		}else if (id === 5) {
		    uni.navigateTo({
		    	url: "/pages/warehouse/return/index"
		    })
		}else if (id === 6) {
		    uni.navigateTo({
		    	url: "/pages/warehouse/inventory/index?type=1"
		    })
		}else if (id === 7) {
		    uni.navigateTo({
		    	url: "/pages/warehouse/inventory/index?type=2"
		    })
		}else if (id === 8) {
		    uni.navigateTo({
		    	url: "/pages/warehouse/sell/orderGoods"
		    })
		}else if (id === 9) {
		    uni.navigateTo({
		    	url: "/pages/warehouse/applet/index"
		    })
		}else if (id === 10) {
		    uni.navigateTo({
		    	url: "/pages/warehouse/applet/orderGoods"
		    })
		}else if (id === 11) {
		    uni.navigateTo({
		    	url: "/pages/warehouse/offline/index"
		    })
		}else if (id === 12) {
		    uni.navigateTo({
		    	url: "/pages/warehouse/logistics/index"
		    })
		}
	})
	
	const getNotifyMessageList = (() =>{
		merchantMyNotifyMessageList({
		    desc: "yes",
		    order_by: "id",
		    page: 1,
		    size: 1,
		    keyword: "",
		    read_status: 1,
		    notify_type: 0,
		    sender: ""
		}).then((res) => {
			notifyList.value = res.list
			notifyCount.value = res.count
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f3f4f6;
	}
</style>
<style lang="scss" scoped>
    .box{
		.warehouse{
			padding-bottom: 20rpx;
			width: 100%;
			font-size: 26rpx;
			.warehouse_info{
				padding: 60rpx 30rpx 20rpx;
				width: 100%;
				background-color: #00a0ac;
				.new{
					position: relative;
					margin-top: 20rpx;
					padding: 20rpx;
					display: flex;
					align-items: center;
					font-size: 26rpx;
					background-color: #fff;
					border-radius: 20rpx;
					
					view{
						margin-right: 15rpx;
					}
					.badge{
						position: absolute;
						top: -10rpx;
						right: -10rpx;
					}
				}
			}
			.warehouse_box{
				padding: 0rpx 20rpx;
				width: 100%;
				.warehouse_title{
					margin: 20rpx 0rpx 20rpx;
					display: flex;
					align-items: center;
					.icon{
						margin-right: 12rpx;
						width: 13rpx;
						height: 40rpx;
						background-color: #00a0ac;
					}
					text{
						color: #333;
						font-weight: 500;
						line-height: 40rpx;
						font-size: 30rpx;
					}
				}
				.warehouse_item{
					margin-bottom: 20rpx;
					padding: 20rpx 30rpx;
					display: flex;
					align-items: center;
					background-color: #fff;
					image{
						margin-right: 20rpx;
						width: 80rpx;
						height: 80rpx;
					}
					view{
						color: #333;
						font-size: 28rpx;
					}
				}
			}
		}
	}
</style>
