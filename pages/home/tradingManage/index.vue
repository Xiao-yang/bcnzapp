<template>
    <view class='box'>
        <bc-title title="交易对账" :border="false"></bc-title>
		<view class="search">
			<view class="item">
				<up-search placeholder="搜索客户名称" v-model="params.keyword" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			</view>
		</view>
		<view class="content">
			
		</view>
    </view>
</template>

<script setup>
	import { pageSkipCheck } from '@/utils/tools.js'
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
    const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		employee_id: "",
		status: 0
	})
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
	})
	
	const handleSearch = (() =>{
		params.page = 1
	})
	
	// 获取数据
	const getApplyList = (() => {
		loadStatus.value = 'loading'
		merchantCustomerApplyList(params).then(res => {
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
			.btn{
				margin-right: 15rpx;
				padding: 5rpx 15rpx;
				color: #fff;
				background-color: $theme-color;
				font-size: 26rpx;
				border-radius: 10rpx;
			}
		}
		.content{
			width: 100%;
		}
	}
</style>