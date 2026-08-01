<template>
    <view class='box'>
        <bc-title title="申请记录" :border="false"></bc-title>
		<view class="search">
			<view class="item">
				<up-search placeholder="关键词" v-model="params.keyword" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			</view>
			<up-tabs :list="tabList" lineWidth="30" lineColor="#f56c6c"
			    @change="handleChangeTab"
			    :activeStyle="{
			        color: '#303133',
			        fontWeight: 'bold',
					fontSize: '28rpx'
			    }" :inactiveStyle="{
			        color: '#606266',
					fontSize: '28rpx'
			    }" itemStyle="padding-left: 15px; padding-right: 15px; height: 34px;">
			</up-tabs>
		</view>
		<view class="content">
			<scroll-view 
			    @scrolltolower="handleLoad"
			    scroll-y="true"
				class="list"
			    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 190rpx)`}">
				<view class="item" v-for="(item, index) in applyList" :key="item.id">
					<view class="top">
						<view class="order_no">
							{{item.apply_user_name}}
						</view>
						<!-- <view class="tip">
							{{item.apply_status}}
						</view> -->
					</view>
					<view class="bottom">
						<view class="cell">
							<view class="title">
								申请时间：
							</view>
							<view class="text">
								{{item.c_time}}
							</view>
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
			</scroll-view>
		</view>
    </view>
</template>

<script setup>
	import {
		customerJoinApplyList
	} from '@/api/customer.js'
	
    const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const applyList = ref([])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		status: 0
	})
	const tabList = ref([{
		key: 0,
		name: '全部',
	}, {
		key: 1,
		name: '待处理',
	}, {
		key: 2,
		name: '已处理'
	}, {
		key: 3,
		name: '已拒绝'
	}, {
		key: 4,
		name: '已同意'
	}])
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		getCustomerList()
	})
	
	const handleChangeTab = ((e) =>{
		applyList.value = []
		params.page = 1
		params.status = e.key
		getCustomerList()
	})
	
	const handleSearch = (() =>{
		applyList.value = []
		params.page = 1
		getCustomerList()
	})
	
	// 获取数据
	const getCustomerList = (() => {
		loadStatus.value = 'loading'
		customerJoinApplyList(params).then(res => {
			if (params.page == 1) {
				applyList.value = res.list
			} else {
				applyList.value = [...applyList.value, ...res.list]
			}
			if (applyList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === applyList.value.length) {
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
			getCustomerList()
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
			padding: 0rpx 20rpx 10rpx;
			display: flex;
			flex-direction: column;
			justify-content: space-between;
			width: 100%;
			height: 150rpx;
			background-color: #fff;
			border-bottom: 1rpx solid #f3f4f6;
			.tabs{
				height: 70rpx;
				width: 100%;
				background-color: #fff;
				::v-deep .u-tabs__wrapper__nav__item{
					width: 20% !important;
					height: 70rpx !important;
					font-size: 30rpx !important;
				}
			}
		}
		.content{
			padding: 20rpx;
			width: 100%;
			.list{
				width: 100%;
				.item {
					margin-bottom: 20rpx;
					padding: 20rpx;
					background-color: #fff;
					.top{
						margin-bottom: 5rpx;
						display: flex;
						align-items: center;
						justify-content: space-between;
						color: #333;
						font-size: 30rpx;
						.tip{
							color: $theme-color;
						}
					}
					.bottom{
						padding: 0rpx 10rpx;
						font-size: 26rpx;
						.cell{
							display: flex;
							.title{
								margin-right: 10rpx;
								color: #333;
							}
							.text{
								color: #666;
								flex: 1;
							}
						}
					}
				}
			}
		}
	}
</style>