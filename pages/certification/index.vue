<template>
	<view class="box" @click="isShow = false">
		<bc-title title="厂商认证"></bc-title>
		<view class="content" v-if="companyData && companyData.company_code">
			<view class="apply" style="padding-bottom: 20rpx;">
				<view class="title">
					申请信息
				</view>
				<view class="cell">
					<view class="cell_title">
						厂商类型
					</view>
					<view class="cell_text">
						{{companyData.sale_type == 1 ? '经销商' : '厂家'}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						合作类型
					</view>
					<view class="cell_text">
						{{companyData.operating_type == 1 ? '厂商自运营' : companyData.operating_type == 2 ? '宝乡通代运营' : '产品代理'}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						营业执照照片
					</view>
					<view class="cell_text" @click="handleView(companyData.license_image)">
						<bc-image :src="companyData.license_image" width="260" height="160"></bc-image>
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						许可证照片
					</view>
					<view class="cell_text" @click="handleView(companyData.pesticide_registration_certificate_image)">
						<bc-image :src="companyData.pesticide_registration_certificate_image" width="260" height="160"></bc-image>
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						公司名称
					</view>
					<view class="cell_text">
						{{companyData.company_name}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						公司统一代码
					</view>
					<view class="cell_text">
						{{companyData.company_code}}
					</view>
				</view>
				<!-- <view class="cell">
					<view class="cell_title">
						农药许可证编号
					</view>
					<view class="cell_text">
						{{companyData.license_code}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						农药许可证到期时间
					</view>
					<view class="cell_text">
						{{companyData.license_expired_date}}
					</view>
				</view> -->
				<view class="cell">
					<view class="cell_title">
						账户名
					</view>
					<view class="cell_text">
						{{companyData.bank_account}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						银行账号
					</view>
					<view class="cell_text">
						{{companyData.bank_no}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						开户行名称
					</view>
					<view class="cell_text">
						{{companyData.bank}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						联系人姓名
					</view>
					<view class="cell_text">
						{{companyData.contact_person_name}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						联系人电话
					</view>
					<view class="cell_text">
						{{companyData.contact_person_phone}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						合同图片
					</view>
					<view class="cell_text">
						<view class="contract" v-if="companyData.contract_image.length > 0" @click="handleViewList(companyData.contract_image)">
							<image :src="companyData.contract_image[0]" mode=""></image>
							<view class="img_tip" v-if="companyData.contract_image.length > 1">
								+{{companyData.contract_image.length}}
							</view>
						</view>
					</view>
				</view>
				<view class="cell">
					<view class="cell_title">
						合同协议
					</view>
					<view class="cell_text" @click="toAgreement(7)" style="color: #00a0ac;">
						《采购合同电子版》
					</view>
				</view>
			</view>
			<view class="btn" @click="handleEdit">
				<view>修改资料</view>
			</view>
		</view>
		<view class="tip" v-else>
			<image src="/static/status/list-null.png" mode="widthFix"></image>
			<view class="">暂无认证信息</view>
			<view class="">点击下方按钮前往认证</view>
			<view class="" @click="handleGo">立即认证</view>
		</view>
	</view>
</template>

<script setup>
	import {
		factoryEntryDetail
	} from '@/api/user.js'
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	const companyData = ref({})

	
	onLoad((options) =>{
		getFactoryEntryDetail()
		
		uni.$on('infoUpdate', (data) => {
			getFactoryEntryDetail()
		})
	})
	
	onUnload(() =>{
		uni.$off('infoUpdate');
	})
	
	const handleGo = (() =>{
		uni.navigateTo({
			url: "/pages/certification/infoUpdate"
		})
	})
	
	const toAgreement = ((code) =>{
		uni.navigateTo({
			url: "/pages/login/agreement?code=" + code
		})
	})
	
	const handleEdit = (() =>{
		uni.navigateTo({
			url:'/pages/certification/infoUpdate',
			success: (res) => {
			    res.eventChannel.emit('initInfoUpdate', {
					data: companyData.value
				})
			}
		})
	})
	
	const handleView = ((item) =>{
		uni.previewImage({
			urls: [item]
		});
	})
	
	const handleViewList = ((list) =>{
		uni.previewImage({
			urls: list
		});
	})
	
	const getFactoryEntryDetail = (() => {
		factoryEntryDetail({
			company_id: userInfo.value.user_company_id
		}).then(res => {
			companyData.value = res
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
<style lang="scss" scoped>
	.box {
		.content {
			padding-bottom: 200rpx;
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
					font-size: 27rpx;
					background-color: #fff;
					.cell_title{
						margin-right: 30rpx;
						color: #808388;
					}
					.cell_text{
						display: flex;
						justify-content: flex-end;
						flex: 1;
						.contract{
							position: relative;
							width: 200rpx;
							height: 270rpx;
							image{
								width: 200rpx;
								height: 270rpx;
							}
							.img_tip{
								position: absolute;
								left: 0;
								top: 0;
								width: 100%;
								height: 100%;
								background-color: rgba(0, 0, 0, .3);
								display: flex;
								align-items: center;
								justify-content: center;
								color: #fff;
								font-size: 40rpx;
								font-weight: bold;
							}
						}
					}
				}
			}
		}
		
		.tip{
			position: absolute;
			left: 50%;
			top: 35%;
			transform: translate(-50%, -50%);
			text-align: center;
			image{
				width: 60vw;
			}
			view:nth-child(1){
			}
			view:nth-child(2){
				font-size: 38rpx;
				font-weight: bold;
			}
			view:nth-child(3){
				margin: 20rpx 0rpx 40rpx;
				font-size: 28rpx;
				color: #9fa19f;
			}
			view:nth-child(4){
				padding: 20rpx;
				width: 100%;
				color: #fff;
				background-color: #00a0ac;
				border-radius: 30rpx;
				font-weight: bold;
			}
		}

		.btn {
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			height: 120rpx;
			background-color: #fff;
			border-top: 1rpx solid #f8f8f8;

			view {
				margin: 0 auto;
				display: flex;
				align-items: center;
				justify-content: center;
				margin-top: 20rpx;
				width: 90%;
				height: 80rpx;
				background-color: #00a0ac;
				color: #fff;
				font-size: 28rpx;
			}
		}
	}
</style>