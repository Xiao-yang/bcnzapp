<template>
	<view class='box'>
		<bc-title title="修改资料"></bc-title>
		<view class="content">
			<view class="" v-if="loginInfo.identity === 2">
				<view class="cell_title">
					公司信息：
				</view>
				<view class="cell">
					<view class="title">
						公司头像
					</view>
					<view class="img" @click="handleUpdateImg(1)">
						<bc-image :src="userData.company_image" width="100" height="100" radius="50%"
							errorImage="/static/status/np-friend.png"></bc-image>
					</view>
				</view>
				<view class="cell">
					<view class="title">
						公司名称
					</view>
					<view class="text" @click="showPop1 = 1">
						<text>{{userData.user_company_name}}</text>
						<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
					</view>
				</view>
				<view class="cell">
					<view class="title">
						公司电话
					</view>
					<view class="text" @click="showPop2 = 1">
						<text>{{userData.user_company_phone}}</text>
						<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
					</view>
				</view>
				<view class="cell">
					<view class="title">
						设置登录密码
					</view>
					<view class="text" @click="showPop3 = 1">
						<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
					</view>
				</view>
			</view>
			<view class="cell_title">
				个人信息：
			</view>
			<view class="cell">
				<view class="title">
					个人头像
				</view>
				<view class="img" @click="handleUpdateImg(2)">
					<bc-image :src="userData.user_image" width="100" height="100" radius="50%"
						errorImage="/static/status/np-friend.png"></bc-image>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					绑定手机号
				</view>
				<view class="text">
					<text>{{userData.mobile}}</text>
				</view>
			</view>
			<view class="cell">
				<view class="title">
					个人昵称
				</view>
				<view class="text" @click="showPop1 = 2">
					<text>{{userData.user_nickname}}</text>
					<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
				</view>
			</view>
			<view class="cell" v-if="loginInfo.identity === 0">
				<view class="title">
					我的二维码
				</view>
				<view class="text" @click="showPop = true">
					<image src="/static/icon/chat/ewm.png" mode=""></image>
					<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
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
	    <up-popup :show="showPop1 !== 0" mode="center" @close="showPop1 = 0">
	    	<view class="pop">
	    		<view class="nick_name">
	    			<view class="input">
	    				<input maxlength="20" type="text" :placeholder="showPop1 === 1 ? '请输入公司名称' : '请输入新昵称'" v-model="nickName" />
	    			</view>
					<view class="btn" @click="handleUpdateNickName">
						修改
					</view>
	    		</view>
	    	</view>
	    </up-popup>
		<up-popup :show="showPop2 !== 0" mode="center" @close="showPop2 = 0">
			<view class="pop">
				<view class="nick_name">
					<view class="input">
						<input maxlength="11" type="number" placeholder="请输入公司电话" v-model="companyPhone" />
					</view>
					<view class="btn" @click="handleUpdateCompanyPhone">
						修改
					</view>
				</view>
			</view>
		</up-popup>
		<up-popup :show="showPop3 !== 0" mode="center" @close="showPop3 = 0">
			<view class="pop" style="padding: 60rpx 20rpx 20rpx;">
				<view class="nick_name">
					<view class="input" style="display: flex;align-items: center;">
						<text class="bc-musts">手机号：</text>
						<up-input border="bottom" disabled style="flex: 1;" maxlength="11" type="number" placeholder="请填写" v-model="passwordParams.phone" />
					</view>
					<view class="input" style="display: flex;align-items: center;">
						<text class="bc-musts">密&emsp;码：</text>
						<up-input border="bottom" style="flex: 1;" type="text" placeholder="请填写" v-model="passwordParams.password" />
					</view>
					<view class="input" style="display: flex;align-items: center;">
						<text class="bc-musts">验证码：</text>
						<up-input v-model="passwordParams.code" type="number" placeholder="请填写" border="bottom" clearable>
							<template #suffix>
								<up-code ref="uCodeRef" @change="handleCodeChange" :seconds="60"></up-code>
								<view class="input_item_code" @click="handleGetCode">{{tips}}</view>
							</template>
						</up-input>
					</view>
					<view class="btn" @click="handleUpdatePassword">
						确认
					</view>
				</view>
			</view>
		</up-popup>
		<bc-permission-tip :show="showTip" :title="titleTip" :content="contentTip"></bc-permission-tip>
		<bc-selectfile-type :show="showSelectFile" @close="showSelectFile = false" @camera="handleCamera" @album="handleAlbum"></bc-selectfile-type>
	</view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import config from "@/config/config.js"
	import { aliVerify } from '@/api/utils.js'
	import {
		apiUserInfo,
		userinfoUpdate,
		sendResetCode,
		setPassword
	} from "@/api/user.js"

	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const userData = ref(null)
	const showPop = ref(false)
	const showPop1 = ref(0)
	const uqrcodes = ref()
	const qrUrl = ref('')
	const nickName = ref('')
	const titleTip = ref('')
	const contentTip = ref('')
	const showTip = ref(false)
	const showSelectFile = ref(0)
	const uploadImageType = ref(1)
	const showPop2 = ref(0)
	const companyPhone = ref('')
	const passwordParams = reactive({
	    phone: "",
	    code: "",
	    reset_type: "1",
	    password: ""
	})
	const tips = ref('获取验证码')
	const showPop3 = ref(0)
	const uCodeRef = ref(null);
	
	onLoad(() => {
		userData.value = loginInfo.userInfo
		passwordParams.phone = userData.value.user_mobile
		qrUrl.value = `https://erp.tevv.com.cn/invent/?phone=${userData.value.mobile}&employeeId=${userData.value.user_id}&companyId=${userData.value.user_company_id}&companyName=${userData.value.user_company_name}`
	})
	
	const handleCodeChange = ((text) => {
		tips.value = text;
	})
	
	const handleGetCode = (() => {
		if (uCodeRef._value.canGetCode) {
			if(!passwordParams.phone){
				uni.$u.toast('请输入手机号');
				return
			}
			if(!/^(?:(?:\+|00)86)?1[3-9]\d{9}$/.test(passwordParams.phone)){
				uni.$u.toast('请输入正确的手机号');
				return
			}
			uni.showLoading({
				title: '正在获取验证码',
			});
			sendResetCode({
				phone_num: passwordParams.phone
			}).then(res => {
				uni.hideLoading();
				uni.$u.toast('验证码已发送');
				uCodeRef._value.start();
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		} else {
			uni.$u.toast('倒计时结束后再发送');
		}
	})
	
	const handleUpdatePassword = (() =>{
		if(!passwordParams.password.trim()){
			uni.$u.toast('请输入密码');
			return
		}
		if(passwordParams.password.length < 4){
			uni.$u.toast('请最少输入四位密码');
			return
		}
		if(!passwordParams.code.trim()){
			uni.$u.toast('请输入验证码');
			return
		}
		uni.showLoading({
			title: '保存中'
		});
		setPassword(passwordParams).then(res =>{
			uni.hideLoading();
			showPop3.value = 0
			uni.showToast({
				title: '保存成功',
				icon: 'success',
				duration: 1500
			})
			passwordParams.code = ''
			passwordParams.password = ''
		}).catch(err => {
			uni.hideLoading();
			uni.$u.toast(err.msg);
		})
	})

	// 显示弹窗是生成二维码
	const handleOpen = (() => {
		uqrcodes.value.make({
			success: () => {
				console.log('生成成功');
			},
			fail: err => {
				console.log(err)
			}
		})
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
	const handleSave = (() => {
		//#ifdef APP-PLUS
		titleTip.value = '存储读取权限申请说明'
		contentTip.value = '我们将获取系统存储读取功能，用于保存图片到相册'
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

	const handleUpdateImg = ((index) => {
		uploadImageType.value = index
		showSelectFile.value = true
	})
	
	const handleCamera = (() =>{
		showSelectFile.value = false
		//#ifdef APP-PLUS
		titleTip.value = '摄像头权限申请说明'
		contentTip.value = '我们将获取系统摄像头功能，用于拍摄图片上传修改用户头像'
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('camera').then(res =>{
				if(res.data === 1){ //已有权限
					updateImg('camera')
				}
			}).catch(err =>{
				uni.$u.toast(err.data);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			updateImg('camera')
		}
		//#endif
		
		//#ifdef H5
		updateImg('camera')
		//#endif
	})
	
	const handleAlbum = (() =>{
		showSelectFile.value = false
		//#ifdef APP-PLUS
		titleTip.value = '存储读取权限申请说明'
		contentTip.value = '我们将获取系统存储读取功能，用于选择本地图片上传修改用户头像'
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('storage').then(res =>{
				if(res.data === 1){ //已有权限
					updateImg('album')
				}
			}).catch(err =>{
				uni.$u.toast(err.data);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			updateImg('album')
		}
		//#endif
		
		//#ifdef H5
		updateImg('album')
		//#endif
	})
	
	const updateImg = ((type) =>{
		showSelectFile.value = false
		uni.chooseImage({
			sourceType: [type],
			count: 1,
			sizeType: ['original', 'compressed'],
			success: (res) => {
				// 判断大小
				if (res.tempFiles[0].size > 1024 * 1024 * 10) { // 图片大小需要小于10M
					uni.$u.toast('图片大于10M，请重新选择')
				}
				uni.showLoading({
					title: '上传中'
				});
				uni.uploadFile({
					url: config.appUrl + '/api/upload_file/',
					filePath: res.tempFilePaths[0],
					name: "file",
					header: {
						Token: loginInfo.token
					},
					success: (res) => {
						const data = JSON.parse(res.data);
						aliVerify({
							user_id: 0,
							text: "",
							img_url: data.data.image_url,
							requests_type: 1
						}).then(res =>{
							if(uploadImageType.value === 1){
								userData.value.company_image = data.data.image_url
							}else{
								userData.value.user_image = data.data.image_url
							}
							updateMyProfile('image')
						}).catch(err =>{
							uni.$u.toast(err.msg);
						}).finally(() =>{
				        	uni.hideLoading();
				        })
					},
					fail: (err) => {
						uni.hideLoading();
						uni.$u.toast('图片上传失败，请重新上传')
					}
				});
			},
			fail: (err) => {
				// 选择失败的回调
				console.error(err);
			}
		});
	})
	
	const handleUpdateNickName = (() =>{
		if(nickName.value == '') {
			uni.$u.toast(showPop1.value === 1 ? '请填写公司名称' : '请填写昵称')
			return
		}
		if(nickName.value.length > 20) {
			uni.$u.toast(showPop1.value === 1 ? '公司名称字数不能超过20个' : '昵称字数不能超过20个')
			return
		}
		// if(showPop1.value === 1){
		// 	userData.value.user_company_name = nickName.value
		// }else{
		// 	userData.value.user_nickname = nickName.value
		// }
		// nickName.value = ''
		// showPop1.value = 0
		updateMyProfile()
	})
	
	const handleUpdateCompanyPhone = (() =>{
		if(companyPhone.value.trim() == '') {
			uni.$u.toast('请输入公司电话')
			return
		}
		if (!/^(?:(?:\+|00)86)?1[3-9]\d{9}$/.test(companyPhone.value)) {
			uni.$u.toast('请输入正确的手机号');
			return
		}
		userData.value.user_company_phone = companyPhone.value
		companyPhone.value = ''
		showPop2.value = 0
		updateMyProfile('phone')
	})

	const updateMyProfile = ((type) => {
		uni.showLoading({
			title: '修改中',
			mask: true
		});
		let obj = {
			user_company_id: userData.value.user_company_id,
			user_warehouse_id: userData.value.user_warehouse_id,
			user_nickname: showPop1.value === 2 ? nickName.value : userData.value.user_nickname,
			user_image: userData.value.user_image ? userData.value.user_image : '',
			company_image: userData.value.company_image ? userData.value.company_image : '',
			company_name: showPop1.value === 1 ? nickName.value : userData.value.user_company_name,
			company_phone: userData.value.user_company_phone ? userData.value.user_company_phone : '',
			user_info: "",
			status: 1
		}
		
		if(type){
			userinfoUpdate(obj).then(res => {
				nickName.value = ''
				showPop1.value = 0
				uni.$u.toast('信息修改成功')
				getMyProfile()
			}).catch(err => {
				uni.$u.toast(err.msg);
			}).finally(() =>{
				uni.hideLoading();
			})
		}else{
			aliVerify({
				user_id: 0,
				text: nickName.value,
				img_url: "",
				requests_type: 0
			}).then(res =>{
				userinfoUpdate(obj).then(res => {
					nickName.value = ''
					showPop1.value = 0
					uni.$u.toast('信息修改成功')
					getMyProfile()
				}).catch(err => {
					uni.$u.toast(err.msg);
				}).finally(() =>{
			    	uni.hideLoading();
			    })
			}).catch(err =>{
				uni.hideLoading();
				uni.$u.toast(err.msg);
			})
		}
	})

	const getMyProfile = (() => {
		apiUserInfo().then(res => {
			userData.value = res
			loginInfo.updateUserInfo(res)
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

		.content {
			width: 100%;
			
			.cell_title{
				padding: 20rpx 10rpx;
			}

			.cell {
				padding: 25rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				background-color: #fff;
				border-bottom: 1rpx solid #f3f4f6;

				.title {
					margin-right: 50rpx;
					font-size: 28rpx;
					color: #666;
				}

				.text {
					display: flex;
					align-items: center;
					justify-content: flex-end;
					font-size: 26rpx;
					color: #666;
					flex: 1;

					image {
						width: 50rpx;
						height: 50rpx;
					}
				}
			}
		}

		.pop {
			padding: 60rpx 60rpx 20rpx;
			width: 80vw;
			background-color: #fff;

			.top {
				display: flex;
				align-items: center;

				.img {
					margin-right: 20rpx;

					image {
						width: 80rpx;
						height: 80rpx;
						vertical-align: bottom;
					}
				}

				.top_info {
					flex: 1;
				}
			}

			.center {
				margin: 60rpx auto 10rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				width: 50vw;
				height: 50vw;
			}

			.tip {
				margin-top: 30rpx;
				font-size: 24rpx;
				color: #b8b8b8;
				text-align: center;
			}

			.btn {
				margin: 70rpx 0rpx 20rpx;
				width: 100%;
				display: flex;
				align-items: center;

				.btn_item {
					padding: 10rpx 20rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					width: 50%;
					text-align: center;

					text {
						flex: 1;
						font-size: 28rpx;
					}
				}
			}
			.nick_name{
				.input{
					padding: 0rpx 20rpx;
					text{
						font-size: 28rpx;
					}
					input{
						text-align: center;
						height: 70rpx;
						font-size: 28rpx;
						border-bottom: 1rpx solid #f3f4f6;
					}
					::v-deep .uni-input-input{
						font-size: 28rpx !important;
					}
				}
				.btn{
					display: flex;
					align-items: center;
					justify-content: center;
					width: 100%;
					height: 70rpx;
					font-size: 28rpx;
					color: #fff;
					background-color: $theme-color;
					border-radius: 10rpx;
				}
				.input_item_code{
					font-size: 28rpx;
					color: $theme-color;
				}
			}
		}
	}
</style>