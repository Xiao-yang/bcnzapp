<template>
    <view class="box">
    	<view class="header" :style="{background: isTitleSticky ? '#fff' :  'transparent'}">
    		<view class="" style="width: 100%;" :style="{height:statusBarHeight + 'px'}"></view>
    		<view class="header_content">
    			<view class="header_back" @click="goBack()">
    				<up-icon name="arrow-left" color="#606266" size="36rpx"></up-icon>
    			</view>
    			<view class="header_title" v-show="isTitleSticky">
    				商品详情
    			</view>
    		</view>
    	</view>
    	<view class="banner">
    		<swiper v-if="swiperList && swiperList.length > 0" 
    		    @change="handleChange" 
    		    style="width: 100%;height: 748rpx;"
    			:indicator-dots="true"
    			indicator-color="rgba(255, 255, 255, .3)"
    			indicator-active-color="#fff">
    		    <swiper-item v-for="(item, index) in swiperList" :key="index" class="spitem">
    			    <image @click="handlePreview" :src="handleDetailImgUrl(item.url)" mode="aspectFill"></image>
    		    </swiper-item>
    		</swiper>
    		<image v-else src="/static/status/noimg.png" mode="aspectFill" style="width: 100%;height: 748rpx;"></image>
    	</view>
    	<view class="goods_info">
    		<view class="goods_price" v-if="loginInfo.identity === 1">
    			<text>￥</text><text>{{goodsData.goods_sale_price}}</text>
    		</view>
			<view class="goods_price" v-else>
				<view class="">
					<text>￥</text>
					<text>{{goodsData.goods_web_price}}</text>
					<text style="margin-left: 2rpx;font-size: 30rpx;color: #666;">(宝乡通价)</text>
				</view>
				<view class="">
					<text>￥</text>
					<text>{{goodsData.vip_price}}</text>
					<text style="margin-left: 2rpx;font-size: 30rpx;color: #666;">(VIP价)</text>
				</view>
				<!-- <view class="">
					<text>￥</text>
					<text>{{goodsData.goods_sale_price}}</text>
					<text style="margin-left: 2rpx;font-size: 30rpx;color: #666;">(宝秤农资价)</text>
				</view> -->
			</view>
    		<view class="goods_name">
    			<view class="text">{{goodsData.goods_name}}</view>
    			<view class="text">
    				规格: {{goodsData.goods_unit + (goodsData.goods_unit_name && goodsData.goods_unit_name.length > 2 ? goodsData.goods_unit_name.slice(0,goodsData.goods_unit_name.indexOf('/')) : '') + ' x ' + (goodsData.goods_unit_scale + goodsData.goods_spec)}}
    			</view>
    		</view>
    	</view>
		<view class="unit" v-if="companyId && specList.length > 0">
			<view class="unit_title">
				多规格商品
			</view>
			<view class="unit_item">
				<checkbox-group @change="checkboxChange">
					<view class="item" v-for="(item, index) in specList" :key="item.goods_id" @click="handleChangeSpec(item)">
						<view :class="['name', index === specIndex ? 'active' : '']">
							{{item.spec_name}}
						</view>
						<checkbox iconColor="#ff4500" :value="item.goods_id"></checkbox>
					</view>
				</checkbox-group>
			</view>
		</view>
		<view class="cell">
			<view class="img">
				<bc-image :src="handleImgUrl(goodsData.logo)" width="70rpx" height="70rpx"></bc-image>
				<text class="bc-line-2">{{goodsData.company_name}}</text>
			</view>
		</view>
		<view class="detail" v-if="companyId">
			<up-collapse>
			    <up-collapse-item
			      title="商品详情"
			      name="Docs guide"
			    >
				    <view class="detail_image">
				    	<view class="detail_title">
				    		<mp-html :content="goodsInfo" />
				    	</view>
				    	<view class="img" v-for="(item,index) in goodsData.goods_image_list" :key="index">
				    		<image :src="handleDetailImgUrl(item)" mode="widthFix"></image>
				    	</view>
				    </view>
			    </up-collapse-item>
			  </up-collapse>
		</view>
    	<view class="detail" v-else>
    		<view class="title">
    			商品详情
    		</view>
    		<view class="detail_image" :style="{padding: '0rpx 20rpx' ,paddingBottom: loginInfo.identity === 1 ? '120rpx' : ''}">
    			<view class="detail_title">
    				<mp-html :content="goodsInfo" />
    			</view>
    			<view class="img" v-for="(item,index) in goodsData.goods_image_list" :key="index">
    				<image :src="handleDetailImgUrl(item)" mode="widthFix"></image>
    			</view>
    		</view>
    	</view>
    	<view :style="{'height': `120rpx`,'width': '100%','background-color': '#f3f4f6'}" v-if="companyId"></view>
		<view class="btns" v-if="companyId">
			<view class="" @click="handleAdd">
				添加至我的商品
			</view>
		</view>
		<view class="carts" v-if="loginInfo.identity === 1">
			<view class="goods-carts">
				<view class="nav">
					<!-- <view class="nav_left">
						<view class="icon" @click="handleGoCart">
							<u-icon name="shopping-cart" color="#8b8c8c" size="40rpx"></u-icon>
							<text>购物车</text>
							<view class="num">
								{{cartCount}}
							</view>
						</view>
					</view> -->
					<view class="nav_right">
						<!-- <view class="cart" @click="handleAddCart">
							加入购物车
						</view> -->
						<view class="pay" @click="handlePay">
							立即购买
						</view>
					</view>
				</view>
			</view>
		</view>
    </view>
