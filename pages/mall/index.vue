<template>
	<view class="box">
		<bc-title title="商城" :border="false" :showBack="false" bgColor="#00a0ac" titleColor="#fff"></bc-title>
		<view class="swiper">
			<view class="img" @click="handleGoVideo">
				<image src="https://static.suzi.com.cn/files/206227fbd4544198a0ecde2cdb8d2d5e.png?x-image-process=style/gnsl8" mode=""></image>
			</view>
		</view>
		<view class="content" :style="{height: `calc(100vh - ${statusBarHeight + 44}px)`}">
			<view class="search">
				<up-search bgColor="#fff" placeholder="商品名称" :showAction="false" v-model="params.keyword" height="35px" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
				<!-- <up-icon style="margin-left: 10rpx;" name="shopping-cart" color="#fff" size="55rpx" v-if="identity === 1" @click="handleGoCart"></up-icon> -->
			</view>
			<view class="product">
				<view class="left" :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 50px)`}">
					<view class="left_tab">
						<view>
							品类
						</view>
					</view>
					<view class="left_class" :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 50px - 70rpx)`}">
						<view :class="['left_item', classifyIndex === index ? 'left_active' : '']" v-for="(item, index) in classifyList" :key="item.id" @click="handleClickClassify(item, index)">
							{{item}}
						</view>
					</view>
				</view>
				<view class="right" :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 50px)`}">
					<view class="right_tab">
						<view :class="[classIndex === 0 ? 'tab_active' : '']" @click="handleChangeClass(0)">
							商品
						</view>
						<!-- <view :class="[classIndex === 1 ? 'tab_active' : '']" @click="handleChangeClass(1)">
							厂商
						</view> -->
					</view>
					<scroll-view
					    @scrolltolower="handleLoad"
					    scroll-y="true"
						class="right_product"
					    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 50px - 70rpx)`, width: '70vw', 'box-sizing': 'border-box'}">
						<view class="right_item" v-for="(item, index) in myGoodsList" :key="item.goods_id" @click="handleGo(item)">
							<view class="info">
								<view class="img">
									<bc-image :src="item.goods_image" width="140" height="140" radius="0"></bc-image>
								</view>
								<view class="info_content">
									<view class="name">
										{{item.goods_name}}
									</view>
									<view class="unit" v-if="item.goods_unit">
										{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}
									</view>
									<view class="price" v-if="identity === 1">
										<text class="icon">￥</text>{{item.goods_sale_price}}
									</view>
									<view class="price" v-else>
										<view class="">
											<text class="icon">￥</text>{{item.goods_web_price}} <text style="margin-left: 2rpx;font-size: 22rpx;color: #666;">( 宝乡通价 )</text>
										</view>
										<view class="">
											<text class="icon">￥</text>{{item.vip_price}} <text style="margin-left: 2rpx;font-size: 22rpx;color: #666;">( VIP价 )</text>
										</view>
										<!-- <view class="">
											<text class="icon">￥</text>{{item.goods_sale_price}} <text style="margin-left: 2rpx;font-size: 22rpx;color: #666;">( 宝秤农资价 )</text>
										</view> -->
									</view>
								</view>
							</view>
						</view>
						<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#fff"></bc-loadmore>
					</scroll-view>
				</view>
			</view>
		</view>
		<bc-permission-tip :show="showTip" title="获取位置信息申请说明" content="我们将获取系统获取位置信息功能,用于搜索客户所在区域对应的销售商品"></bc-permission-tip>
	</view>
</template>

