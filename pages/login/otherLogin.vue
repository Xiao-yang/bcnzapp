<template>
	<view class='box' :style="{ 'paddingTop': statusBarHeight + 'px' }">
		<view class="close">
			<view class="close_btn" @click="handleClose">
				<up-icon name="arrow-left" color="#82858a" size="42rpx"></up-icon>
			</view>
		</view>
		<view class="title">
			{{title}}
		</view>
		<view class="input">
			<view class="input_item">
				<view class="input_item_title">
					手机号
				</view>
				<up-input @blur="handleBlur" v-model="mobile" type="number" maxlength="11" placeholder="请输入手机号" border="bottom"
					clearable></up-input>
			</view>
			<view class="input_item" v-if="type === 'empl' && companyList.length > 1">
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
			<view :class="[isConfirm ? 'active' : '', 'botton']" @click="handleLogin">
				<text class="bc-fz-32 bc-color-white">确认登录</text>
			</view>
		</view>
		<up-picker :show="show" :columns="[companyList]" keyName="name" @cancel="show = false" @confirm="handleConfirm"></up-picker>
	</view>
</template>

<script setup>
	import { test } from '@/uni_modules/uview-plus';
	import {
		employeeCompanyList
	} from '@/api/user.js'
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	
	const emit = defineEmits(['isSendPhone']);
	const checkboxValue = ref([])
	const title = ref('密码登录')
	const type = ref('pass')
	const mobile = ref('')
	const password = ref('')
	const isShow = ref(true)
	const statusBarHeight = ref(0)
	const companyList = ref([])
	const selectCompany = ref({
		name: '',
		companyId: ''
	})
	const show = ref(false)
	statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
	
	const isConfirm = computed(() => {
		return test.mobile(mobile.value) && password.value && checkboxValue.value.length > 0;
	})
	
	onLoad((options) =>{
		if(options.type === '1'){
			title.value = '密码登录'
			type.value = 'pass'
		}else{
			title.value = '员工登录'
			type.value = 'empl'
		}
		mobile.value = options.phone
	})
	
	onUnload(() =>{
		uni.$emit('isSendPhone', mobile.value)
	})
	
	const handleClose = (() =>{
		uni.navigateBack()
	})
	
	const handleChange = (() =>{
		isShow.value = !isShow.value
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
		if(!password.value){
			uni.$u.toast('请输入密码');
			return
		}
		if(!checkboxValue.value.length){
			uni.$u.toast('请同意宝秤用户协议');
			return
		}
		uni.showLoading();
		if(type.value === 'pass'){
			loginInfo.passwordLogin(mobile.value, password.value)
		}else{
			loginInfo.employeeLogin(mobile.value, password.value, selectCompany.value.companyId)
		}
	})
	
	const toAgreement = ((code) =>{
		uni.navigateTo({
			url: "/pages/login/agreement?code=" + code
		})
	})
	
	const handleBlur = (() =>{
		if(type.value === 'empl' && /^(?:(?:\+|00)86)?1[3-9]\d{9}$/.test(mobile.value)){
			getEmployeeCompanyList()
		}
	})
	
	const handleClick = (() =>{
		show.value = true
	})
	
	const handleConfirm = ((e) =>{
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

		.title {
			margin: 60rpx 0rpx;
			font-size: 50rpx;
			font-weight: bold;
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
	}
</style>