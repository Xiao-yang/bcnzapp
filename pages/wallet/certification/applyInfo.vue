<template>
	<view class="box">
		<bc-title title="申请详情"></bc-title>
		<view class="content" v-if="applyInfo.MerchantId">
			<view class="apply" style="padding-bottom: 20rpx;">
				<view class="title">
					申请信息
				</view>
				<view class="cell">
					<view class="cell_title">
						商户号
					</view>
					<view class="cell_text">
						{{applyInfo.MerchantId}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						商户类型
					</view>
					<view class="cell_text">
						{{applyInfo.MerchantType === '01' ? '自然人' : applyInfo.MerchantType === '02' ? '个体工商户' : '企业商户'}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						商户简称
					</view>
					<view class="cell_text">
						{{applyInfo.Alias}}
					</view>
				</view>
				<view class="cell" v-if="applyInfo.MerchantType !== '01'">
					<view class="cell_title">
						统一社会信用代码
					</view>
					<view class="cell_text">
						{{applyInfo.BussAuthParam ? applyInfo.BussAuthParam.BussAuthNo : ''}}
					</view>
				</view>
				<view class="cell" v-if="applyInfo.MerchantType !== '01'">
					<view class="cell_title">
						工商注册名
					</view>
					<view class="cell_text">
						{{applyInfo.LegalPerson}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						{{applyInfo.MerchantType === '01' ? '负责人姓名' : '法定代表人'}}
					</view>
					<view class="cell_text">
						{{applyInfo.PrincipalPerson}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						联系人姓名
					</view>
					<view class="cell_text">
						{{applyInfo.ContactName}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						联系人电话
					</view>
					<view class="cell_text">
						{{applyInfo.ContactMobile}}
					</view>
				</view>
			</view>
			<view class="apply" v-if="applyInfo.MerchantType !== '01'" style="padding-bottom: 150rpx;">
				<view class="title">
					提现卡信息
				</view>
				<view class="cell">
					<view class="cell_title">
						银行卡卡号
					</view>
					<view class="cell_text">
						{{applyInfo.BankCardNo}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						开户名称
					</view>
					<view class="cell_text">
						{{applyInfo.BankCertName}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						开户支行
					</view>
					<view class="cell_text">
						{{applyInfo.BranchName}}
					</view>
				</view>
			</view>
			<view class="apply_btn">
				<view class="" @click="handleEdit">
					银行卡换绑
				</view>
				<view class="" style="width: 100%;background-color: #fff;" :style="{height:safeAreaBottom + 'rpx'}"></view>
			</view>
		</view>
		<view class="content" v-else>
			<view class="tip">
				<view class="img">
					<image src="/static/status/list-null.png" mode=""></image>
				</view>
				<view class="text">
					暂无申请记录
				</view>
				<view class="btn" @click="handleGo">
					前往申请
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		wsMerchantInfoView
	} from '@/api/pay.js'
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	const applyInfo = ref({})
	const safeAreaBottom = ref(0)
	
	onLoad((option) => {
		safeAreaBottom.value = uni.getSystemInfoSync().safeAreaInsets.bottom
		getApplyInfo()
	})
	
	const handleEdit = (() =>{
		if(applyInfo.value.MerchantType !== '01'){
			uni.$u.toast('暂不支持对公账户更换银行卡');
			return
		}
		uni.navigateTo({
			url: "/pages/wallet/certification/applyUpdate"
		})
	})
	const handleGo = (() =>{
		uni.navigateTo({
			url: "/pages/wallet/certification/apply"
		})
	})
	const getApplyInfo = (() =>{
		wsMerchantInfoView({
			company_id: userInfo.value.user_company_id,
			user_id: ''
		}).then(async res => {
			applyInfo.value = res
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page {
		background-color: #f8f8f8;
	}
</style>
<style lang="scss" scoped>
    .box{
		.content{
			.apply{
				width: 100%;
				font-size: 28rpx;
				.status{
					margin-bottom: 20rpx;
					padding: 20rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					background-color: #fff;
					view:nth-child(2){
						color: #2e97de;
					}
				}
				.title{
					padding: 20rpx;
					background-color: #fff;
					border-bottom: 1rpx solid #f3f4f6;
				}
				.cell{
					padding: 20rpx;
					display: flex;
					justify-content: space-between;
					font-size: 28rpx;
					background-color: #fff;
					.cell_title{
						margin-right: 30rpx;
						color: #808388;
					}
					.cell_text{
						text-align: right;
						flex: 1;
					}
				}
			}
			.apply_btn{
				padding: 15rpx 20rpx;
				position: fixed;
				right: 0;
				bottom: 0;
				// display: flex;
				// justify-content: flex-end;
				background-color: #fff;
				border-top: 1rpx solid #f3f4f6;
				width: 100%;
				font-size: 27rpx;
				text-align: center;
				view{
					margin-left: 20rpx;
					padding: 20rpx 40rpx;
					background-color: #2e97de;
					color: #fff;
					flex-grow: 0;
					border-radius: 5rpx;
				}
			}
			.tip{
				padding-top: 200rpx;
				display: flex;
				flex-direction: column;
				align-items: center;
				justify-content: center;
				.img{
					image{
						width: 360rpx;
						height: 300rpx;
					}
				}
				.text{
					font-size: 28rpx;
					color: #666;
				}
				.btn{
					margin-top: 20rpx;
					padding: 20rpx 100rpx;
					font-size: 28rpx;
					background-color: #2e97de;
					color: #fff;
					border-radius: 5rpx;
				}
			}
		}
	}
</style>
