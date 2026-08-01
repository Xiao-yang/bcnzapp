<template>
	<view class="box">
		<bc-title title="线下客户列表" rightBtn="添加客户" @rightClick="handleAddSupplier"></bc-title>
		<view class="select" :style="{ 'top': `calc(110rpx)`}">
			<up-search shape="square" v-model="params.key_word" @custom="handleSearch"
				@search="handleSearch" :showAction="true" actionText="搜索" :animation="true"></up-search>
		</view>
		<view class="content">
			<scroll-view
			    @scrolltolower="handleLoad"
			    scroll-y="true"
				class="list"
			    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 90rpx)`}">
				<view :class="['item', item.isCheck ? 'active' : '']" v-for="(item, index) in arrList" :key="item.id" @click="handleSelect(item)">
					<view class="info">
						<view class="img">
							<bc-image :src="item.image" width="120" height="120" radius="10"></bc-image>
						</view>
						<view class="info_content">
							<view class="info_item">
								<view>客户名称：</view>
								<view>{{item.name}}</view>
							</view>
							<view class="info_item">
								<view>手&ensp;机&ensp;号：</view>
								<view>{{item.phone}}</view>
							</view>
							<view class="info_item">
								<view>创建时间：</view>
								<view>{{item.c_time}}</view>
							</view>
							<view class="btns">
								<view class="" @click="handleEdit(item)">
									编辑
								</view>
								<view class="" @click="handleDel(item)" v-if="!isEmployee">
									删除
								</view>
							</view>
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor=""></bc-loadmore>
			</scroll-view>
		</view>
	</view>
</template>

<script setup>
	import {
		offlineCustomerList,
		offlineCustomerBathDelete
	} from "@/api/home.js"
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isEmployee,
		userInfo
	} = storeToRefs(loginInfo)
	
	const params = reactive({
		key_word: '',
		desc: "123",
		order_by: "id",
		page: 1,
		size: 20,
		company_id: ""
	})
	const arrList = ref([])
	const loadStatus = ref('loading')
	const statusBarHeight = ref(0)
	const bossFinance = ref([])
	
	onLoad((option) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		bossFinance.value = uni.getStorageSync('bossFinance')
		params.company_id = userInfo.value.user_company_id
		getSupplierList()
	})
	
	onShow(() =>{
		uni.$on('addCustomer', (data) => {
			handleSearch()
		})
	})
	
	onUnload(() =>{
		uni.$off('addCustomer');
	})
	
	const handleAddSupplier = (() =>{
		uni.navigateTo({
			url: "/pages/my/productManage/sales/addCustomer"
		})
	})
	
	const handleEdit = ((item) =>{
		uni.navigateTo({
			url: "/pages/my/productManage/sales/addCustomer?id=" + item.id
		})
	})
	
	const handleDel = ((item) =>{
		uni.showModal({
			title: '提示',
			content: '确定要删除吗',
			success: (res) => {
				if (res.confirm) {
					uni.showLoading({
						title: "删除中",
						mask: true
					})
					offlineCustomerBathDelete({ids: [item.id]}).then(res => {
						uni.$u.toast('删除成功!');
						handleSearch()
					}).catch(err => {
						uni.$u.toast(err.msg);
					}).finally(() =>{
						uni.hideLoading()
					})
				}
			}
		});
	})
	
	const handleSearch = (() =>{
		params.page = 1
		arrList.value = []
		getSupplierList()
	})
	
	const getSupplierList = (() =>{
		loadStatus.value = 'loading'
		offlineCustomerList(params).then(res => {
			if (params.page == 1) {
				arrList.value = res.list
			} else {
				arrList.value = [...arrList.value, ...res.list]
			}
			if (arrList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === arrList.value.length) {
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
			getSupplierList()
		}, 100);
	})
</script>
<style>
	page {
		background-color: #f6f7f9;
	}
</style>
<style lang="scss" scoped>
	.box {
		width: 100%;
		.select {
			padding: 0rpx 20rpx;
			display: flex;
			align-items: center;
			width: 100%;
			height: 90rpx;
			background-color: #fff;
		}

		.content {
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
							.btns{
								margin-top: 10rpx;
								display: flex;
								justify-content: flex-end;
								view{
									margin-left: 20rpx;
									padding: 5rpx 30rpx;
									font-size: 25rpx;
									color: #fff;
									border-radius: 5rpx;
								}
								view:nth-child(1){
									color: #f56c6c;
									border: 1rpx solid #f56c6c;
								}
								view:nth-child(2){
									background-color: #f56c6c;
								}
							}
						}
					}
				}
				.active{
					background-color: #dafbf2 !important;
					border: 1rpx solid #7efbb2 !important;
				}
			}
		}
	    
		.btn{
			padding: 0rpx 40rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			height: 110rpx;
			background-color: #fff;
			border-top: 1rpx solid #f3f4f6;
			z-index: 9;
			view{
				display: flex;
				align-items: center;
				justify-content: center;
				height: 75rpx;
				width: 100%;
				background-color: #00a0ac;
				color: #fff;
			}
		}
	}
</style>