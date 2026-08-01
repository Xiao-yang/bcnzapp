<template>
	<view class="box">
		<bc-title title="银行卡换绑" :showBack="true"></bc-title>
		<view class="content">
			<view class="title bc-musts">
				银行账号
			</view>
			<view class="input">
				<input placeholder="请输入银行账号" border="bottom" v-model="applyInfo.accountNo"
					style="background-color: #fff;" />
			</view>
			<view class="title bc-musts">
				户名
			</view>
			<view class="input">
				<input placeholder="请输入户名" border="bottom" v-model="applyInfo.accountName"
					style="background-color: #fff;" />
			</view>
			<view class="title bc-musts">
				银行预留手机号
			</view>
			<view class="input">
				<input placeholder="请输入手机号" border="bottom" v-model="applyInfo.bankPhone"
					style="background-color: #fff;" maxlength="11" />
			</view>
			<view class="title bc-musts">
				银行卡号照片
			</view>
			<view class="upload">
				<view class="">
					<u-upload :fileList="imgList5" @afterRead="afterRead5" @delete="deletePic5" name="3" multiple
						:maxCount="1" :previewFullImage="true"></u-upload>
				</view>
			</view>
			<view class="title bc-musts">
				支行名称
			</view>
			<view class="input" @click="handleSelect">
				<input disabled placeholder="示例值：工商银行" border="bottom" v-model="applyInfo.subBranchName"
					style="background-color: #fff; pointer-events: none;" />
			</view>
			<view class="title">
				支行号
			</view>
			<view class="input">
				<input disabled placeholder="示例值：402713354941" border="bottom" v-model="applyInfo.subBranchNo"
					style="background-color: #fff; pointer-events: none;" />
			</view>
		</view>
		<view class="btn">
			<view class="" style="color: #2e97de;border: 1rpx solid #2e97de;background-color: #f8f8f8;"
				@click="handleReturn">
				返回
			</view>
			<view class="" style="color: #fff;background-color: #2e97de;" @click="handleNext">
				修改
			</view>
		</view>
		
		<u-popup :round="10" closeOnClickOverlay :show="showSearch" mode="center" @close="showSearch = false" safeAreaInsetBottom>
			<view class="pop">
				<view class="search">
					<u-search v-model="searchKey" placeholder="请输入开户银行全称" :showAction="true" actionText="搜索" :animation="true" @search="handleSearch" @custom="handleSearch"></u-search>
				</view>
				<scroll-view :scroll-top="scrollTop" scroll-y="true" class="list" style="padding-bottom: 20rpx;box-sizing: border-box;" @scrolltolower="lower">
					<view class="item" v-for="item in bankList" :key="item.id" @click="handleClickBank(item)">
						{{item.sub_branch_name}}
					</view>
					<bc-loadmore :status="loadStatus"></bc-loadmore>
				</scroll-view>
			</view>
		</u-popup>
	</view>
</template>