</template>

<script setup>
	import { handleDetailImgUrl, handleImgUrl, pageSkipCheck } from '@/utils/tools.js'
	import { goodsDetail, mallPesticideCertTagInfo, goodsSpecList, mallGoodsSpec } from '@/api/home.js'
	import {
		merchantEmployeeGoodsCreate,
		merchantEmployeeGoodsCreateBatch
	} from '@/api/customer.js'
	import {
		mallCartAdd,
		mallCartList
	} from '@/api/home.js' 
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const { isLogin } = storeToRefs(loginInfo)
	const isTitleSticky = ref(false)
	const statusBarHeight = ref(0)
	const swiperList = ref([])
	const goodsNumber = ref(1)
	const goodsId = ref('')
	const companyId = ref('')
	const goodsData = ref({})
	const showPopup = ref(false)
	const goodsInfo = ref('')
	const cartCount = ref('')
	const specList = ref([])
	const specIndex = ref(0)
	const checkData = ref([])
	
    onLoad((options) =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		goodsId.value = options.id
		if(options.companyId){
			companyId.value = options.companyId
		}
		getGoodsDetail(options.id)
	})
	
	onShow(() =>{
		if(loginInfo.identity === 1){ // 客户身份
			getMallCartList()
		}
	})
	
	onPageScroll((e) =>{
		if (e.scrollTop > 60) {
			isTitleSticky.value = true;
		} else {
			isTitleSticky.value = false;
		}
	})
	
	const handleGoCart = (() =>{
		uni.navigateTo({
			url: "/pages/goods/cart"
		})
	})
	
	const handleAddCart = (() =>{
		const cartData = {
			shop_id: goodsData.value.shop_id,
			goods_id: goodsData.value.goods_id,
			count: 1,
			note: ""
		}
		mallCartAdd(cartData).then(res => {
			getMallCartList()
			uni.showToast({
				title: '已加入购物车',
				icon: 'success',
				duration: 2000,
			})
		}).catch(err => {
			uni.showToast({
				title: '加入失败',
				icon: 'error',
				duration: 2000,
			})
		})
	})
	
	const handlePay = (() =>{
		uni.$u.toast('请联系业务员购买宝乡通设备后即可购买该商品');
	})
	
	const checkboxChange = ((e) =>{
		checkData.value = e.detail.value
	})
	
	const handleAdd = (() =>{
		if(pageSkipCheck('从商品库导入', 'btn', '导入商品')){
			if(specList.value.length > 0){
				if(checkData.value.length <= 0){
					uni.$u.toast('请选择商品规格');
					return
				}
				merchantEmployeeGoodsCreateBatch({
					employee_id: companyId.value,
					goods_id_list: checkData.value,
					is_default: 1,
					role_template : 7
				}).then(res => {
					uni.$u.toast('商品添加成功');
				}).catch(err => {
					uni.$u.toast(err.msg);
				})
			}else{
				merchantEmployeeGoodsCreate({
					employee_id: companyId.value,
					goods_id: goodsId.value,
					is_default: 1,
					role_template : 7
				}).then(res => {
					uni.$u.toast('商品添加成功');
				}).catch(err => {
					uni.$u.toast(err.msg);
				})
			}
		}
	})
	
	const handleChange = ((item) =>{
		let currentId = 'myVideo' + item.detail.current;
		swiperList.value.forEach((item, index) => {
		 	let temp = 'myVideo' + index
		 	if (temp !== currentId) {
		 		uni.createVideoContext(temp).pause();
		 	}
		})
	})
	const handlePreview = (() =>{
		uni.previewImage({
		    urls: goodsData.value.goods_image_list
		})
	})
	
	const goBack = (() =>{
		uni.navigateBack()
	})
	
	// 获取详情
	const getGoodsDetail = ((id) =>{
		goodsDetail({
			pick_id: '',
			goods_id: id
		}).then(res => {
			goodsData.value = res
			let newArr2 = []
			goodsData.value.goods_image_list.forEach(item => {
				newArr2.push({
					url: item,
					type: 'image'
				})
			})
			swiperList.value = newArr2
			goodsId.value = goodsData.value.goods_id
			if(companyId.value){
				getGoodsSpecList(goodsData.value.goods_id)
			}
			getMallPesticideCertTagInfo()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	// 获取富文本详情
	const getMallPesticideCertTagInfo = (() =>{
		let id = goodsData.value.pesticide_cert_info ? goodsData.value.pesticide_cert_info.cert_id : ''
		if(id){
			mallPesticideCertTagInfo({
				pesticide_cert_id: id
			}).then(res => {
				goodsInfo.value = res.html
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		}
	})
	
	const handleChangeSpec = ((item) =>{
		if(!item.goods_id || item.goods_id == goodsId.value) return
		getGoodsDetail(item.goods_id)
	})
	
	const getGoodsSpecList = ((id) =>{
		mallGoodsSpec({
			goods_id: id
		}).then(res => {
			if(res.main_goods_id){
				specList.value = res.goods_list ? res.goods_list : []
				specList.value.unshift({goods_id: res.main_goods_id, spec_name: res.spec_name})
				specIndex.value = specList.value.findIndex(item => item.goods_id == goodsId.value)
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	// 获取购物车列表
	const getMallCartList = (() =>{
		mallCartList().then(res => {
			cartCount.value = res.count ? res.count : 0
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
    .box {
    	position: relative;
    	font-size: 28rpx;
		
		.header{
			position: fixed;
			left: 0;
			top: 0;
			width: 100%;
			z-index: 9;
			.header_content{
				position: relative;
				padding: 5rpx 20rpx ;
				width: 100%;
				height: 44px;
				.header_back{
					position: absolute;
					left: 20rpx;
					top: 50%;
					transform: translate(0, -50%);
					padding-left: 5rpx;
					display: flex;
					align-items: center;
					width: 50rpx;
					height: 50rpx;
					background-color: rgba(254, 254, 254, 0.5);
					border-radius: 50%;
				}
				.header_title{
					display: flex;
					align-items: center;
					justify-content: center;
					width: 100%;
					height: 100%;
				}
			}
		}
    
    	.banner {
			background-color: #fff;
    		.spitem{
    			width: 100%;
    			height: 100%;
    			video{
    				width: 100%;
    				height: 100%;
    			}
    			image{
    				width: 100%;
    				height: 100%;
    			}
    		}
    	}
    
    	.goods_info{
			padding: 20rpx 30rpx;
			background-color: #fff;
			.goods_price{
				color: #FA5B07;
				font-size: 50rpx;
				text:nth-child(1){
					font-size: 30rpx;
				}
			}
			.goods_name{
				.text:nth-child(1){
					margin: 10rpx 0rpx;
					font-size: 32rpx;
					color: #333;
				}
				.text:nth-child(2){
					font-size: 26rpx;
					color: #666;
				}
			}
		}
    
    	.cell {
			margin-top: 10rpx;
			padding: 0rpx 20rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;
    		width: 100%;
			height: 110rpx;
    		background-color: #fff;
			.text{
				font-size: 32rpx;
			}
			.img{
				padding-right: 20rpx;
				display: flex;
				align-items: center;
				flex: 1;
				image{
					width: 80rpx;
					height: 80rpx;
				}
				text{
					margin-left: 15rpx;
					font-size: 32rpx;
					flex: 1;
				}
			}
			.btn{
				padding: 10rpx 30rpx;
				font-size: 26rpx;
				color: #FA5B07;
				border: 1rpx solid #FA5B07;
				border-radius: 20rpx;
			}
    	}
		
    	.detail {
    		background-color: #fff;
    
    		.title {
    			padding: 30rpx 25rpx 7rpx 25rpx;
    			font-size: 30rpx;
    			font-family: PingFang SC, PingFang SC-Medium;
    			font-weight: 600;
    			text-align: LEFT;
    			color: #202122;
    			box-sizing: border-box;
    		}
    
    		.detail_image_no {
    			padding: 40rpx 250rpx 200rpx 250rpx;
    			width: 100%;
    			box-sizing: border-box;
    			text-align: center;
    
    			image {
    				width: 250rpx;
    				height: 250rpx;
    			}
    
    			text {
    				font-size: 26rpx;
    				font-family: PingFang SC, PingFang SC-Medium;
    				font-weight: 500;
    				text-align: LEFT;
    				color: #808388;
    			}
    		}
    
    		.detail_image {
    			box-sizing: border-box;
    
    			.detail_title {
    				margin-bottom: 15rpx;
    				font-size: 26rpx;
    				font-family: PingFang SC, PingFang SC-Medium;
    				font-weight: 500;
    				text-align: LEFT;
    				color: #515256;
    			}
    
    			.img {
    				width: 100%;
    
    				image {
    					width: 100%;
    				}
    			}
    			.detail_item{
    				margin-top: 20rpx;
    				width: 100%;
    				.detail_item_title{
    					margin-bottom: 15rpx;
    					display: flex;
    					// align-items: center;
    					justify-content: space-between;
    					font-size: 26rpx;
    					view:nth-child(1){
    						// width: 260rpx;
    					}
    					view:nth-child(2){
    						flex: 1;
    					}
    				}
    				.table{
    					margin-bottom: 20rpx;
    					::v-deep .uni-table{
    						width: 100% !important;
    						min-width: calc(100vw - 55rpx)!important;
    						.uni-table-tr{
    							width: 100% !important;
    						}
    					}
    					::v-deep .uni-table-scroll{
    						width: 100% !important;
    						overflow-x: none;
    					}
    					
    					::v-deep .uni-table-tr{
    						width: 100% !important;
    					}
    					::v-deep .uni-table-th{
    						width: 15% !important;
    					}
    				}
    			}
    		}
    	}
    
		.btns {
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			height: 110rpx;
			background-color: #fff;
			border-top: 1rpx solid #f8f8f8;

			view {
				margin: 0 auto;
				display: flex;
				align-items: center;
				justify-content: center;
				margin-top: 15rpx;
				width: 90%;
				height: 80rpx;
				background-color: #ff5301;
				color: #fff;
				font-size: 28rpx;
			}
		}
		
		.unit{
			margin: 20rpx 0rpx;
			padding: 20rpx;
			background-color: #fff;
			font-size: 26rpx;
			.unit_title{
				padding: 0rpx 10rpx;
				margin-bottom: 15rpx;
			}
			.unit_item{
				.item{
					padding-left: 20rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					.name{
						display: inline-block;
						padding: 8rpx 16rpx;
						margin: 8rpx 16rpx 8rpx 0;
						border: 1rpx solid #999;
						border-radius: 5rpx;
					}
					.active {
						border: 1rpx solid #fe5200;
						color: #fe5200;
						background: #ffffff;
					}
				}
			}
		}
		.goods-carts {
			/* #ifndef APP-NVUE */
			display: flex;
			/* #endif */
			flex-direction: column;
			position: fixed;
			left: 0;
			right: 0;
			/* #ifdef H5 */
			left: var(--window-left);
			right: var(--window-right);
			/* #endif */
			bottom: 0;
			background: #fff;
			.nav{
				padding: 15rpx 25rpx;
				display: flex;
				justify-content: space-between;
				border-top: 1rpx solid #E9E9E9;
				.nav_left{
					margin-right: 40rpx;
					display: flex;
					justify-content: center;
					flex-shrink: 1;
					.icon{
						position: relative;
						display: flex;
						flex-direction: column;
						justify-content: center;
						align-items: center;
						text{
							font-size: 26rpx;
							white-space: nowrap;
						}
						.num{
							padding: 0rpx 10rpx;
							position: absolute;
							right: 10rpx;
							top: -10rpx;
							background-color: red;
							color: #fff;
							border-radius: 50%;
							font-size: 24rpx;
						}
					}
				}
				.nav_right{
					display: flex;
					flex: 1;
					view{
						padding: 20rpx 10rpx;
						width: 100%;
						color: #fff;
						text-align: center;
						background-color: #ff5301;
						border-radius: 40rpx;
					}
					/* view:nth-child(1){
						background-color: #fe9013;
						border-radius: 40rpx 0rpx 0rpx 40rpx;
					}
					view:nth-child(2){
						background-color: #ff5301;
						border-radius: 0rpx 40rpx 40rpx 0rpx;
					} */
				}
			}
		}
    }
</style>