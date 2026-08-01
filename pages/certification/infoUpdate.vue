<template>
	<view class="box" @click="isShow = false">
		<bc-title :title="isEdit? '修改认证' : '厂商认证'"></bc-title>
		<view class="content">
			<view class="title bc-musts">
				厂商类型
			</view>
			<view class="input">
				<up-radio-group
				    v-model="params.sale_type">
					<up-radio style="margin-right: 40rpx;" activeColor="#00a0ac" :name="1" label="经销商"></up-radio>
					<up-radio activeColor="#00a0ac" :name="2" label="厂家 "></up-radio>
				</up-radio-group>
			</view>
			<view class="title bc-musts">
				合作类型
			</view>
			<view class="input">
				<up-radio-group
				    v-model="params.operating_type"
					placement="column">
					<up-radio activeColor="#00a0ac" :name="3" label="产品代理"></up-radio>
					<up-radio activeColor="#00a0ac" :name="1" label="厂商自运营"></up-radio>
					<up-radio activeColor="#00a0ac" :name="2" label="宝乡通代运营 "></up-radio>
				</up-radio-group>
			</view>
			<view class="title bc-musts">
				营业执照照片
			</view>
			<view class="input">
				<view class="img" @click="handlePhoto(1)">
					<bc-image :src="params.license_image" width="260" height="160"
					    errorImage="/static/upload.png"></bc-image>
				</view>
				<view v-if="params.license_image" style="margin-left: 10rpx;" @click="handleView(params.license_image)">
					<up-icon name="eye" size="50rpx"></up-icon>
				</view>
			</view>
			<view class="title">
				许可证照片
			</view>
			<view class="input">
				<view class="img" @click="handlePhoto(2)">
					<bc-image :src="params.pesticide_registration_certificate_image" width="260" height="160"
					    errorImage="/static/upload.png"></bc-image>
				</view>
				<view v-if="params.pesticide_registration_certificate_image" style="margin-left: 10rpx;" @click="handleView(params.pesticide_registration_certificate_image)">
					<up-icon name="eye" size="50rpx"></up-icon>
				</view>
			</view>
			<view class="title bc-musts">
				公司名称
			</view>
			<view class="input" style="position: relative;">
				<input @input="handleInput" placeholder="请输入公司名称" border="bottom" v-model="params.company_name" style="background-color: #fff;" />
				<view class="pop" v-show="isShow">
					<view class="pop_item" v-for="(item, index) in companyList" :key="index" @click.stop="handleClick(item)">
						<view class="pop_item_name">
							{{item.company_name}}
						</view>
						<view class="pop_item_name">
							{{item.company_code}}
						</view>
					</view>
				</view>
			</view>
			<view class="title bc-musts">
				公司统一代码
			</view>
			<view class="input">
				<input placeholder="请输入公司统一代码" border="bottom" v-model="params.company_code" style="background-color: #fff;" />
				<view class="location" @click.stop="handlePhoto(3)">
					拍照识别
				</view>
			</view>
			<!-- <view class="title bc-musts">
				农药许可证编号
			</view>
			<view class="input">
				<input placeholder="请输入农药许可证编号" border="bottom" v-model="params.license_code" style="background-color: #fff;" />
			</view>
			<view class="title bc-musts">
				农药许可证到期时间 
			</view>
			<view class="input" @click="timeShow = true">
				<input disabled placeholder="请选择农药许可证到期时间" border="bottom" v-model="params.license_expired_date" 
				    style="background-color: #fff; pointer-events: none;" />
			</view> -->
			<view class="title">
				账户名
			</view>
			<view class="input">
				<input placeholder="请输入账户名" border="bottom" v-model="params.bank_account" style="background-color: #fff;" />
			</view>
			<view class="title">
				银行账号
			</view>
			<view class="input">
				<input type="number" placeholder="请输入银行账号" border="bottom" v-model="params.bank_no" style="background-color: #fff;" />
			</view>
			<view class="title">
				开户行名称
			</view>
			<view class="input">
				<input placeholder="请输入开户行名称" border="bottom" v-model="params.bank" style="background-color: #fff;" />
			</view>
			<view class="title">
				联系人姓名
			</view>
			<view class="input">
				<input placeholder="请输入联系人姓名" border="bottom" v-model="params.contact_person_name" style="background-color: #fff;" />
			</view>
			<view class="title">
				联系人手机号
			</view>
			<view class="input">
				<input placeholder="请输入联系人手机号" border="bottom" v-model="params.contact_person_phone" style="background-color: #fff;" />
			</view>
			<view class="title">
				合同图片
			</view>
			<view class="input">
				<bc-upload-image :multiple="true" :maxCount="9" :imgList="fileList3" @success="uploadSuccess" @delete="uploadDelete"></bc-upload-image>
			</view>
		</view>
		<view class="btn">
			<view class="">
				<u-checkbox-group v-model="checkboxValue" placement="column">
					<u-checkbox size='16' labelSize='14' activeColor='#00A0AC' shape="circle" label="我已阅读并同意"
						name="check">
					</u-checkbox>
				</u-checkbox-group>
				<text class="tip_item" @click="toAgreement(7)">《采购合同电子版》</text>
			</view>
			<view :style="{backgroundColor: checkboxValue.length > 0 ? '#00a0ac' : '#ccc'}" @click="handleCommit">
				确认
			</view>
		</view>
		<up-datetime-picker
		    hasInput
		    :show="timeShow"
		    v-model="timeValue"
		    mode="date"
			@cancel="timeShow = false"
			@confirm="handleTime"
		></up-datetime-picker>
		<bc-permission-tip :show="showTip" :title="titleTip" :content="contentTip"></bc-permission-tip>
		<bc-selectfile-type :show="showSelectFile" @close="showSelectFile = false" @camera="handleCamera" @album="handleAlbum"></bc-selectfile-type>
	</view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import { getTime } from "@/utils/tools.js"
	import config from "@/config/config.js"
	import {
		factoryEntryAdd,
		factoryEntryUpdate,
		baiduCertOcr,
		suggestPesticideCompanyList
	} from '@/api/user.js'
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		token,
		userInfo
	} = storeToRefs(loginInfo)
	

	const params = reactive({
		company_id: "",
		company_name: "",
		sale_type: 1, //  1厂家 2经销商
		operating_type: 1,
		company_code: "",
		license_code: "",
		license_expired_date: "",
		contact_person_name: "",
		contact_person_phone: "",
		license_image: "",
		pesticide_registration_certificate_image: "",
		contract_image: [],
		bank: '',
		bank_no: '',
		bank_account: ''
	})
	const isEdit = ref(false)
	const showTip = ref(false)
	const titleTip = ref('')
	const contentTip = ref('')
	const showSelectFile = ref(false)
	const timeShow = ref(false)
	const timeValue = ref(Number(new Date()))
	const companyList = ref([])
	const timer = ref(null)
	const isShow = ref(null)
	const photoType = ref(1)
	const fileList3 = ref([])
	const checkboxValue = ref([])
	
	onLoad((options) =>{
		params.company_id = userInfo.value.user_company_id
		const pages = getCurrentPages();  // 无需import
		const page = pages[pages.length - 1];
		const eventChannel = page.getOpenerEventChannel();
		eventChannel.on('initInfoUpdate', (res) => {
			let data = res.data
			params.company_name = data.company_name
			params.sale_type = data.sale_type
			params.operating_type = data.operating_type
			params.company_code = data.company_code
			params.license_code = data.license_code
			params.license_expired_date = data.license_expired_date
			params.contact_person_name = data.contact_person_name
			params.contact_person_phone = data.contact_person_phone
			params.license_image = data.license_image
			params.pesticide_registration_certificate_image = data.pesticide_registration_certificate_image
			params.bank = data.bank
			params.bank_no = data.bank_no
			params.bank_account = data.bank_account
			
			if(data.contract_image.length > 0){
				fileList3.value = data.contract_image.map(item => {
					return {
						url: item
					}
				})
			}
			isEdit.value = true
		})
	})
	
	onUnload(() =>{
		clearTimeout(timer.value)
	})
	
	const handleView = ((item) =>{
		uni.previewImage({
			urls: [item]
		});
	})
	
	const toAgreement = ((code) =>{
		uni.navigateTo({
			url: "/pages/login/agreement?code=" + code
		})
	})
	
	const handleCommit = (() =>{
		if(!checkboxValue.value.length){
			uni.$u.toast('请同意宝秤用户协议');
			return
		}
		if (params.license_image.trim() == '') {
			uni.$u.toast('请上传营业执照照片');
			return
		}
		// if (params.pesticide_registration_certificate_image.trim() == '') {
		// 	uni.$u.toast('请上传许可证照片');
		// 	return
		// }
		if (params.company_name.trim() == '') {
			uni.$u.toast('请填写公司名称');
			return
		}
		if (params.company_code.trim() == '') {
			uni.$u.toast('请填写公司统一代码');
			return
		}
		// if (params.license_code.trim() == '') {
		// 	uni.$u.toast('请填写农药许可证编号');
		// 	return
		// }
		// if (params.license_expired_date.trim() == '') {
		// 	uni.$u.toast('请选择农药许可证到期时间');
		// 	return
		// }
		if (params.contact_person_phone) {
			if (!/^(?:(?:\+|00)86)?1[3-9]\d{9}$/.test(params.contact_person_phone)) {
				uni.$u.toast('请输入正确的手机号');
				return
			}
		}
		if(fileList3.value.length > 0){
			params.contract_image = fileList3.value.map(item => item.url)
		}else{
			params.contract_image = []
		}
		if (isEdit.value) {
			factoryEntryUpdate(params).then(res => {
				uni.$u.toast('修改成功!');
				setTimeout(() =>{
					uni.navigateBack({
						delta:1,
						success: () => {
							uni.$emit('infoUpdate')
						}
					})
				},300)
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		} else {
			factoryEntryAdd(params).then(res => {
				uni.$u.toast('新增成功!');
				setTimeout(() =>{
					uni.navigateBack({
						delta:1,
						success: () => {
							uni.$emit('infoUpdate')
						}
					})
				},300)
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		}
	})
	
	const handleTime = ((e) =>{
		params.license_expired_date = getTime(e.value)
		timeShow.value = false
	})
	
	const handlePhoto = ((index) =>{
		showSelectFile.value = true
		photoType.value = index
	})
	
	const handleCamera = (() =>{
		showSelectFile.value = false
		//#ifdef APP-PLUS
		titleTip.value = '摄像头权限申请说明'
		contentTip.value = '我们将获取系统摄像头功能，用于拍摄营业执照识别信息'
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
		contentTip.value = '我们将获取系统存储读取功能，用于选择本地图片照识别信息'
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
				if(photoType.value !== 2){
					uni.showLoading({
						title: "解析中",
						mask: true
					})
				}
				
				uni.uploadFile({
					url: config.appUrl + '/api/upload_image_to_wechat/',
					filePath: res.tempFilePaths[0],
					name: "image",
					header: {
						Token: token.value
					},
					success: (res1) => {
						let obj = JSON.parse(res1.data)
						if(photoType.value === 1){
							params.license_image = obj.data.image_url
						}else if(photoType.value === 2){
							params.pesticide_registration_certificate_image = obj.data.image_url
						}
						if(photoType.value !== 2){
							baiduCertOcr({
							image: obj.data.image_url,
							image_type: 3 // 1身份证正面，2身份证国徽面，3营业执照 
						}).then((res2) =>{
							uni.hideLoading()
							if(res2.社会信用代码){
								if(photoType.value === 1){
									params.company_code = res2.社会信用代码
									params.company_name = res2.单位名称
									handleInput()
								}else{
									params.company_code = res2.社会信用代码
								}
							}else{
								uni.$u.toast('解析失败，请上传营业执照')
							}
						}).catch(err =>{
							uni.hideLoading()
							uni.$u.toast(err.msg)
						})
						}
						
					},
					fail: (err) => {
						uni.hideLoading()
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
	
	const uploadSuccess = ((item) =>{
		fileList3.value.push({
			url: item
		})
	})
	
	const uploadDelete = ((item) =>{
		fileList3.value.splice(item.index, 1)
	})

    const handleInput = (() =>{
		clearTimeout(timer.value)
		timer.value= setTimeout(() =>{
			if(params.company_name === ''){
				return
			}
			suggestPesticideCompanyList({
				keyword: params.company_name,
				desc: "123",
				order_by: "",
				page: 1,
				size: 5
			}).then(res =>{
				companyList.value = res.list
				if(companyList.value.length > 0){
					isShow.value= true
				}else{
					isShow.value= false
				}
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		},200)
	})
	
	const handleClick = ((item) =>{
		params.company_name = item.company_name
		params.company_code = item.company_code
		params.license_code = item.pesticide_license
		isShow.value = false
	})
</script>

<style>
	page {
		background-color: #f3f4f6;
	}
</style>
<style lang="scss" scoped>
	.box {
		.content {
			min-height: calc(100vh - 250rpx);
			padding: 20rpx 40rpx 180rpx 40rpx;
			color: #333;
			font-size: 30rpx;
			box-sizing: border-box;

			.title {
				padding: 10rpx 0rpx;
				font-size: 30rpx;
				box-sizing: border-box;
			}

			.input {
				display: flex;
				align-items: center;
				padding: 10rpx 0rpx 20rpx 0rpx;
				box-sizing: border-box;

				input {
					flex: 1;
					height: 75rpx;
					padding: 0rpx 20rpx;
					box-sizing: border-box;
					font-size: 26rpx;
					border-bottom: 1rpx solid #b7b7b7;
				}

				textarea {
					flex: 1;
					padding: 15rpx 20rpx;
					min-height: 100rpx;
					box-sizing: border-box;
					font-size: 26rpx;
					border-bottom: 1rpx solid #b7b7b7;
				}

				.location {
					margin-left: 20rpx;
					padding: 10rpx 30rpx;
					background-color: #00a0ac;
					color: #fff;
					font-size: 25rpx;
				}
				
				.pop{
					padding: 20rpx;
					box-sizing: border-box;
					position: absolute;
					left: 0rpx;
					top: 80rpx;
					width: 100%;
					background-color: #fff;
					border-left: 1rpx solid #ccc;
					border-right: 1rpx solid #ccc;
					border-bottom: 4rpx solid #ccc;
					z-index: 999;
					border-radius: 2rpx;
					.pop_item{
						padding: 10rpx 0rpx;
						font-size: 28rpx;
						color: #666;
						border-bottom: 1rpx solid #f8f8f8;
					}
				}
			}
		}

		.btn {
			padding: 20rpx;
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			background-color: #fff;
			border-top: 1rpx solid #f8f8f8;
			z-index: 9;
			
			view:nth-child(1){
				display: flex;
				align-items: center;
				flex-wrap: wrap;
				font-size: 28rpx;
				.tip_item{
					color: #00a0ac;
				}
			}
			view:nth-child(2) {
				margin: 0 auto;
				display: flex;
				align-items: center;
				justify-content: center;
				margin-top: 10rpx;
				height: 80rpx;
				background-color: #00a0ac;
				color: #fff;
				font-size: 28rpx;
			}
		}
		
		::v-deep .u-datetime-picker{
			position: fixed;
			top: -200rpx;
		}
		::v-deep .u-upload__button{
			background: #fff !important;
		}
	}
</style>