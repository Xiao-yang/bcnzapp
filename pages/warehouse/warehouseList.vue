<template>
	<view class="box">
		<bc-title title="仓库详情" rightBtn="添加仓库" @rightClick="handleRightClick" :showBack="true"></bc-title>
		<view class="content">
			<view class="item" @click="handleRightClick(item)" v-for="item in warehouseData" :key="item.warehouse_id">
				<view class="img">
					<bc-image :src="item.warehouse_image" width="120" height="120" radius="10"></bc-image>
				</view>
				<view class="info">
					<view class="name">
						{{item.warehouse_name}}
					</view>
					<view class="phone">
						{{item.warehouse_phone}}
					</view>
				</view>
				<view class="icon" @click.stop="handleDel(item)">
					删除
				</view>
			</view>
			<bc-loadmore style="background-color: #f8f8f8;" :status="loadStatus"></bc-loadmore>
		</view>
	</view>
</template>

<script setup>
	import { warehouseList, editWarehouse } from '@/api/warehouse.js'
	
	const loadStatus = ref('loading')
	const navBarHeight = ref(90)
	const params = reactive({
    	desc: "string",
    	order_by: "string",
    	page: 1,
    	size: 15
    })
	const warehouseData = ref([])
	
	onLoad(() =>{
		getList()
		
		uni.$on('warehouseUpdate', (data) => {
			sendUpdate()
		})
	})
	
	onUnload(() =>{
		uni.$off('warehouseUpdate');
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
	
	const sendUpdate = (() =>{
		params.page = 1
		warehouseData.value = []
		getList()
	})
	
	const handleRightClick = ((item) =>{
		if(item){
			uni.navigateTo({
				url:'/pages/warehouse/changeWarehouse',
				success: (res) => {
				    res.eventChannel.emit('warehouseInfoUpdate', {
						data: item
					})
				}
			})
		}else{
			uni.navigateTo({
				url: "/pages/warehouse/changeWarehouse"
			})
		}
	})
	
	const handleDel = ((item) =>{
		uni.showModal({
			title: '提示',
			content: '确定要删除吗',
			success: (res) => {
				if (res.confirm) {
					item.status = '0'
					item.user_id = ''
					editWarehouse(item).then(result => {
						uni.$u.toast('删除成功!');
						sendUpdate()
					}).catch(err => {
						uni.$u.toast(err.msg);
					})
				}
			}
		});
	})
	
	const getList = (() =>{
		warehouseList(params).then(res=>{
			if (params.page == 1) {
				warehouseData.value = res.list
			} else {
				warehouseData.value = [...warehouseData.value, ...res.list]
			}
			if (warehouseData.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === warehouseData.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
			console.log(warehouseData.value);
		}).catch(err =>{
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
		.content{
			background-color: #fff;
			.item {
				padding: 20rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;
				width: 100%;
				box-sizing: border-box;
				color: #333;
				border-bottom: 1rpx solid #f8f8f8;
			
				.img {
					image {
						width: 120rpx;
						height: 120rpx;
						border-radius: 50%;
					}
				}
			
				.info {
					margin-left: 20rpx;
					flex: 1;
			
					.name {
						margin-bottom: 10rpx;
						font-size: 28rpx;
						font-weight: bold;
					}
			
					.phone {
						font-size: 28rpx;
					}
				}
			
				.icon {
					width: 100rpx;
					text-align: right;
					font-size: 28rpx;
				}
			}
		}
	}
</style>