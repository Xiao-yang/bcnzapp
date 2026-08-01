<template>
	<view class='box'>
		<up-popup :show="show" mode="center" :round="10">
			<view class="pop">
				<view class="close" v-if="cancleBtn" @click="cancel">
					<up-icon name="close" color="#dedede" size="40rpx"></up-icon>
				</view>
				<view class="image">
					<image src="/static/icon/update-modal.png" mode=""></image>
				</view>
				<view class="info">
					<view class="title">
						{{updateData.last_version_str}}版本 更新内容
					</view>
					<view class="text">
						{{updateData.update_content}}
					</view>
				</view>
				<view class="btn" v-if="updateBtn">
					<view class="update" @click="confirm">
						立即更新
					</view>
					<view class="no_update" v-if="cancleBtn" @click="cancel">
						暂不更新
					</view>
				</view>
				<view class="progress" v-else>
					<progress class="progress" :border-radius="35" :percent="percent" activeColor="#00A0AC"
						stroke-width="8" />
					<view style="font-size: 24rpx;margin-top: 10rpx;">
						<text>正在下载，请稍后 ({{downloadedSize}}/{{packageFileSize}}M)</text>
					</view>
				</view>
			</view>
		</up-popup>
	</view>
</template>

<script setup>
	import { onMounted } from 'vue';
import { userStore } from '@/store/user.js'
	const userInfo = userStore()
	const { isUpdateApp, updateAppData } = storeToRefs(userInfo)
	
	const updateData = ref(updateAppData)
	const show = ref(isUpdateApp) // 控制显示隐藏
	const percent = ref(0) // 进度
	const updateBtn = ref(true) // 是否显示更新按钮
	const cancleBtn = ref(false) // 是否非强制更新
	const downloadedSize = ref(0)
	const packageFileSize = ref(0)
	
	// 监听弹窗显示隐藏来控制底部tabbar显示隐藏
	watch(show, (newVal, oldVal) => {
		if(newVal){
			uni.hideTabBar()
			if (updateData.value.version_type === 1 || updateData.value.version_type === 4) {
				cancleBtn.value = true;
			}
		}else{
			uni.showTabBar()
		}
	},{
		immediate: true
	});
	
	const cancel = (() => {
		// 关闭更新弹窗
		userInfo.closeUpdateApp()
	})
	
	const confirm = (() => {
		if (updateData.value.full_download_url.includes('.apk')) {
			updateBtn.value = false;
			cancleBtn.value = false;
			download();
		}
	})
	
	const download = (() => {
		let platforms = uni.getSystemInfoSync().platform
		if(platforms === 'ios'){ // 判断是否为ios， ios跳转苹果商城下载更新
		    plus.runtime.launchApplication({
		    	action: "itms-apps://itunes.apple.com/cn/app/id1621000959"
		    });
		}else{
			let that = this;
			const downloadTask = uni.downloadFile({
				url: updateData.value.full_download_url,
				success: res => {
					if (res.statusCode === 200) {
						plus.runtime.install(
							res.tempFilePath, {
								force: true //true表示强制安装，不进行版本号的校验；false则需要版本号校验，
							},(e) =>{
								// 非强制更新在下载完后关闭更新弹窗
								if (updateData.value.version_type === 1 || updateData.value.version_type === 4) {
									userInfo.closeUpdateApp()
								}else{
									updateBtn.value = true;
								}
							}
						);
					}
				}
			});
			// 进度条
			downloadTask.onProgressUpdate(res => {
				percent.value = res.progress;
				downloadedSize.value = (res.totalBytesWritten / Math.pow(1024, 2)).toFixed(2);
				packageFileSize.value = (res.totalBytesExpectedToWrite / Math.pow(1024, 2)).toFixed(2);
			});
		}
	})
</script>

<style lang='scss' scoped>
	.box {
		.pop{
			position: relative;
			padding: 0rpx 40rpx 40rpx 40rpx;
			display: flex;
			align-items: center;
			flex-direction: column;
			text-align: center;
			width: 70vw;
			
			.close{
				position: absolute;
				right: 15rpx;
				top: 15rpx;
			}
			.image{
				display: flex;
				align-items: center;
				justify-content: center;
				width: 100%;
				height: 300rpx;
		        image{
					width: 200rpx;
					height: 200rpx;
				}
			}
			.info{
				.title{
					margin-bottom: 20rpx;
					color: $theme-color;
					font-weight: bold;
					font-size: 30rpx;
				}
				.text{
					margin-bottom: 10rpx;
					font-size: 26rpx;
				}
			}
			.btn{
				margin-top: 20rpx;
				width: 100%;
				.update{
					width: 100%;
					height: 76rpx;
					line-height: 76rpx;
					font-size: 28rpx;
					background-color: $theme-color;
					color: #fff;
					border-radius: 5rpx;
				}
				.no_update{
					margin-top: 20rpx;
					width: 100%;
					height: 76rpx;
					line-height: 76rpx;
					font-size: 28rpx;
					background-color: #fff;
					color: $theme-color;
					border: 1rpx solid $theme-color;
					border-radius: 5rpx;
				}
			}
			.progress{
				width: 100%;
				font-size: 26rpx;
			}
		}
	}
</style>