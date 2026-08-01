<template>
	<view class='box' :style="{ 'paddingTop': statusBarHeight + 'px' }">
		<view class="close">
			<view class="close_btn" @click="handleClose">
				<up-icon name="close" color="#82858a" size="42rpx"></up-icon>
			</view>
		</view>
		<view class="change">
			<view :class="[loginInfo.identity === 0 ? 'active' : '']" @click.stop="handleChangeId(0)">
				我的店铺
			</view>
			<view :class="[loginInfo.identity === 1 ? 'active' : '']" @click.stop="handleChangeId(1)">
				我要采购
			</view>
			<view :class="[loginInfo.identity === 2 ? 'active' : '']" @click.stop="handleChangeId(2)">
				厂商入驻
			</view>
		</view>
		<view class="title" @click="handleChangeApi">
			<view class="name">{{loginInfo.identity === 0 ? '员工登录' : loginInfo.identity === 1 ? '客户登录' : '厂商入驻'}}</view>
		</view>
		<!-- 员工登录 -->
		<view class="input" v-if="loginInfo.identity === 0">
			<view class="input_item">
				<view class="input_item_title">
					手机号
				</view>
				<up-input @blur="handleBlur" v-model="mobile" type="number" maxlength="11" placeholder="请输入手机号" border="bottom"
					clearable></up-input>
			</view>
			<view class="input_item" v-if="companyList.length > 1">
				<view class="input_item_title" style="margin-bottom: 20rpx;">
					选择公司
				</view>
				<view class="" @click="handleClick">
					<up-input style="pointer-events: none;" disabled v-model="selectCompany.name" placeholder="请选择公司" border="bottom"
						clearable></up-input>
				</view>
			</view>
			<view class="input_item">
				<view class="input_item_title">
					密码
				</view>
				<view style="display: flex;">
					<up-input v-if="isShow" v-model="password" type="password" placeholder="请输入密码" border="bottom" clearable></up-input>
					<up-input v-else v-model="password" type="text" placeholder="请输入密码" border="bottom" clearable></up-input>
					<up-icon v-if="isShow" @click="handleChange" name="eye-off" color="#606266" size="45rpx"></up-icon>
					<up-icon v-else @click="handleChange" name="eye-fill" color="#606266" size="45rpx"></up-icon>
				</view>
			</view>
		</view>
		<!-- 客户登录 -->
		<view class="input" v-else>
			<view class="input_item" v-if="loginInfo.identity === 2">
				<view class="input_item_title">
					登录方式
				</view>
				<view class="" style="margin-top: 10rpx;">
					<up-radio-group
					    v-model="radioValue"
					    placement="row">
						<up-radio shape="square" style="margin-right: 40rpx;" activeColor="#00a0ac" :name="1" label="验证码登录"></up-radio>
						<up-radio shape="square" activeColor="#00a0ac" :name="2" label="密码登录"></up-radio>
					</up-radio-group>
				</view>
			</view>
			<view class="input_item">
				<view class="input_item_title">
					手机号
				</view>
				<up-input v-model="mobile" type="number" maxlength="11" placeholder="请输入手机号" border="bottom"
					clearable></up-input>
			</view>
			<view class="input_item" v-if="loginInfo.identity === 1 || (loginInfo.identity === 2 && radioValue === 1)">
				<view class="input_item_title">
					验证码
				</view>
				<up-input v-model="sms_code" type="number" placeholder="请输入验证码" border="bottom" clearable>
					<template #suffix>
						<up-code ref="uCodeRef" @change="handleCodeChange" :seconds="60"></up-code>
						<view class="input_item_code" @click="handleGetCode">{{tips}}</view>
					</template>
				</up-input>
			</view>
			<view class="input_item" v-if="loginInfo.identity === 2 && radioValue === 2">
				<view class="input_item_title">
					密码
				</view>
				<view style="display: flex;">
					<up-input v-if="isShow" v-model="password" type="password" placeholder="请输入密码" border="bottom" clearable></up-input>
					<up-input v-else v-model="password" type="text" placeholder="请输入密码" border="bottom" clearable></up-input>
					<up-icon v-if="isShow" @click="handleChange" name="eye-off" color="#606266" size="45rpx"></up-icon>
					<up-icon v-else @click="handleChange" name="eye-fill" color="#606266" size="45rpx"></up-icon>
				</view>
			</view>
		</view>
		<view class="btn">
			<view class="tip">
				<u-checkbox-group v-model="checkboxValue" placement="column">
					<u-checkbox size='14' labelSize='12' activeColor='#00A0AC' shape="circle" label="我已阅读并同意"
						name="check">
					</u-checkbox>
				</u-checkbox-group>
				<text class="tip_item" @click="toAgreement(2)">《用户协议》、</text>
				<text class="tip_item" @click="toAgreement(3)">《隐私政策》、</text>
				<text class="tip_item" @click="toAgreement(4)">《平台规则》、</text>
				<text class="tip_item" @click="toAgreement(5)">《平台商家入驻协议》</text>
			</view>
			<view :class="[loginInfo.identity === 0 && isConfirm1 ? 'active' : '', loginInfo.identity === 1 && isConfirm ? 'active' : '', (loginInfo.identity === 2 && radioValue === 1) && isConfirm ? 'active' : '', (loginInfo.identity === 2 && radioValue === 2) && isConfirm1 ? 'active' : '', 'botton']" @click="handleLogin">
				<text class="bc-fz-32 bc-color-white">确认登录</text>
			</view>
		</view>
		
		<!-- 切换环境 -->
		<view class="pop" v-if="showPasss">
			<view class="">
				<view style="padding: 0rpx;display: flex;justify-content: flex-end;">
					<up-icon name="close" size="45rpx" @click="showPasss = false; num = 0"></up-icon>
				</view>
				<up-code-input v-model="changePass" :maxlength="6" @change="handleChangePass"></up-code-input>
			</view>
		</view>
		<bc-picker keyName="text" @cancel="showChangeApi = false" @commit="handleConfirm"
			:show="showChangeApi" :columns="apiData"
			@close="showChangeApi = false"></bc-picker>
	</view>
        <up-picker :show="show" :columns="[companyList]" keyName="name" @cancel="show = false" @confirm="handleConfirm1"></up-picker>
