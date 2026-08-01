<template>
	<view class="box">
		<bc-title title="申请详情" :showBack="true"></bc-title>
		<view class="content" v-if="applyInfo.id">
			<view class="apply" style="padding-bottom: 20rpx;">
				<view class="title" :style="{color: applyInfo.reviewStatus == 0 ? '#ebb06c' : applyInfo.reviewStatus == 1 ? '#2e97de' : 'red'}">
					{{applyInfo.reviewStatus_info}} {{applyInfo.reviewStatus === -1 ? ('：' + applyInfo.note) : ''}}
				</view>
			</view>
			<view class="apply" style="padding-bottom: 20rpx;">
				<view class="title">
					认证信息
				</view>
				<view class="cell">
					<view class="cell_title">
						认证类型
					</view>
					<view class="cell_text">
						{{applyInfo.saccPayeeType == 'PERSON' ? '小微' : applyInfo.saccPayeeType == 'SELF_EMPLOYED' ? '个体户' : '企业'}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						{{applyInfo.saccPayeeType == 'PERSON' ? '' : '法人'}}手机号
					</view>
					<view class="cell_text">
						{{applyInfo.legalPhone}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						证件类型
					</view>
					<view class="cell_text">
						中国大陆居民-身份证
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						{{applyInfo.saccPayeeType == 'PERSON' ? '' : '法人'}}身份证证件照片(正面)
					</view>
					<view class="cell_text" @click="handleView(applyInfo.legalCertFrontImgURL)">
						<image :src="applyInfo.legalCertFrontImgURL" mode="aspectFill"></image>
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						{{applyInfo.saccPayeeType == 'PERSON' ? '' : '法人'}}身份证证件照片(背面)
					</view>
					<view class="cell_text" @click="handleView(applyInfo.legalCertReverseImgURL)">
						<image :src="applyInfo.legalCertReverseImgURL" mode="aspectFill"></image>
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						{{applyInfo.saccPayeeType == 'PERSON' ? '' : '法人'}}姓名
					</view>
					<view class="cell_text">
						{{applyInfo.legalCertName}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						{{applyInfo.saccPayeeType == 'PERSON' ? '' : '法人'}}身份证件号码
					</view>
					<view class="cell_text">
						{{applyInfo.legalCertNumber}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						{{applyInfo.saccPayeeType == 'PERSON' ? '' : '法人'}}证件地址
					</view>
					<view class="cell_text">
						{{applyInfo.certAddress}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						{{applyInfo.saccPayeeType == 'PERSON' ? '' : '法人'}}证件生效日期
					</view>
					<view class="cell_text">
						{{applyInfo.legalCertStartDate}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						{{applyInfo.saccPayeeType == 'PERSON' ? '' : '法人'}}证件失效日期
					</view>
					<view class="cell_text">
						{{applyInfo.legalCertEndDate}}
					</view>
				</view>
			</view>
			<view class="apply" style="padding-bottom: 20rpx;" v-if="applyInfo.saccPayeeType !== 'PERSON'">
				<view class="title">
					营业执照信息
				</view>
				<view class="cell">
					<view class="cell_title">
						营业执照
					</view>
					<view class="cell_text" @click="handleView(applyInfo.busLicImgURL)">
						<image :src="applyInfo.busLicImgURL" mode="aspectFill"></image>
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						营业执照编号
					</view>
					<view class="cell_text">
						{{applyInfo.busLicNo}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						注册名称
					</view>
					<view class="cell_text">
						{{applyInfo.registeredName}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						注册资本
					</view>
					<view class="cell_text">
						{{applyInfo.registeredCapital}}万
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						经营范围
					</view>
					<view class="cell_text">
						{{applyInfo.businessScope}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						营业执照注册地址
					</view>
					<view class="cell_text">
						{{applyInfo.registeredAddress}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						营业执照生效日期
					</view>
					<view class="cell_text">
						{{applyInfo.busLicStartDate}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						营业执照失效日期
					</view>
					<view class="cell_text">
						{{applyInfo.busLicEndDate}}
					</view>
				</view>
			</view>
			<view class="apply" v-if="applyInfo.MerchantType !== '01'" style="padding-bottom: 150rpx;">
				<view class="title">
					银行卡信息
				</view>
				<view class="cell">
					<view class="cell_title">
						结算账户类型
					</view>
					<view class="cell_text">
						{{applyInfo.settleAccountType === 'PUBLIC' ? '对公银行账户' : '个人银行账户'}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						银行账号
					</view>
					<view class="cell_text">
						{{applyInfo.accountNo}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						户名
					</view>
					<view class="cell_text">
						{{applyInfo.accountName}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						银行预留手机号
					</view>
					<view class="cell_text">
						{{applyInfo.bankPhone}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						银行卡号照片
					</view>
					<view class="cell_text" @click="handleView(applyInfo.accountImgURL)">
						<image :src="applyInfo.accountImgURL" mode="aspectFill"></image>
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						支行名称
					</view>
					<view class="cell_text">
						{{applyInfo.subBranchName}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						支行号
					</view>
					<view class="cell_text">
						{{applyInfo.subBranchNo}}
					</view>
				</view>
			</view>
			<view class="apply_btn" v-if="applyInfo.reviewStatus == 1">
				<view class="" @click="handleEdit">
					银行卡换绑
				</view>
			</view>
		</view>
		<view class="content" v-else>
			<view class="tip">
				<view class="img">
					<image src="/static/images/my/goods_detail_no.png" mode=""></image>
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
		mgSaccPayeeInfo
	} from '@/api/pay.js'
	
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	const applyInfo = ref({})
	
	onLoad(() =>{
		getApplyInfo()
	})
	
	const handleView = ((item) =>{
		uni.previewImage({
			urls: [item]
		});
	})
	const handleEdit = (() =>{
		uni.navigateTo({
			url: "/pages/wallet/smfPay/applyUpdate"
		})
	})
	const handleGo = (() =>{
		uni.navigateTo({
			url: "/pages/wallet/smfPay/apply"
		})
	})
	const getApplyInfo = (() =>{
		mgSaccPayeeInfo({
			company_id: userInfo.value.user_company_id
		}).then(res => {
			console.log(res);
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
<style lang="scss">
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
						color: #6cd12d;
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
						image{
							width: 200rpx;
							height: 150rpx;
						}
					}
				}
			}
			.apply_btn{
				padding: 15rpx 20rpx;
				position: fixed;
				right: 0;
				bottom: 0;
				display: flex;
				justify-content: flex-end;
				background-color: #fff;
				border-top: 1rpx solid #f3f4f6;
				width: 100%;
				font-size: 27rpx;
				view{
					margin-left: 20rpx;
					padding: 10rpx 40rpx;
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
						width: 300rpx;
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
