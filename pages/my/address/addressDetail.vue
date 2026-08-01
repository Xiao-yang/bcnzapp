<template>
	<view class="box" @click="isShow = false">
		<bc-title :title="isEdit? '编辑地址' : '添加地址'" rightBtn="引用" @rightClick="handleGo"></bc-title>
		<view class="content">
			<view class="title bc-musts">
				姓名
			</view>
			<view class="input">
				<input placeholder="请输入姓名" border="bottom" v-model="params.name" style="background-color: #fff;" />
			</view>
			<view class="title bc-musts">
				电话
			</view>
			<view class="input">
				<input placeholder="请输入电话" border="bottom" v-model="params.phone" style="background-color: #fff;"
					type="number" />
			</view>
			<view class="title bc-musts">
				省市区
			</view>
			<view class="input" @click="show = true">
				<input disabled placeholder="请选择省市区" border="bottom" v-model="city"
					style="background-color: #fff; pointer-events: none;" />
				<view class="location" @click.stop="handleGetLocation">
					<i class="t-icon t-icon-adress"></i>
				</view>
			</view>
			<view class="title bc-musts">
				详细地址
			</view>
			<view class="input">
				<textarea :autoHeight="true" placeholder="请输入详细地址" border="bottom" v-model="params.address"
					style="background-color: #fff;"></textarea>
			</view>
			<view class="title">
				优先级
			</view>
			<view class="input">
				<input placeholder="请输入优先级" border="bottom" v-model="params.priority" style="background-color: #fff;" />
			</view>
			<view class="title">
				备注
			</view>
			<view class="input">
				<input placeholder="请输入备注" border="bottom" v-model="params.note" style="background-color: #fff;" />
			</view>
		</view>
		<bc-area :show="show" @confirm="confirm" @close="show = false"></bc-area>
		<view class="btn">
			<view class="" @click="handleCommit">
				确认
			</view>
		</view>
		<up-popup :show="showAddress" mode="bottom" @close="showAddress = false">
    		<view class="pops">
    			<view class="title">
    				点击选择地址
    			</view>
    			<view class="pops_content" v-if="popAddress.length > 0">
    				<view class="item" v-for="(item, index) in popAddress" :key="index" @click="handleClick(item)">
    					<view class="name">
    						{{item.name}}
    						<text>{{item.phone}}</text>
    					</view>
    					<view class="phone">
    						<view class="text">
    							{{item.province + item.city + item.area + item.address}}
    						</view>
    					</view>
    				</view>
    			</view>
    			<view class="pops_content" v-else>
    				<view style="text-align: center;">
    					<image  src="/static/images/status/list-null.png" mode="widthFix"></image>
    				</view>
    				<view style="text-align: center;font-size: 26rpx;">暂无引用地址...</view>
    			</view>
    		</view>
    	</up-popup>
		<bc-permission-tip :show="showTip" title="获取位置信息申请说明" content="我们将获取系统获取位置信息功能,方便快速填写收货地址"></bc-permission-tip>
	</view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import {
		userCompanyDeliverAddressCreate,
		userCompanyDeliverAddressUpdate,
		wxLocation,
		userAddressList
	} from '@/api/utils.js'

    const showTip = ref(false)
	const params = reactive({
		name: "",
		phone: "",
		province: "",
		city: "",
		district: "",
		address: "",
		longitude: "",
		latitude: "",
		status: 1,
		note: "",
		priority: 0
	})
	const show = ref(false)
	const showAddress = ref(false)
	const isEdit = ref(false)
	const defaultValue = ref([])
	const city = ref('')
	const popAddress = ref([])
	
	onLoad((options) =>{
		const pages = getCurrentPages();  // 无需import
		const page = pages[pages.length - 1];
		const eventChannel = page.getOpenerEventChannel();
		eventChannel.on('addressInfo', (res) => {
			let data = res.data
			params.id = data.id
			params.name = data.name
			params.phone = data.phone
			params.province = data.province
			params.city = data.city
			params.district = data.district
			params.address = data.address
			params.longitude = data.longitude
			params.latitude = data.latitude
			params.note = data.note
			params.priority = data.priority
			city.value = params.province + params.city + params.district
			isEdit.value = true
		})
	})
	
	const handleClick = ((res) =>{
		showAddress.value = false
		params.address = res.address ? res.address : ''
		params.province = res.province ? res.province : ''
		params.city = res.city ? res.city : ''
		params.district = res.area ? res.area : ''
		params.name = res.name ? res.name : ''
		params.phone = res.phone ? res.phone : ''
		city.value = params.province + params.city + params.district
	})
	const handleGo = (() =>{
		showAddress.value = true
		if(popAddress.value.length > 0) return
		userAddressList().then(res => {
			let arr = []
			if(res.company_address.name){
				arr.push(res.company_address)
			}
			if(res.ledger_address.name){
				arr.push(res.ledger_address)
			}
			if(res.shop_address.name){
				arr.push(res.shop_address)
			}
			popAddress.value = arr
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const handleGetLocation = (() =>{
		// 判断是否为安卓移动端
		//#ifdef APP-PLUS
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('location').then(res =>{
				if(res.data === 1){ //已有权限
					getLocationInfo()
				}
			}).catch(err =>{
				uni.$u.toast(err.data);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			getLocationInfo()
		}
		//#endif
		
		//#ifdef H5
		getLocationInfo()
		//#endif
		
	})
	
	const getLocationInfo = (() =>{
		uni.showLoading({
			title: '获取中'
		});
		uni.getLocation({
			type: 'wgs84',
			highAccuracyExpireTime: 6000,
			isHighAccuracy: true,
			success: (location) => {
				wxLocation({
					latitude: location.latitude,
					longitude: location.longitude
				}).then(res => {
					uni.hideLoading();
					params.address = res.address
					params.province = res.province
					params.city = res.city
					params.district = res.area
					city.value = params.province + params.city + params.district
					params.longitude = res.longitude
					params.latitude = res.latitude
				}).catch(err => {
					console.log(err)
					uni.hideLoading();
					uni.$u.toast('获取当前定位失败！');
				})
			},
			fail(err) {
				console.log(err, 123);
				uni.hideLoading();
				setTimeout(() => {
					uni.$u.toast('获取位置信息失败，请稍后重试')
				}, 100)
			}
		});
	})
	
	const handleCommit = (() =>{
		if (params.name.trim() == '') {
			uni.$u.toast('请输入姓名');
			return
		}
		if (params.phone.trim() == '') {
			uni.$u.toast('请输入电话');
			return
		}
		if (!/^(?:(?:\+|00)86)?1[3-9]\d{9}$/.test(params.phone)) {
			uni.$u.toast('请输入正确的手机号');
			return
		}
		if (params.province.trim() == '') {
			uni.$u.toast('请选择省市区');
			return
		}
		if (params.address.trim() == '') {
			uni.$u.toast('请输入详细地址');
			return
		}
		if (isEdit.value) {
			params.delivery_id = params.id
			userCompanyDeliverAddressUpdate(params).then(res => {
				uni.$u.toast('修改成功!');
				setTimeout(() =>{
					uni.navigateBack({
						delta:1,
						success: () => {
							uni.$emit('addAddress')
						}
					})
				},300)
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		} else {
			userCompanyDeliverAddressCreate(params).then(res => {
				uni.$u.toast('新增成功!');
				setTimeout(() =>{
					uni.navigateBack({
						delta:1,
						success: () => {
							uni.$emit('addAddress')
						}
					})
				},300)
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		}
	})
	const confirm = ((res) =>{
		params.province = res[0].name
		params.city = res[1].name
		params.district = res[2].name
		city.value = params.province + params.city + params.district
		show.value = false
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
			padding: 20rpx 40rpx 120rpx 40rpx;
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
					padding-left: 10rpx;
					
					i{
						width: 55rpx;
						height: 55rpx;
					}
				}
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

		.pops {
			padding: 20rpx 0rpx 50rpx;
			width: 100vw;
			max-height: 60vh;
			font-size: 28rpx;
			overflow-y: scroll;

			.title {
				padding: 20rpx;
				text-align: center;
			}

			.pops_content {
				padding: 20rpx;

				image {
					width: 80%;
				}

				.item {
					margin-bottom: 20rpx;
					width: 100%;

					.name {
						padding: 5rpx 20rpx;
						background-color: rgba(0, 160, 172, .5);
						font-size: 28rpx;
						color: #fff;
						border-radius: 5rpx 5rpx 0rpx 0rpx;

						text {
							margin-left: 20rpx;
							font-size: 26rpx;
						}
					}

					.phone {
						padding: 20rpx;
						display: flex;
						background-color: #f8f8f8;
						border-radius: 0rpx 0rpx 10rpx 10rpx;
						font-size: 26rpx;

						.text {
							flex: 1;
						}

						.btn {
							display: flex;

							view {
								padding: 0rpx 20rpx 0rpx 0rpx;
							}

							.check {
								image {
									width: 40rpx;
									height: 40rpx;
								}
							}
						}
					}
				}
			}
		}
	}
</style>