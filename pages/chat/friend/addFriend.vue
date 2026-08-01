<template>
    <view class='box'>
        <bc-title title="添加好友" :border="false" bgColor="#f3f4f6"></bc-title>
		<view class="content">
			<view class="info">
				<view class="phone">
					我的手机号：{{userData.mobile}}
				</view>
				<view class="qr_code" @click="showPop = true">
					<image src="/static/icon/chat/ewm.png" mode=""></image>
				</view>
			</view>
			<view class="list">
				<view class="item" v-for="item in list" :key="item.id" @click="handleClick(item.id)">
					<view class="img">
						<image :src="item.url" mode=""></image>
					</view>
					<view class="item_info">
						<view class="left">
							<view class="title">
								{{item.title}}
							</view>
							<view class="note">
								{{item.note}}
							</view>
						</view>
						<view class="right">
							<up-icon name="arrow-right" color="#b0b0b0" size="30rpx"></up-icon>
						</view>
					</view>
				</view>
			</view>
			<up-popup :show="showPop" mode="center" @close="showPop = false" @open="handleOpen">
			    <view class="pop">
			    	<view class="top">
			    		<view class="img">
			    			<image src="/static/logo.png" mode=""></image>
			    		</view>
						<view class="top_info">
							<view class="name">
								{{userData.mobile}}
							</view>
						</view>
			    	</view>
					<view class="center">
						<uqrcode ref="uqrcodes" canvas-id="qrcode" :value="qrUrl" :options="{ margin: 10 }"></uqrcode>
					</view>
					<view class="tip">
						扫一扫上面的二维码图案，加我为朋友。
					</view>
					<view class="btn">
						<view class="btn_item" @click="handleShare">
							<up-icon name="weixin-fill" color="#3ebb07" size="35rpx"></up-icon>
							<text>分享至微信</text>
						</view>
						<view class="btn_item" @click="handleSave">
							<up-icon name="download" color="#343537" size="35rpx"></up-icon>
							<text>保存到手机</text>
						</view>
					</view>
			    </view>
			</up-popup>
		</view>
		<bc-permission-tip :show="showTip" title="存储读取权限申请说明" content="我们将获取系统存储读取功能，用于保存图片到相册"></bc-permission-tip>
    </view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import { myProfile, userSearch } from '@/api/chat.js'
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const userData = ref(null)
	const list = ref([
		// {id: 1, url: '/static/icon/chat/sys.png', title: '扫一扫', note: '扫描二维码名片'},
		{id: 2, url: '/static/icon/chat/wx.png', title: '微信邀请', note: '点击分享给微信好友'},
		// {id: 3, url: '/static/icon/chat/dx.png', title: '短信邀请', note: '通过短信邀请好友'}
	])
	const showPop = ref(false)
	const uqrcodes = ref()
	const qrUrl = ref('')
	const showTip = ref(false)
	
	onLoad(() =>{
		userData.value = loginInfo.userInfo
		qrUrl.value = `https://erp.tevv.com.cn/invent/?phone=${userData.value.mobile}&employeeId=${userData.value.user_id}&companyId=${userData.value.user_company_id}&companyName=${userData.value.user_company_name}`
	})
	
	// 显示弹窗是生成二维码
	const handleOpen = (()=>{
		uqrcodes.value.make({
		    success: () => {
		        console.log('生成成功');
		    },
		    fail: err => {
		        console.log(err)
		    }
		})
	})
	
	// 点击
	const handleClick = ((id) =>{
		if(id === 1){ // 扫一扫
			scanCode()
		}else if(id === 2){ // 微信
			handleShare()
		}else if(id === 3){ // 短信
			
		}
	})
	
	const scanCode = (() =>{
		uni.scanCode({
			onlyFromCamera: true,
			success: (res) => {
				if(!res.result){
					uni.$u.toast("扫码失败，请重试");
					return
				}
				userSearch({
		            desc: "yes",
		            order_by: "id",
		            page: 1,
		            size: 20,
		            keyword: res.result
		        }).then((res) => {
					if(res.list <= 0){
						uni.$u.toast('暂无用户数据');
						return
					}
					if(res.list[0].is_friend){
						let obj = res.list[0]
						uni.navigateTo({
							url:'/pages/chat/friend/friendInfo',//跳转的页面
							success: (res) => {
							    res.eventChannel.emit('friendInfo', {
									data: obj
								})
							}
						})
					}else{
						let obj1 = {
 							nick_name: res.list[0].nick_name,
 							phone: res.list[0].phone,
 							image: res.list[0].company.image,
 							user_id: res.list[0].user
 						}
						uni.navigateTo({
							url: "/pages/chat/friend/newFriendInfo?info=" + encodeURIComponent(JSON.stringify(obj1))
						})
					}
		        }).catch(err =>{
		        	uni.$u.toast(err.msg);
		        })
			}
		});
	})
	
	const handleShare = (() =>{
		const link = `https://erp.tevv.com.cn/invent/?phone=${userData.value.mobile}&employeeId=${userData.value.user_id}&companyId=${userData.value.user_company_id}&companyName=${userData.value.user_company_name}`
		// #ifdef APP-PLUS
		uni.share({
			provider: "weixin",
			title: '邀请客户',
			scene: "WXSceneSession",
			type: 0,
			summary: userData.value.user_company_name + '邀请您为客户',
			href: link,
			imageUrl: '/static/logo.png',
			success: (res) => {
				console.log("success:" + JSON.stringify(res));
			},
			fail: (err) => {
				console.log("fail:" + JSON.stringify(err));
			}
		});
		// #endif
		
		// #ifdef H5
		uni.$u.toast('请在APP上操作')
		// #endif
	})
	
	// 保存二维码
	const handleSave = (() =>{
		//#ifdef APP-PLUS
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('storage').then(res =>{
				if(res.data === 1){ //已有权限
					saveQrImg()
				}
			}).catch(err =>{
				uni.$u.toast(err.data);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			saveQrImg()
		}
		//#endif
		
		//#ifdef H5
		saveQrImg()
		//#endif
	})
	
	const saveQrImg = (() =>{
		uqrcodes.value.save({
			success: () => {
				uni.showToast({
					icon: 'success',
					title: '保存成功'
				});
			}
		});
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
			.search{
				margin: 20rpx auto;
				padding: 10rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				width: 90%;
				color: #b0b0b0;
				background-color: #fff;
				border-radius: 10rpx;
				font-size: 32rpx;
			}
			.info{
				margin: 20rpx auto 40rpx;
				padding: 10rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				color: #6e6e6e;
				.qr_code{
					margin-left: 10rpx;
					image{
						width: 40rpx;
						height: 40rpx;
						vertical-align: bottom;
					}
				}
			}
			.list{
				width: 100%;
				.item{
					padding: 30rpx 20rpx 30rpx 30rpx;
					display: flex;
					align-items: center;
					background-color: #fff;
					.img{
						margin-right: 20rpx;
						image{
							width: 80rpx;
							height: 80rpx;
							vertical-align: bottom;
							border-radius: 10rpx;
						}
					}
					.item_info{
						display: flex;
						align-items: center;
						justify-content: space-between;
						flex: 1;
						.left{
							.title{
								font-size: 32rpx;
								color: #161616;
							}
							.note{
								font-size: 24rpx;
								color: #b6b6b6;
							}
						}
						.right{
							height: 100%;
						}
					}
				}
			}
			.pop{
				padding: 60rpx 60rpx 20rpx;
				width: 80vw;
				background-color: #fff;
				.top{
					display: flex;
				    align-items: center;
					.img{
						margin-right: 20rpx;
						image{
							width: 80rpx;
							height: 80rpx;
							vertical-align: bottom;
						}
					}
					.top_info{
						flex: 1;
					}
				}
				.center{
					margin: 60rpx auto 10rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					width: 50vw;
					height: 50vw;
				}
				.tip{
					margin-top: 30rpx;
					font-size: 26rpx;
					color: #b8b8b8;
					text-align: center;
				}
				.btn{
					margin: 70rpx 0rpx 20rpx;
					width: 100%;
					display: flex;
					align-items: center;
					.btn_item{
						padding: 10rpx 20rpx;
						display: flex;
						align-items: center;
						justify-content: center;
						width: 50%;
						text-align: center;
						text{
							flex: 1;
							font-size: 28rpx;
						}
					}
				}
			}
		}
	}
</style>