<template>
	<view class="box">
		<bc-title title="认证流程"></bc-title>
		<view class="top">
			认证流程
		</view>
		<view style="padding: 0rpx 20rpx;">
			<view class="tab">
				<up-tabs @change="handleChangeTab" :list="tabList" lineColor="#f56c6c"></up-tabs>
				<view class="tip">
					{{tabType === 1 ? '适合有营业执照，营业执照“类型"处显示“***公司/企业/个人独资企业"等:操作要求:有企业营业执照图片、法人身份证正反面图片、操作人能收到对公账户短信息。' : '没有营业执照，以个人身份认证'}}
				</view>
			</view>
			<view class="type">
				<view class="type_title">
					请选择商户类型
				</view>
				<view class="type_content">
					<checkbox-group>
						<view class="cell">
							<view class="check">
								<checkbox disabled style="transform:scale(0.9)" iconColor="#fc6101" :checked="tabType === 2 ? true : false" name="1" value="1"></checkbox>
							</view>
							<view class="info">
								<view class="">
									小微
								</view>
								<view class="">
									无营业执照且个人收款卡
								</view>
							</view>
						</view>
						<view class="cell">
							<view class="check">
								<checkbox disabled style="transform:scale(0.9)" iconColor="#fc6101" :checked="tabType === 1 ? true : false" name="2" value="2"></checkbox>
							</view>
							<view class="info">
								<view class="">
									个体工商户
								</view>
								<view class="">
									个体营业执照且个人收款卡
								</view>
							</view>
						</view>
						<view class="cell">
							<view class="check">
								<checkbox disabled style="transform:scale(0.9)" iconColor="#fc6101" :checked="tabType === 1 ? true : false" name="3" value="3"></checkbox>
							</view>
							<view class="info">
								<view class="">
									企业商户
								</view>
								<view class="">
									企业营业执照且对公账户
								</view>
							</view>
						</view>
					</checkbox-group>
				</view>
			</view>
			<view class="other">
				<view class="cell">
					<view class="cell_top">
						<view class="icon"></view>
						<view class="title">填写认证信息</view>
						<view class="tip">约3分钟</view>
					</view>
					<view class="cell_bottom">
						填写手机号及身份证等信息
					</view>
				</view>
				<view class="cell" v-if="tabType === 1">
					<view class="cell_top">
						<view class="icon"></view>
						<view class="title">填写主体信息</view>
						<view class="tip">约2分钟</view>
					</view>
					<view class="cell_bottom">
						上传三证合一的营业执照照片，及填写对应营业执照信息
					</view>
				</view>
				<view class="cell">
					<view class="cell_top">
						<view class="icon"></view>
						<view class="title">绑定收款账号</view>
						<view class="tip">约3分钟</view>
					</view>
					<view class="cell_bottom">
						{{tabType === 1 ? '填写对应的公司银行开户名、选择开户银行、填写账号' : '选择收款银行卡'}}
					</view>
				</view>
			</view>
			<view class="btn" v-if="!isApply">
				<view class="" @click="handleGo">
					马上认证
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
	
	const tabList = ref([
	    { name: '企业商户\\个体户', id: 1 },  
	    { name: '小微', id: 2 }
	])
	const tabType = ref(1)
	const isApply = ref(false)
	
	onLoad(() => {
		getApplyInfo()
	})
	
	const handleChangeTab = ((e) =>{
		tabType.value = e.id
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
			isApply.value = res.id ? true : false
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f8f8f8;
	}
</style>
<style lang="scss" scoped>
	.box{
		font-size: 28rpx;
		.top{
			display: flex;
			align-items: center;
			justify-content: center;
			width: 100%;
			height: 180rpx;
			font-size: 40rpx;
			background-color: #ff9934;
			color: #fcebd4;
			border-radius: 0rpx 0rpx 40rpx 40rpx;
		}
		.tab{
			.tip{
				padding: 20rpx;
				background-color: #fff;
			}
		}
		.type{
			.type_title{
				padding: 20rpx 10rpx;
			}
			.type_content{
				padding: 20rpx;
				background-color: #fff;
				.cell{
					padding: 20rpx 10rpx;
					display: flex;
					align-items: center;
					.info{
						margin-left: 12rpx;
						view:nth-child(1){
							margin-bottom: 5rpx;
							font-size: 32rpx;
						}
						view:nth-child(2){
							font-size: 26rpx;
							color: #666;
						}
					}
				}
			}
		}
		.other{
			margin-top: 20rpx;
			padding: 20rpx;
			background-color: #fff;
			.cell{
				.cell_top{
					display: flex;
					align-items: center;
					.icon{
						width: 20rpx;
						height: 20rpx;
						background-color: #fc6101;
						border-radius: 50%;
					}
					.title{
						margin: 0rpx 20rpx;
						font-size: 32rpx;
					}
					.tip{
						padding: 5rpx 20rpx;
						font-size: 22rpx;
						color: #e41f1d;
						background-color: #f2f2f2;
						border-radius: 10rpx;
					}
				}
				.cell_bottom{
					margin-left: 8rpx;
					padding: 10rpx 30rpx 30rpx;
					border-left: 1rpx dashed #fc6101;
					font-size: 26rpx;
					color: #666;
				}
			}
		}
		.btn{
			padding-bottom: 100rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			width: 100%;
			view{
				margin-top: 20rpx;
				padding: 20rpx 100rpx;
				display: inline-block;
				font-size: 28rpx;
				background-color: #fc6101;
				color: #fff;
			}
		}
	}
</style>
