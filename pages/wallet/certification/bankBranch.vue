<template>
	<view class="box">
		<bc-title title="开户支行"></bc-title>
		<view class="select">
			<up-search shape="square" v-model="params.keyword" @change="handleChange" @custom="handleSearch"
				@search="handleSearch" :showAction="true" actionText="搜索" :animation="true"></up-search>
		</view>
		<view class="content" :style="{ 'paddingTop': `calc(110rpx)`}">
			<view class="item1" v-for="(item, index) in bankList" :key="item.id" @click="handleClick(item)">
				<view class="phone">
					<view class="text">
						{{item.bank_name}}
					</view>
				</view>
			</view>
			<bc-loadmore :status="loadStatus" bgColor="#f6f7f9"></bc-loadmore>
		</view>
	</view>
</template>

<script setup>
	import {
		allinPayBankCodeList
	} from "@/api/pay.js"
	
	const params = reactive({
		keyword: '',
		desc: "",
		order_by: "",
		page: 1,
		size: 20,
		status: 1
	})
	const bankList = ref([])
	const loadStatus = ref('loading')
	const statusBarHeight = ref(0)
	const Index = ref(0)
	const timer = ref(null)
	
	onLoad((option) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		getBankList()
	})
	
	onReachBottom(() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getBankList()
		}, 100);
	})
	
	const handleClick = ((item) =>{
		uni.navigateBack({
			delta:1,
			success: () => {
				uni.$emit('sendBankBranch', item)
			}
		})
	})
	
	const handleChange = ((e) =>{
		clearTimeout(timer.value ) 
		timer.value = setTimeout(() =>{
			handleSearch()
		},300)
	})
	
	const handleSearch = (() =>{
		params.page = 1
		bankList.value = []
		getBankList()
	})
	
	const getBankList = ((item) =>{
		loadStatus.value = 'loading'
		allinPayBankCodeList(params).then(res => {
			if (params.page == 1) {
				bankList.value = res.list
			} else {
				bankList.value = [...bankList.value, ...res.list]
			}
			if (bankList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === bankList.value.length) {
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
	page {
		background-color: #f6f7f9;
	}
</style>
<style lang="scss" scoped>
	.box {
		width: 100%;
		.select {
			padding: 0rpx 20rpx;
			box-sizing: border-box;
			display: flex;
			align-items: center;
			justify-content: center;
			position: fixed;
			left: 0;
			top: 0;
			width: 100%;
			height: 90rpx;
			box-sizing: border-box;
			background-color: #fff;
			z-index: 99;
		}

		.content {
			padding: 20rpx;

			.item1 {
				margin-bottom: 20rpx;
				width: 100%;

				.name {
					padding: 10rpx 20rpx;
					background-color: rgba(0, 160, 172, .5);
					font-size: 26rpx;
					color: #fff;
					border-radius: 5rpx 5rpx 0rpx 0rpx;
				}

				.phone {
					padding: 20rpx 0rpx 20rpx 20rpx;
					display: flex;
					background-color: #fff;
					border-radius: 0rpx 0rpx 10rpx 10rpx;
					font-size: 24rpx;

					.text {
						flex: 1;
						font-size: 26rpx;
					}

					.btn {
						display: flex;

						view {
							padding: 0rpx 20rpx 0rpx 0rpx;
						}
						.check{
							image{
								width: 40rpx;
								height: 40rpx;
							}
						}
					}
				}
			}
		}
	    
		.btns {
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			height: 120rpx;
			background-color: #fff;
			border-top: 1rpx solid #f8f8f8;
		
			view {
				margin: 0 auto;
				margin-top: 20rpx;
				width: 90%;
				height: 80rpx;
				line-height: 80rpx;
				text-align: center;
				background-color: #00a0ac;
				color: #fff;
				font-size: 26rpx;
			}
		}
	}
</style>