<script setup>
	import { requestAndroidPermission } from '@/utils/permission.js'
	import {
		loginStore
	} from '@/store/login.js'
	import { chatStore } from '@/store/chat.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo,
		identity,
		companyInfo
	} = storeToRefs(loginInfo)
	const chatInfo = chatStore()
	import {
		wxLocation,
		userCompanyDeliverAddressList
	} from '@/api/utils.js'
	import {
		mallCategoryList,
		employeeGoodsLibraryList
	} from '@/api/home.js' 
	import {
		merchantMyGoodsList,
	} from '@/api/customer.js' 
	import { userSearch } from '@/api/chat.js'
	
    const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const myGoodsList = ref([])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		category_name: "",
		role_template : 7
	})
	const classifyList = ref(['全部'])
	const classifyIndex = ref(0)
	const tabList = ref([
		{ name: '建议零售价' },
		{ name: 'VIP批发价' }
	])
	const showTip = ref(false)
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		
		if(identity.value === 1){ // 判断 0企业身份还是 1客户身份
		    params.company_id = companyInfo.value.company
		    params.customer_id = ""
			params.employee_id = ""
			getMallCategoryList(companyInfo.value.company)
		}else{
			params.show_in_shop = 1
			params.goods_status = 1
			params.company_id = userInfo.value.user_company_id
			getMallCategoryList(userInfo.value.user_company_id)
		}
		// 判断用户身份，企业身份展示我的店页面
		uni.setTabBarItem({
		    index: 0,
			visible: (identity.value === 1 || identity.value === 2) ? false : true
		})
		uni.setTabBarItem({
		    index: 1,
			visible: identity.value === 2 ? false : true
		})
		uni.setTabBarItem({
		    index: 2,
			visible: identity.value === 2 ? false : true
		})
	})
	
	onShow(() =>{
		if(!isLogin.value){
			uni.redirectTo({
				url: "/pages/login/phoneLogin"
			})
		}else{
			// 设置消息角标
			chatInfo.setTabBadges()
		}
	})
	
	const handleGo = ((item) =>{
		uni.navigateTo({
			url: "/pages/goods/goodsDetail?id=" + (identity.value === 1 ? item.goods_id : item.id)
		})
	})
	
	const handleGoVideo = (() =>{
		uni.navigateTo({
			url: "/pages/mall/shortVideo/index"
		})
	})
	
	const handleGoCart = (() =>{
		uni.navigateTo({
			url: "/pages/goods/cart"
		})
	})
	
	const handleScan = (() =>{
		uni.scanCode({
			onlyFromCamera: true,
			success: (res) => {
				if(!res.result){
					uni.$u.toast("扫码失败，请重试");
					return
				}
				userSearch({
		            desc: "yes",
		            order_by: "id",
		            page: 1,
		            size: 20,
		            keyword: res.result
		        }).then((res) => {
					if(res.list <= 0){
						uni.$u.toast('暂无用户数据');
						return
					}
					if(res.list[0].is_friend){
						let obj = res.list[0]
						uni.navigateTo({
							url:'/pages/chat/friend/friendInfo',//跳转的页面
							success: (res) => {
							    res.eventChannel.emit('friendInfo', {
									data: obj
								})
							}
						})
					}else{
						let obj1 = {
							nick_name: res.list[0].nick_name,
							phone: res.list[0].phone,
							image: res.list[0].company.image,
							user_id: res.list[0].user
						}
						uni.navigateTo({
							url: "/pages/chat/friend/newFriendInfo?info=" + encodeURIComponent(JSON.stringify(obj1))
						})
					}
		        }).catch(err =>{
		        	uni.$u.toast(err.msg);
		        })
			}
		});
	})
	
	const handleSearch = (() =>{
		myGoodsList.value = []
		params.page = 1
		getMyGoodsList()
	})
	
	const handleClickClassify = ((item, index) =>{
		if(item === '全部'){
			params.category_name = ''
		}else{
			params.category_name = item
		}
		classifyIndex.value = index
		params.page = 1
		myGoodsList.value = []
		getMyGoodsList()
	})
	
	// 获取数据
	const getMyGoodsList = ((i) => {
		loadStatus.value = 'loading'
		if(identity.value === 1){
			if(i){
				handelGetAddress()
			}else{
				getEmployeeGoodsLibraryList()
			}
		}else{
			merchantMyGoodsList(params).then(res => {
				if (params.page == 1) {
					myGoodsList.value = res.list
				} else {
					myGoodsList.value = [...myGoodsList.value, ...res.list]
				}
				if (myGoodsList.value.length === 0) {
					loadStatus.value = 'empty';
				} else if (res.list.length < params.size) {
					loadStatus.value = 'nomore';
				} else if (res.count === myGoodsList.value.length) {
					loadStatus.value = 'nomore';
				} else {
					loadStatus.value = 'loadmore';
				}
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		}
	})
	
	const handelGetAddress = (() =>{
		userCompanyDeliverAddressList({
			desc: "123",
			order_by: "priority",
			page: 1,
			size: 1,
			status: 1,
			keyword: ""
		}).then(res => {
			if(res.list.length > 0){
				params.province = res.list[0].province ? res.list[0].province : ''
				params.city = res.list[0].city ? res.list[0].city : ''
				params.district = res.list[0].district ? res.list[0].district : ''
				
				getEmployeeGoodsLibraryList()
			}else{
				handleGetLocationAddress()
			}
		}).catch(err => {
			handleGetLocationAddress()
		})
	})
	
	const handleGetLocationAddress = (() =>{
		// 判断是否为安卓移动端
		//#ifdef APP-PLUS
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('location').then(res =>{
				if(res.data === 1){ //已有权限
					getLocationInfo()
				}else{
					getEmployeeGoodsLibraryList()
				}
			}).catch(err =>{
				getEmployeeGoodsLibraryList()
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
					params.province = res.province
					params.city = res.city
					params.district = res.area
					
					getEmployeeGoodsLibraryList()
				}).catch(err => {
					console.log(err)
					uni.hideLoading();
					uni.$u.toast('获取当前定位失败！');
					getEmployeeGoodsLibraryList()
				})
			},
			fail(err) {
				console.log(err, 123);
				uni.hideLoading();
				setTimeout(() => {
					uni.$u.toast('获取位置信息失败，请稍后重试')
				}, 100)
				getEmployeeGoodsLibraryList()
			}
		});
	})
	
	const getEmployeeGoodsLibraryList = (() =>{
		console.log(params);
		employeeGoodsLibraryList(params).then(res => {
			if (params.page == 1) {
				myGoodsList.value = res.list
			} else {
				myGoodsList.value = [...myGoodsList.value, ...res.list]
			}
			if (myGoodsList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === myGoodsList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleLoad = (() => {
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getMyGoodsList()
		}, 100);
	})
	
	const getMallCategoryList = ((id) =>{
		if(!id) return
		mallCategoryList({
			company_id: id
		}).then(res => {
			classifyList.value = [...classifyList.value, ...res]
			getMyGoodsList(1)
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f3f4f6;
	}
</style>
<style lang='scss' scoped>
    .box{
		width: 100%;
		font-size: 28rpx;
		
		
		.swiper{
			width: 100%;
			height: 300rpx;
			.img{
				width: 100%;
				height: 300rpx;
				image{
					width: 100%;
					height: 300rpx;
				}
			}
		}
		
		.content{
			background-color: #fff;
			.search {
				padding: 10rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 50px;
				background-color: #00a0ac;
				color: #fff;
				z-index: 9;
			}
		    .product{
				display: flex;
				.left{
					width: 25vw;
					background-color: #f3f4f6;
					
					.left_tab{
						width: 100%;
						height: 70rpx;
						text-align: center;
						line-height: 70rpx;
						border-bottom: 1rpx solid #f0f3f8;
						background-color: #fff;
						font-size: 28rpx;
					}
					.left_class{
						overflow-y: scroll;
						.left_item{
							padding: 45rpx 10rpx;
							width: 100%;
							text-align: center;
							font-size: 27rpx;
						}
						.left_active{
							color: #00a0ac;
							background-color: #fff;
						}
					}
				}
				.right{
					width: 75vw;
					.right_tab{
						display: flex;
						align-items: center;
						width: 100%;
						height: 70rpx;
						border-bottom: 1rpx solid #f0f3f8;
						font-size: 28rpx;
						view{
							width: 100%;
							text-align: center;
							line-height: 70rpx;
						}
						.tab_active{
							color: #00a0ac;
						}
					}
					.right_product{
						padding: 0rpx 20rpx;
						width: 70vw;
						.right_item{
							padding: 20rpx 0rpx 10rpx;
							border-bottom: 1rpx solid #f3f4f6;
							.info{
								display: flex;
								.img{
									margin-right: 15rpx;
								}
								.info_content{
									.name{
										font-size: 28rpx;
									}
									.unit{
										display: inline-block;
										padding: 2rpx 10rpx;
										font-size: 24rpx;
										background-color: #f3f4f6;
										color: #666;
									}
									.price{
										font-size: 34rpx;
										color: orangered;
										.icon{
											font-size: 25rpx;
										}
									}
								}
							}
							.btn{
								padding: 0rpx 10rpx;
								display: flex;
								justify-content: flex-end;
								view{
									padding-left: 20rpx;
								}
							}
						}
					}
				}
			}
		}
	}
</style>