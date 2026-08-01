<template>
	<view class="box">
		<bc-title title="商品一品一镇信息列表" rightBtn="新增" @rightClick="handleAdd"></bc-title>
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
				<view class="goods" v-if="goodsInfo.goods_id">
					<view class="title">
						<text class="bc-line-2">{{goodsInfo.goods_name}}</text>
						<view :style="{color: goodsInfo.show_in_shop !== 1 ? 'red' : '#00a0ac'}">{{goodsInfo.show_in_shop === 1 ? '已上架' : '已下架'}}</view>
					</view>
					<view class="info">
						<view class="img" @click="handleView(goodsInfo.goods_image)">
							<bc-image :src="goodsInfo.goods_image" width="120" height="120" radius="10"></bc-image>
						</view>
						<view class="info_content">
							<view class="info_item" v-if="goodsInfo.brand_manager">
								<view>品牌经理：</view>
								<view style="color: #f56c6c;">{{goodsInfo.brand_manager_info.name}}</view>
							</view>
							<view class="info_item" v-if="goodsInfo.goods_brand">
								<view>商品品牌：</view>
								<view>{{goodsInfo.goods_brand}}</view>
							</view>
							<view class="info_item" v-if="goodsInfo.goods_unit">
								<view>商品单位：</view>
								<view>{{goodsInfo.goods_unit ? (goodsInfo.goods_unit + (goodsInfo.goods_unit_name && goodsInfo.goods_unit_name.length > 2 ? goodsInfo.goods_unit_name.slice(0,goodsInfo.goods_unit_name.indexOf('/')) : '') + ' x ' + (goodsInfo.goods_unit_scale + goodsInfo.goods_spec)) : ''}}</view>
							</view>
							<view class="info_item">
								<view>宝乡通价：</view>
								<view>{{goodsInfo.goods_web_price}}元</view>
							</view>
							<view class="info_item">
								<view>小程序价：</view>
								<view>{{goodsInfo.goods_mini_program_price}}元</view>
							</view>
						</view>
					</view>
				</view>
				<view class="item" v-for="(item, index) in arrList" :key="item.id" @click="handleSelect(item)">
					<view class="info">
						<view class="info_content">
							<view class="info_item">
								<view>收货人名称：</view>
								<view>{{item.name}}</view>
							</view>
							<view class="info_item">
								<view>登录手机号：</view>
								<view>{{item.phone}}</view>
							</view>
							<view class="info_item">
								<view>区&emsp;&emsp;&emsp;域：</view>
								<view>{{ item.province }} {{ item.city }} {{ item.district }} {{ item.town }}</view>
							</view>
							<view class="btns">
								<view class="" @click="handleDel(item)">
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
		zrGoodsDetail,
		goodsTownList,
		goodsTownDelete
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
		desc: 'yes',
		order_by: 'id',
		page: 1,
		size: 10,
		key_word: '',
		goods_id: ''
	})
	const goodsInfo = ref({})
	const arrList = ref([])
	const loadStatus = ref('loading')
	const statusBarHeight = ref(0)
	const bossFinance = ref([])
	
	onLoad((option) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		bossFinance.value = uni.getStorageSync('bossFinance')
		params.goods_id = option.id
		getDetail(params.goods_id)
		getTownList()
		
		uni.$on('setTown', (data) => {
			handleSearch()
		})
	})
	
	onUnload(() =>{
		uni.$off('setTown');
	})
	
	const handleAdd = (() =>{
		uni.navigateTo({
			url: "/pages/my/productManage/setTown?id=" + params.goods_id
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
					goodsTownDelete({ids: [item.id]}).then(res => {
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
		getTownList()
	})
	
	const getTownList = (() =>{
		loadStatus.value = 'loading'
		goodsTownList(params).then(res => {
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
			getTownList()
		}, 100);
	})
	
	const getDetail = ((id) =>{
		zrGoodsDetail({
	        goods_id: id
	    }).then(res =>{
			goodsInfo.value = res
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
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
				.goods {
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
				}
				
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
								margin-top: 20rpx;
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
			}
		}
	}
</style>