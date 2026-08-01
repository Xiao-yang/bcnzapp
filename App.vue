<script setup>
	import { mqttConnect } from '@/utils/mqtt.js'
	// import * as Sentry from 'sentry-uniapp'
	import { appUpdate } from "@/api/utils.js"
	import { userStore } from '@/store/user.js'
	import { loginStore } from '@/store/login.js'
	const userInfo = userStore()
	const loginInfo = loginStore()
	import { chatStore } from '@/store/chat.js'
	const chatInfo = chatStore()
	
	onShow(() =>{
		// 判断是否已登录，每进入app都重新调用权限列表，更新用户权限
		if(loginInfo.token){
			loginInfo.getUserPermission()
		}
	})
	onLaunch(() =>{
		// 点击消息通知
		//#ifdef APP-PLUS
		plus.push.addEventListener("click",(res)=>{
			if(res.payload.type === 'notify'){
				uni.navigateTo({
					url: "/pages/chat/companyNotice"
				})
			}
		})
		// 当已登录时，连接mqtt
		if(loginInfo.token){
			mqttConnect(loginInfo.token, loginInfo.userInfo)
		}
		//#endif
		
		let platforms = uni.getSystemInfoSync().platform
		//#ifdef APP-PLUS
		const updated = uni.getStorageSync('updated'); // 尝试读取storage
		if (updated.completed === true) {
			// 如果上次刚更新过 删除安装包及安装记录
			uni.removeSavedFile({
				filePath: updated.packgePath,
				success: res => {
					uni.removeStorageSync('updated');
				}
			});
		} else if (updated.completed === false) {
			uni.removeStorageSync('updated');
			plus.runtime.install(updated.packgePath, {
				force: true
			});
			uni.setStorage({
				key: 'updated',
				data: {
					completed: true,
					packgePath: updated.packgePath
				},
				success: res => {
					console.log('成功安装上次的更新，应用需要重启才能继续完成');
				}
			});
			uni.showModal({
				title: '提示',
				content: '应用将重启以完成更新',
				showCancel: false,
				complete: () => {
					plus.runtime.restart();
				}
			});
		} else {
			console.log(1111);
			//获取当前系统版本信息
			plus.runtime.getProperty(plus.runtime.appid, widgetInfo => {
				//请求后台接口 解析数据 对比版本
				appUpdate({
					platform: platforms === 'android' ? 1 : 2,
					version: widgetInfo.version,
					version_code: Number(widgetInfo.versionCode)
				}).then(res => {
					console.log(res);
					let isURL
					if(res.full_download_url || res.incremental_download_url){
						isURL = true
					}else{
						isURL = false
					}
					// 判断是否需要更新并且存在更新地址
					if (Number(widgetInfo.versionCode) < res.last_version_code && isURL) {
						let hotLink = res.incremental_download_url // 热更新地址
						let fullLink = res.full_download_url // 整包更新地址
						
						if (res.incremental_download_url) { // 热更新
							// 判断系统类型
							if (platforms === 'android' && hotLink.match(RegExp(/.wgt/))) {
								let downloadTask = uni.downloadFile({
									url: hotLink,
									success: res => {
										if (res.statusCode === 200) {
											// 保存下载的安装包
											uni.saveFile({
												tempFilePath: res.tempFilePath,
												success: res => {
													const packgePath = res.savedFilePath;
													// 保存更新记录到stroage，下次启动app时安装更新
													uni.setStorage({
														key: 'updated',
														data: {
															completed: false,
															packgePath: packgePath
														},
														success: () => {
															console.log('成功保存记录');
														}
													});
													// 任务完成，关闭下载任务，下一次启动应用时将安装更新
													downloadTask.abort();
													downloadTask = null;
												}
											});
										}
									}
								});
							} else { // ios热更
								console.log('ios不做热更');
							}
						} else { // 整包更新
							userInfo.setUpdateAppData(res)
						}
					}
				}).catch(err =>{
					console.log(err,'错误了');
				})
			});
		}
	    //#endif
	})
	onError((err) =>{
		// Sentry.captureException(err);
	})
	
	// 监听新消息角标变化，设置消息角标
	watch(() => chatInfo.totalCount, (nVal, oVal) => {
		if(isCurrentPageTabBar()){
			chatInfo.setTabBadges()
		}
	});
	
	// 判断当前是否为tabbar页面
	function isCurrentPageTabBar() {
	    const pages = getCurrentPages();
	    if (pages.length === 0) {
	        return false;
	    }
	    const currentPage = pages[pages.length - 1].route; // 获取当前页面路径
	    const tabBarPages = [
			'pages/home/index',
			'pages/chat/index',
			'pages/my/index',
			'pages/mall/index',
	    ];
	    return tabBarPages.includes(currentPage);
	}
</script>

<style lang="scss">
	/*每个页面公共css */
    @import "@/uni_modules/uview-plus/index.scss";
	@import "@/assets/style/comm.scss";
	@import url('@/assets/iconfont/iconfont.css');
	@import url('@/assets/iconfont/iconfont-weapp/iconfont-weapp-icon.css');
	
	view {
		box-sizing: border-box
	}
	::-webkit-scrollbar {
		display: none;
		width: 0 !important;
		height: 0 !important;
		-webkit-appearance: none;
		background: transparent;
	}
	
	// 设置uview组件下拉菜单item字体大小与padding
	::v-deep .u-dropdown-item__options{
		.u-cell__body{
			padding: 20rpx !important;
			.u-cell__title-text{
				font-size: 26rpx !important;
			}
		}
	}
</style>
