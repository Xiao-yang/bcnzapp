<template>
    <view class='box'>
        <bc-title title="经销商名录" :border="false"></bc-title>
		<view class="search">
			<view class="item">
				<up-search placeholder="经销商名称" v-model="params.search_data" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			</view>
		</view>
		<view class="tabs">
			<up-dropdown active-color="#00a0ac" height="70rpx" duration="0" ref="uDropdownRef">
				<up-dropdown-item :title="title1">
					<view class="slot-content">
						<scroll-view
						    scroll-y="true"
							class="left"
						    style="height: 35vh;">
							<view :class="['left_item', index1 === index ? 'active' : '']" v-for="(item, index) in option1" :key="item.code" @click="handleChange1(item, index)">
								{{item.name}}
							</view>
						</scroll-view>
						<scroll-view
						    v-if="option1.length > 0"
						    scroll-y="true"
							class="right"
						    style="height: 35vh;">
							<view :class="['right_item', index2 === index ? 'active' : '']" v-for="(item, index) in option1[index1].children" :key="item.code" @click="handleChange2(item, index)">
								{{item.name}}
							</view>
						</scroll-view>
					</view>
					<view class="slot-btns">
						<view class="" @click="handleClear">
							重置
						</view>
						<view class="" @click="handleCommit">
							确定
						</view>
					</view>
				</up-dropdown-item>
				<up-dropdown-item :title="title2">
					<view class="slot-content">
						<scroll-view
						    v-if="option1.length > 0"
						    scroll-y="true"
							class="sort"
						    style="height: 35vh;">
							<view :class="['sort_item', index3 === index ? 'active' : '']" v-for="(item, index) in option2" :key="item.value" @click="handleChange3(item, index)">
								{{item.label}}
							</view>
						</scroll-view>
					</view>
					<view class="slot-btns">
						<view class="" @click="handleClear">
							重置
						</view>
						<view class="" @click="handleCommit">
							确定
						</view>
					</view>
				</up-dropdown-item>
			</up-dropdown>
		</view>
		<view class="content">
			<scroll-view 
			    @scrolltolower="handleLoad"
			    scroll-y="true"
				class="list"
			    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 160rpx)`}">
				<view class="item" v-for="(item, index) in dealerList" :key="item.id">
					<view class="title">
						<text class="bc-line-2">{{item.units}}</text>
					</view>
					<view class="info">
						<view class="img">
							<bc-image :src="item.goods_image" width="80" height="80" radius="10" errorImage="/static/status/np-friend.png"></bc-image>
						</view>
						<view class="info_content">
							<view class="info_item">
								<view>店铺地址：</view>
								<view>{{item.address}}</view>
							</view>
							<view class="info_item">
								<view>经营范围：</view>
								<view>{{item.the_main}}</view>
							</view>
						</view>
					</view>
					<view class="btns">
						<view @click="handleCall(item.mobile)">
							电话联系
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor=""></bc-loadmore>
			</scroll-view>
		</view>
    </view>
</template>

<script setup>
	import { getNewAllAddress, dealer } from '@/api/utils.js'
	
    const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const dealerList = ref([])
	const params = reactive({
		city_code: "",
		page: 1,
		size: 20,
		the_main: "",
		search_data: "",
		role_template : 7
	})
	const uDropdownRef = ref(null)
	const option1 = ref([])
	const option2 = ref([
		{ label: '农药', value: 0 },
		{ label: '肥料', value: 1 },  
		{ label: '配套设备', value: 2 },
		{ label: '农具', value: 3 },
		{ label: '农机', value: 4 },
		{ label: '种子', value: 5 },
	])
	const index1 = ref(0)
	const index2 = ref(0)
	const index3 = ref(-1)
	const cityCode = ref({})
	const title1 = ref('选择城市')
	const title2 = ref('经营类目')
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		getDealerList()
		getAddress()
	})
	
	const handleSearch = (() =>{
		dealerList.value = []
		params.page = 1
		getDealerList()
	})
	
	const handleChange1 = ((e, i) =>{
		index1.value = i
		index2.value = 0
		cityCode.value = e.children[0]
	})
	
	const handleChange2 = ((e, i) =>{
		index2.value = i
		cityCode.value = e
	})
	
	const handleChange3 = ((e, i) =>{
		index3.value = i
	})
	
	const handleCall = ((e) =>{
		if(!e){
			uni.$u.toast('找不到该经销商号码');
			return
		}
		uni.makePhoneCall({
			phoneNumber: e
		})
	})
	
	const handleClear = (() =>{
		uDropdownRef.value.close();
		params.city_code = ''
		params.the_main = ''
		params.page = 1
		dealerList.value = []
		index3.value = -1
		cityCode.value = {}
		title1.value = '选择城市'
		title2.value = '经营类目'
		getDealerList()
	})
	
	const handleCommit = (() =>{
		uDropdownRef.value.close();
		params.city_code = cityCode.value.code
		params.the_main = index3.value === -1 ? '' : option2.value[index3.value].label
		params.page = 1
		dealerList.value = []
		title1.value = cityCode.value.name ? cityCode.value.name : '选择城市'
		title2.value = index3.value === -1 ? '经营类目' : option2.value[index3.value].label
		getDealerList()
	})
	
	// 获取数据
	const getDealerList = (() => {
		loadStatus.value = 'loading'
		dealer(params).then(res => {
			if (params.page == 1) {
				dealerList.value = res.list
			} else {
				dealerList.value = [...dealerList.value, ...res.list]
			}
			if (dealerList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === dealerList.value.length) {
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
			getDealerList()
		}, 100);
	})
	
	const getAddress = (() =>{
		getNewAllAddress({region_level: "2"}).then(res => {
			option1.value = res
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
		
		.search{
			padding: 0rpx 20rpx;
			display: flex;
			align-items: center;
			width: 100%;
			height: 90rpx;
			background-color: #fff;
			.item{
				flex: 1;
			}
			.btn{
				margin-right: 20rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				padding: 5rpx 20rpx;
				color: #757575;
				font-size: 26rpx;
				border: 1rpx solid #d5d5d5;
				box-shadow: 6rpx 6rpx 3rpx #e8e8e8;
				border-radius: 10rpx;
			}
		}
		.tabs{
			height: 70rpx;
			background-color: #fff;
			border-bottom: 1rpx solid #f0f3f8;
			.slot-content{
				display: flex;
				width: 100%;
				background-color: #fff;
				font-size: 28rpx;
				.left{
					width: 30%;
					height: 35vh;
					background-color: #f7f8fa;
					.left_item{
						display: flex;
						align-items: center;
						justify-content: center;
						width: 100%;
						height: 79rpx;
					}
					
				}
				.right{
					width: 70%;
					height: 35vh;
					.right_item{
						padding: 0rpx 20rpx;
						display: flex;
						align-items: center;
						justify-content: flex-start;
						width: 100%;
						height: 79rpx;
					}
				}
				.sort{
					width: 100%;
					.sort_item{
						padding: 0rpx 20rpx;
						display: flex;
						align-items: center;
						justify-content: flex-start;
						width: 100%;
						height: 79rpx;
					}
				}
				.active{
					color: $theme-color;
					background-color: #fff;
				}
			}
			.slot-btns{
				display: flex;
				align-items: center;
				view{
					display: flex;
					align-items: center;
					justify-content: center;
					width: 50%;
					height: 90rpx;
					background-color: #00a0ac;
					color: #fff;
					font-size: 28rpx;
				}
				view:nth-child(1){
					background-color: #d2eff1;
					color: $theme-color;
				}
			}
		}
		.content{
			width: 100%;
			.list{
				padding: 0rpx 20rpx;
				box-sizing: border-box;
				.item {
					margin-top: 15rpx;
					padding: 20rpx;
					color: #333;
					background-color: #fff;
					border-radius: 20rpx;
					.title{
						display: flex;
						justify-content: space-between;
						align-items: center;
						margin-bottom: 15rpx;
						font-size: 28rpx;
						padding-bottom: 10rpx;
						border-bottom: 1rpx solid #f8f8f8;
						text{
							flex: 1;
						}
						view{
							margin-left: 50rpx;
							display: flex;
							align-items: center;
							font-size: 26rpx;
							color: #92959b;
						}
					}
								
					.info {
						padding: 0rpx 10rpx;
						display: flex;
						
						width: 100%;
						font-size: 26rpx;
						color: #92959b;
						
						.info_content{
							margin-left: 20rpx;
							flex: 1;
							.info_item{
								margin-bottom: 5rpx;
								display: flex;
								width: 100%;
								view:nth-child(1){
								}
								view:nth-child(2){
									flex: 1;
									color: #333;
								}
							}
						}
					}
					.btns{
						display: flex;
						align-items: center;
						justify-content: flex-end;
						width: 100%;
						view{
							margin-left: 20rpx;
							padding: 10rpx 25rpx;
							font-size: 26rpx;
							color: #fff;
							border-radius: 5rpx;
							background-color: #00a0ac;
						}
					}
				}
			}
		}
		.pop{
			padding: 60rpx 40rpx 20rpx;
			width: 80vw;
			background-color: #fff;
			.cell{
				margin-bottom: 20rpx;
				display: flex;
				font-size: 28rpx;
				.title{
					color: #333;
				}
				.text{
					flex: 1;
					color: #666;
					textarea{
						padding: 2rpx 0rpx 10rpx;
						width: 100%;
						font-size: 28rpx;
						border-bottom: 1rpx solid #e8e8e8;
					}
				}
			}
			.btn{
				margin-top: 50rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				width: 100%;
				height: 70rpx;
				font-size: 28rpx;
				color: #fff;
				background-color: $theme-color;
				border-radius: 10rpx;
			}
		}
	}
</style>