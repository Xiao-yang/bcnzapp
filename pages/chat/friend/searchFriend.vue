<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px', height: `calc(100rpx + ${statusBarHeight+'px'})`}">
			<view class="info">
				<view class="title" @click="goBack">
					<u-icon name="arrow-left" color="#92959b" size="36rpx"></u-icon>
				</view>
				<view class="text">
					<up-search placeholder="手机号" v-model="params.keyword" height="60rpx" shape="square" @custom="handleCustom" @search="handleCustom"></up-search>
				</view>
			</view>
		</view>
		<!-- 占位 -->
		<view :style="{width: '100%',height: `calc(100rpx + ${statusBarHeight+'px'})`}"></view>
		<!-- 内容 -->
		<view class="content">
			<!-- 聊天列表 -->
			<view class="chat">
				<view class="chat_item" v-for="item in userList" :key="item.id" @click="handleAdd(item)">
					<view class="img">
						<bc-image :src="item.user_image" width="85" height="85" radius="10" errorImage="/static/status/np-friend.png"></bc-image>
					</view>
					<view class="info">
						<view class="name">
							<i class="t-icon t-icon-vip-fill" v-if="/vip/i.test(item.level_name)"></i>
							<text>{{item.name}}</text>
						</view>
						<view class="phone">
							{{item.phone}}
						</view>
					</view>
				</view>
				
			</view>
			<bc-loadmore v-if="show" :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
		</view>
	</view>
</template>

<script setup>
    import { merchantMyCustomerList } from '@/api/customer.js'
	
	const statusBarHeight = ref(0)
	const loadStatus = ref('loading')
	const params = reactive({
		desc: "yes",
		order_by: "",
		page: 1,
		size: 20,
		keyword: "",
		role_template : 7
	})
	const userList = ref([])
	const show = ref(false)
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
	})
	
	onReachBottom(() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getUserList()
		}, 100);
	})
	
	const handleAdd = ((item) =>{
		uni.navigateTo({
			url:'/pages/chat/friend/friendInfo',//跳转的页面
			success: (res) => {
			    res.eventChannel.emit('friendInfo', {
					data: item
				})
			}
		})
	})
	
	const goBack = (() =>{
		uni.navigateBack()
	})
	
	const handleCustom = (() =>{
		if(!params.keyword){
			uni.$u.toast('请输入手机号');
			return
		}
		show.value = true
		getUserList()
	})
	
	const getUserList = (() =>{
		loadStatus.value = 'loading'
		merchantMyCustomerList(params).then((res) => {
			if (params.page == 1) {
				userList.value = res.list
			} else {
				userList.value = [...userList.value, ...res.list]
			}
			if (userList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.list.count === userList.value.length) {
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
		background-color: #f3f4f6;
	}
</style>
<style lang='scss' scoped>
	.box {
		width: 100%;

		.header {
			position: fixed;
			left: 0;
			top: 0;
			width: 100%;
			height: 100rpx;
			background-color: #fff;
			z-index: 9;
			border-bottom: 1rpx solid #f0f3f8;

			.info {
				padding: 20rpx 10rpx 20rpx 0rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 100rpx;

				.title {
					padding: 0rpx 10rpx 0rpx 20rpx;
					font-size: 34rpx;
					font-weight: bold;
				}

				.text {
					margin: 0rpx 10rpx;
					height: 60rpx;
					flex: 1;
				}
			}
		}
		.content{
			.chat{
				padding: 0rpx 35rpx;
				background-color: #fff;
				.chat_item{
					padding: 20rpx 0rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					border-bottom: 1rpx solid #f0f3f8;
					.img{
						image{
							width: 85rpx;
							height: 85rpx;
							background-color: #777;
							border-radius: 10rpx;
							vertical-align: bottom;
						}
					}
					.info{
					    margin: 0rpx 20rpx;
						flex: 1;
						.name{
							margin-bottom: 5rpx;
							font-size: 32rpx;
							color: #151515;
						}
						.phone{
							font-size: 25rpx;
							color: #666;
						}
					}
				}
			}
		}
	}
</style>