</template>

<script setup>
	import { test } from '@/uni_modules/uview-plus';
	import { sendSmsCode, verifyImage, employeeCompanyList } from '@/api/user.js'
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	// 切换环境
	const timeout = ref(null)
	const num = ref(0)
	const showPasss = ref(false)
	const showChangeApi = ref(false)
	const changePass = ref('')
	const apiData = ref([{
		text:'正式环境',
		appUrl: 'https://erp.tevv.com.cn',
		apiUrl: 'https://p-nz-api.tevv.com.cn',
		apiUrl1: 'https://p-nz-app.tevv.com.cn',
		webview: 'https://p-nz-app.tevv.com.cn',
		
	},{
		text:'测试环境',
		appUrl: 'https://test.erp.tevv.com.cn',
		apiUrl: 'https://p-nz-api.tevv.com.cn',
		apiUrl1: 'https://p-nz-app.tevv.com.cn',
		webview: 'https://p-nz-app.tevv.com.cn',
	}])
	
	const timer = ref(null)
	const imgCodeUrl = ref('')
	const checkboxValue = ref([])
	const tips = ref('获取验证码')
	const mobile = ref('')
	const sms_code = ref('')
	const imgCode = ref('')
	const sn = ref('')
	const code = ref('')
	const statusBarHeight = ref(0)
	const uCodeRef = ref(null);
	const companyList = ref([])
	const password = ref('')
	const show = ref(false)
	const selectCompany = ref({
		name: '',
		companyId: ''
	})
	const isShow = ref(true)
	const radioValue = ref(1)
	statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
	
	const isConfirm = computed(() => {
		return test.mobile(mobile.value) && (test.code(sms_code.value, 4) || test.code(sms_code.value, 6)) && checkboxValue.value.length > 0;
	})
	
	const isConfirm1 = computed(() => {
		return test.mobile(mobile.value) && password.value && checkboxValue.value.length > 0;
	})
	
	onLoad(() =>{
	})
	
	onShow(() =>{
		// 接收密码员工登录修改过的号码，回显到号码框
		uni.$on('isSendPhone',((data)=>{
			mobile.value = data
		}))
	})
	
	const handleClose = (() =>{
		let pages = getCurrentPages();
		loginInfo.changeID(0)
		if (pages.length > 1) {
			uni.navigateBack()
		} else {
			uni.reLaunch({
				url: "/pages/my/index"
			})
		}
	})

	const handleLogin = (() => {
		if(!mobile.value){
			uni.$u.toast('请输入手机号');
			return
		}
		if(!/^(?:(?:\+|00)86)?1[3-9]\d{9}$/.test(mobile.value)){
			uni.$u.toast('请输入正确的手机号');
			return
		}
		if(loginInfo.identity === 0){
			if(!password.value){
				uni.$u.toast('请输入密码');
				return
			}
		}
		if(loginInfo.identity === 1){
			if(!sms_code.value){
				uni.$u.toast('请输入验证码');
				return
			}
		}
		if(loginInfo.identity === 2){
			if(radioValue.value === 1 && !sms_code.value){
				uni.$u.toast('请输入验证码');
				return
			}
			if(radioValue.value === 2 && !password.value){
				uni.$u.toast('请输入密码');
				return
			}
		}
		if(!checkboxValue.value.length){
			uni.$u.toast('请同意宝秤用户协议');
			return
		}
		uni.showLoading();
		if(loginInfo.identity === 0){
			loginInfo.employeeLogin(mobile.value, password.value, selectCompany.value.companyId)
		}else{
			loginInfo.codeLogin(mobile.value, sms_code.value, radioValue.value, password.value)
		}
	})

	const handleCodeChange = ((text) => {
		tips.value = text;
	})
	
	// 员工登录
	const handleBlur = (() =>{
		if(/^(?:(?:\+|00)86)?1[3-9]\d{9}$/.test(mobile.value)){
			getEmployeeCompanyList()
		}
	})
	
	const handleClick = (() =>{
		show.value = true
	})
	
	const handleConfirm1 = ((e) =>{
		selectCompany.value.name = e.value[0].name
		selectCompany.value.companyId = e.value[0].company_id
		show.value = false
	})
	
	// 员工登录时获取手机号下的所有公司
	const getEmployeeCompanyList = (() =>{
		employeeCompanyList({
			phone: mobile.value
		}).then(res =>{
			if(res && res.length > 1){
				selectCompany.value.name = res[0].name
				selectCompany.value.companyId = res[0].company_id
				companyList.value = res
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleChange = (() =>{
		isShow.value = !isShow.value
	})

    // 获取手机验证码
	const handleGetCode = (() => {
		if (uCodeRef._value.canGetCode) {
			if(!mobile.value){
				uni.$u.toast('请输入手机号');
				return
			}
			if(!/^(?:(?:\+|00)86)?1[3-9]\d{9}$/.test(mobile.value)){
				uni.$u.toast('请输入正确的手机号');
				return
			}
			uni.showLoading({
				title: '正在获取验证码',
			});
			sendSmsCode({
				phone_num: mobile.value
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
	
	// 跳转协议页面
	const toAgreement = ((code) =>{
		uni.navigateTo({
			url: "/pages/login/agreement?code=" + code
		})
	})
	
	// 切换环境
	const handleChangeApi = (() =>{
		num.value += 1
		if (num.value == 5) {
			changePass.value = ''
			showPasss.value = true
		}
		clearTimeout(timeout.value)
		timeout.value = setTimeout(() => {
			num.value = 0
		}, 1000)
	})
	
	const handleChangeId = ((id) =>{
		password.value = ''
		sms_code.value = ''
		loginInfo.changeID(id)
	})
	
	const handleChangePass = ((e) =>{
		if(e.length < 6) return
		if(e === '666666'){
			showPasss.value = false
			num.value = 0
			showChangeApi.value = true
		}else{
			uni.$u.toast('密码错误');
		}
	})
	
	const handleConfirm = ((e) =>{
		showChangeApi.value = false
		uni.setStorageSync('storageConfig', e)
		// #ifdef APP
		 plus.runtime.restart();
		// #endif
		// #ifdef H5
		 location.reload()
		// #endif
	})
</script>

<style lang='scss' scoped>
	.box {
		padding: 0rpx 60rpx;

		.close {
			display: flex;
			align-items: center;
			justify-content: flex-start;
			height: 120rpx;
			.close_btn{
				padding: 20rpx 40rpx 20rpx 0rpx;
			}
		}
		
		.change{
			margin-bottom: 60rpx;
			padding: 8rpx;
			display: flex;
			width: 100%;
			background-color: #e4e4e4;
			border-radius: 15rpx;
			view{
				padding: 15rpx 0rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				width: 50%;
				font-size: 32rpx;
				border-radius: 12rpx;
			}
			.active{
				background-color: #fff;
				font-weight: bold;
			}
		}

		.title {			
			margin-bottom: 60rpx;
			display: flex;
			.name{
				font-weight: bold;
				font-size: 50rpx;
			}
			.check{
				margin-left: 10rpx;
				display: flex;
				align-items: center;
				font-size: 30rpx;
				i{
					width: 40rpx;
					height: 40rpx;
				}
			}
		}

		.input {
			.input_item {
				margin-bottom: 30rpx;

				.input_item_title {
					font-size: 28rpx;
				}
				.input_item_code{
					font-size: 32rpx;
					color: $theme-color;
				}
				.code_img{
					padding-left: 25rpx;
					padding-bottom: 5rpx;
					width: 130rpx;
					height: 50rpx;
					background-color: antiquewhite;
					border-radius: 5rpx;
				}
			}
			::v-deep .u-input{
				padding: 12rpx 2rpx !important;
			}
		}

		.tip {
			margin-bottom: 40rpx;
			display: flex;
			flex-wrap: wrap;
			align-items: center;

			.tip_item {
				font-size: 26rpx;
				color: $theme-color;
			}
		}
		
		.btn{
			.botton{
				padding: 20rpx;
				font-size: 32rpx;
				background-color: #bbbbbb;
				color: #fff;
				text-align: center;
				border-radius: 10rpx;
			}
			.active{
				background-color: $theme-color;
			}
		}

		.footer {
			position: fixed;
			left: 50%;
			bottom: 120rpx;
			transform: translate(-50%, 0);
			display: flex;
			justify-content: center;
			width: 100%;

			.footer_item {
				padding: 12rpx 35rpx;
				display: flex;
				align-items: center;
				font-size: 26rpx;
				border-radius: 15rpx;

				image {
					margin-right: 10rpx;
					width: 35rpx;
					height: 35rpx;
				}
			}

			.footer_item:nth-child(1) {
				margin-right: 30rpx;
				border: 1rpx solid #222222;
			}

			.footer_item:nth-child(2) {
				border: 1rpx solid #28c975;
			}
		}
	
	    .pop{
	    	display: flex;
	    	align-items: center;
	    	justify-content: center;
	    	position: fixed;
	    	left: 0;
	    	top: 0;
	    	width: 100vw;
	    	height: 100vh;
	    	background-color: rgba(0,0,0,.4);
	    	z-index: 999;
	    	view{
	    		padding: 20rpx;
	    		background-color: #fff;
	    		border-radius: 20rpx;
	    	}
	    }
	}
</style>