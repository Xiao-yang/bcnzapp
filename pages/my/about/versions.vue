<template>
	<view class='box'>
		<bc-title title="版本介绍"></bc-title>
		<view class="content">
			<view class="">
				{{userData.appName}}
			</view>
			<view class="">
				当前环境：{{url}}
			</view>
			<view class="">
				当前版本：{{userData.appVersion}} - {{userData.appVersionCode}}
			</view>
		</view>
	</view>
</template>

<script setup>
	import config from "@/config/config.js"
	const userData = ref(null)
	const url = ref('')

	onLoad(() => {
		uni.getSystemInfo({
		    success: (res) =>{
				userData.value = res
		    }
		});
		
		let isTest = config.appUrl.includes("test") ? '测试' : '正式'
		url.value = isTest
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
		.content{
			margin-top: 20rpx;
			padding: 20rpx 30rpx;
			font-size: 30rpx;
			background-color: #fff;
			view{
				padding: 20rpx 0rpx;
			}
		}
	}
</style>