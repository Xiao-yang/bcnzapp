<template>
    <view class='box'>
        <bc-title title="" :border="false" bgColor="#fff"></bc-title>
		<view class="content">
			<view class="info">
				<view class="name">
					{{userData.user_nickname}}
				</view>
			<view class="phone">
				{{userData.user_mobile}}
			</view>
			</view>
		<view class="img">
			<bc-image :src="userData.user_image" width="120" height="120" radius="10" errorImage="/static/status/np-friend.png"></bc-image>
		</view>
		</view>
		<view class="btn" @click="handleClick">
			添加为好友
		</view>
    </view>
</template>

<script setup>
	import { requestFriendShip } from '@/api/chat.js'
	const userData = ref({})
	
	onLoad((options) =>{
		userData.value = JSON.parse(decodeURIComponent(options.info))
	})
	
	const handleClick = (() =>{
		console.log(userData.value.user_id);
		requestFriendShip({user_id: userData.value.user_id}).then((res) => {
			console.log(res);
			uni.$u.toast('已发送好友申请');
			setTimeout(() =>{
				uni.navigateBack()
			},500)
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
<style lang='scss' scoped>
    .box{
		width: 100%;
		.content{
			padding: 50rpx 30rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;
			width: 100%;
			background-color: #fff;
			.info{
				margin-right: 30rpx;
				height: 120rpx;
				flex: 1;
				.name{
					margin-bottom: 10rpx;
					font-size: 34rpx;
					font-weight: 500;
					color: #333;
				}
				.phone{
					color: #666;
				}
			}
			.img{
				image{
					width: 120rpx;
					height: 120rpx;
					border-radius: 10rpx;
				}
			}
		}
		.btn{
			display: flex;
			align-items: center;
			justify-content: center;
			margin-top: 20rpx;
			height: 90rpx;
			background-color: #fff;
			color: #63cc42;
			font-size: 28rpx;
		}
	}
</style>