<script setup>
	import config from '@/config/config.js'
	import {
		mgSaccPayeeInfo,
		mgModifySaccPayeeSettle,
		mgBankBranchList
	} from '@/api/pay.js'
	
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	const applyInfo = reactive({
        company_id: 0,
        accountNo: "",
        accountName: "",
        accountImg: "",
        accountImgURL: "",
        subBranchNo: "",
        subBranchName: "",
        bankPhone: ""
    })
	const params = reactive({
    	key_word: "",
    	desc: "123",
    	order_by: "id",
    	page: 1,
    	size: 20,
    })
	const bankList = ref([])
	const loadStatus = ref('empty')
	const scrollTop = ref(0)
	const showSearch = ref(false)
	const searchKey = ref('')
	const imgList5 = ref([])
	
	onLoad(() =>{
		applyInfo.company_id = userInfo.value.user_company_id,
		getDetail()
	})
	
	const afterRead5 = ((item) =>{
		const {
			file
		} = item;
		uploadFiles(file[0].url, 5, 'ACCOUNT_IMG')
	})
	const deletePic5 = ((event) =>{
		imgList5.value.splice(event.index, 1)
		applyInfo.accountImg = ''
		applyInfo.accountImgURL = ''
	})
	const uploadFiles = ((item, index, type) =>{
		uni.uploadFile({
			url: config.appUrl + "/mg/mg_get_oss_upload_info/",
			filePath: item,
			name: "file",
			formData: {
				imageType: type
			},
			success: (data) => {
				let res = JSON.parse(data.data)
				if(res.code !== 1){
					uni.$u.toast(res.msg)
					return
				}
				if(index === 5){
					imgList5.value.push({
						url: res.data.image_url
					})
					applyInfo.accountImg = res.data.imageCode
					applyInfo.accountImgURL = res.data.image_url
				}
			},
			fail: (err) => {
				uni.$u.toast('上传失败，请重试')
			}
		});
	})
	const handleSelect = (() =>{
		showSearch.value = true
		getBankInfoSearch()
	})
	const handleClickBank = ((item) =>{
		applyInfo.subBranchName = item.sub_branch_name
		applyInfo.subBranchNo = item.sub_branch_no
		showSearch.value = false
	})
	const handleSearch = ((val) =>{
		if(!val.trim()){
			uni.$u.toast('请输入开户银行全称')
			return
		}
		params.key_word = val
		params.page = 1
		bankList.value= []
		getBankInfoSearch()
	})
	const getBankInfoSearch = (() =>{
		loadStatus.value= 'loading'
		mgBankBranchList(params).then(res =>{
			if (params.page == 1) {
				bankList.value= res.list
			} else {
				bankList.value= [...new Set([...bankList.value, ...res.list])]
			}
			if (bankList.value.length === 0) {
				loadStatus.value= 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value= 'nomore';
			} else if (res.count === bankList.value.length) {
				loadStatus.value= 'nomore';
			} else {
				loadStatus.value= 'loadmore';
			}
		}).catch(err =>{
			uni.$u.toast(err.msg)
		})
	})
	const lower = (() =>{
		if (loadStatus.value!= 'loadmore') {
			return false
		}
		loadStatus.value= 'loading'
		params.page += 1
		setTimeout(() => {
			getBankInfoSearch()
		}, 100);
	})
	const handleReturn = (() =>{
		uni.navigateBack()
	})
	const handleNext = (() =>{
		if (applyInfo.accountNo.trim() == '') {
			uni.$u.toast('请输入银行卡号');
			return
		}
		if (applyInfo.accountName.trim() == '') {
			uni.$u.toast('请输入户名');
			return
		}
		if (applyInfo.bankPhone.trim() == '') {
			uni.$u.toast('请输入银行预留手机号');
			return
		}
		if (!/^(?:(?:\+|00)86)?1[3-9]\d{9}$/.test(applyInfo.bankPhone)) {
			uni.$u.toast('请输入正确的银行预留手机号');
			return
		}
		if (applyInfo.accountImg.trim() == '') {
			uni.$u.toast('请上传银行卡号照片');
			return
		}
		if (applyInfo.subBranchName.trim() == '') {
			uni.$u.toast('请输入支行名称');
			return
		}
		if (applyInfo.subBranchNo.trim() == '') {
			uni.$u.toast('请输入支行号');
			return
		}
		
		uni.showModal({
			title: '提示',
			content: '检查所填资料是否无误',
			confirmText: '确认无误',
			cancelText: '再看看',
			success: (res) => {
				if (res.confirm) {
					handleCommit()
				}
			}
		});
	})
	const handleCommit = (() =>{
		mgModifySaccPayeeSettle(applyInfo).then(res => {
			uni.$u.toast('资料提交成功');
			setTimeout(() =>{
				uni.navigateBack()
			},300)
		}).catch(err =>{
			uni.$u.toast(err.data);
		})
	})
	const getDetail = (() =>{
		mgSaccPayeeInfo({
			company_id: applyInfo.company_id,
		}).then(res => {
			applyInfo.accountNo = res.accountNo
			applyInfo.accountName = res.accountName
			applyInfo.accountImg = res.accountImg
			applyInfo.accountImgURL = res.accountImgURL
			applyInfo.subBranchNo = res.subBranchNo
			applyInfo.subBranchName = res.subBranchName
			applyInfo.bankPhone = res.bankPhone
			
			if(applyInfo.accountImgURL){
				imgList5.value= [{url: applyInfo.accountImgURL}]
			}
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f8f8f8;
	}
</style>
<style lang="less" scoped>
	.box {
		.content{
			padding: 20rpx;
			padding-bottom: 100rpx;
			
			.title {
				padding: 10rpx 0rpx;
				font-size: 28rpx;
				box-sizing: border-box;
			}
			
			.type {
				padding: 30rpx 0rpx;
				box-sizing: border-box;
			}
			
			.upload {
				padding: 20rpx 0rpx;
				display: flex;
				box-sizing: border-box;
			
				.text {
					font-size: 26rpx;
					color: #b7b7b7;
				}
			}
			
			.input {
				padding: 10rpx 0rpx 40rpx 0rpx;
				box-sizing: border-box;
			
				.tips {
					padding: 10rpx 0rpx 0rpx 20rpx;
					font-size: 25rpx;
					color: red;
					box-sizing: border-box;
				}
				input{
					height: 75rpx;
					padding: 0rpx 20rpx;
					box-sizing: border-box;
					font-size: 26rpx;
					border-bottom: 1rpx solid #b7b7b7;
				}
			}
		}
		
		.btn {
			display: flex;
			justify-content: space-between;
			align-items: center;
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			z-index: 99;
		
			view {
				width: 50%;
				height: 80rpx;
				font-size: 27rpx;
				text-align: center;
				line-height: 80rpx;
			}
		}
		
		.pop{
			padding: 30rpx 20rpx;
			box-sizing: border-box;
			width: 80vw;
			height: 700rpx;
			overflow-y: hidden;
			.search{
				height: 90rpx;
				width: 100%;
			}
			.list{
				padding: 0rpx 10rpx 20rpx;
				box-sizing: border-box;
				position: relative;
				width: 100%;
				height: 590rpx;
				.item{
					padding: 20rpx 0rpx;
					box-sizing: border-box;
					width: 100%;
					font-size: 28rpx;
					text-align: center;
					border-bottom: 1rpx solid #f8f8f8 ;
				}
				.tips{
					position: absolute;
					left: 50%;
					top: 40%;
					transform: translate(-50%,-50%);
					text-align: center;
					color: #666;
					image{
						width: 300rpx;
						height: 300rpx;
					}
				}
			}
		}
	}
</style>