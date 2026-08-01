<template>
	<view class='box'>
		<bc-title title="操作指引" iconName="server-man" @rightClick="handleRightClick"></bc-title>
		<view class="top">
			<image src="/static/icon/my/top.png" mode="widthFix"></image>
		</view>
		<view class="content">
			<view class="bottom">
				<view :class="['tab', isFixed ? 'fixed' : '']" :style="{top: isFixed ? ((statusBarHeight + 44) + 'px') : '', 'border-bottom': tabList.length > 0 ? '1rpx solid #eeeeee' : ''}">
					<up-tabs keyName="title" @change="handleChangeTab" :list="tabList" lineColor="#849ff8" :activeStyle="{
				            color: '#849ff8',
							fontSize: '30rpx'
				        }"></up-tabs>
				</view>
				<view class="data">
					<view class="item" v-for="item in guidanceData" :key="item.id">
						<view class="item_title" v-if="item.title">
							{{item.title}}
						</view>
						<view class="item_content" v-if="item.content">
							<mp-html :content="item.content" />
						</view>
						<view class="item_iamge" v-if="item.image_list.length > 0">
							<swiper
							    indicator-dots
								indicator-color="#d5d6dd"
								indicator-active-color="#849ff8"
								:style="{ height: item.swiperHeight + 'px' }">
							    <swiper-item v-for="(it, index) in item.image_list" :key="index">
								    <image @load="onImageLoad($event, item, index)" @click="handlePreview(item.image_list)" :src="it" mode="widthFix"></image>
							    </swiper-item>
							</swiper>
						</view>
					</view>
				</view>
				<bc-loadmore style="background: #fff;" :status="loadStatus" bgColor="#fff"></bc-loadmore>
			</view>
		</view>
		<bc-permission-tip :show="showTip" title="拨打电话权限申请说明" content="我们将获取系统拨打电话功能,用于与客户电话沟通交流"></bc-permission-tip>
	</view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import { debounce } from "@/utils/tools.js"
    import {
		usageGuidanceList,
		usageGuidanceClassifyList
	} from "@/api/user.js"
	
	const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const showTip = ref(false)
	const tabList = ref([])
	const params = reactive({
	    phone: "",
	    code: "",
	    reset_type: "1",
	    password: ""
	})
	const guidanceData = ref([])
	const swiperHeight = ref(300)
	const isFixed = ref(false)
	const stickyTop = ref(0)
	
	onLoad(() => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		handleGetUsageGuidanceClassifyList()
		nextTick(() =>{
			getStickyTop()
		})
	})
	
	onPageScroll((e) => {
		isFixed.value = e.scrollTop >= (stickyTop.value - statusBarHeight.value - 44)
	})
	
	const handleRightClick = (() =>{
		// 判断是否为安卓移动端
		//#ifdef APP-PLUS
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('phone').then(res =>{
				if(res.data === 1){ //已有权限
					uni.makePhoneCall({
						phoneNumber: '18925127688'
					})
				}
			}).catch(err =>{
				uni.$u.toast(err.data);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			uni.makePhoneCall({
				phoneNumber: '18925127688'
			})
		}
		//#endif
		
		//#ifdef H5
		uni.makePhoneCall({
			phoneNumber: '18925127688'
		})
		//#endif
	})
	
	const handleChangeTab = debounce((e) =>{
		guidanceData.value = []
		loadStatus.value = 'loading';
		handleGetUsageGuidanceList(e.id)
	},200)
	
	const handlePreview = ((list) =>{
		uni.previewImage({
		    urls: list
		})
	})
	
	const handleGetUsageGuidanceClassifyList = (() =>{
		usageGuidanceClassifyList({
			desc: "yes",
			order_by: "priority",
			page: 1,
			size: 100,
			key_word: "",
			platform_type: 2
		}).then(res => {
			tabList.value = res.list
			if (res.list.length === 0) {
				loadStatus.value = 'empty';
				return
			}
			handleGetUsageGuidanceList(tabList.value[0].id)
		}).catch(err => {
			loadStatus.value = 'empty';
			uni.$u.toast(err.msg);
		})
	})
	
	const handleGetUsageGuidanceList = ((id) =>{
		usageGuidanceList({
			desc: "yes",
			order_by: "priority",
			page: 1,
			size: 20,
			key_word: "",
			classify_id: id
		}).then(res => {
			guidanceData.value = res.list
			if (res.list.length === 0) {
				loadStatus.value = 'empty';
			}else{
				loadStatus.value = 'nomore';
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const onImageLoad = ((e, item, index) =>{
		if(index !== 0) return
		const {
			width,
			height
		} = e.detail;
		const query = uni.createSelectorQuery()
		query.select('.item_iamge').boundingClientRect(data => {
			const calculatedHeight = (data.width * height) / width;
			item.swiperHeight = calculatedHeight
		}).exec()
	})
	
	// 获取吸顶元素距离顶部距离
	const getStickyTop = (() => {
		const query = uni.createSelectorQuery()
		query.select('.tab').boundingClientRect(data => {
			stickyTop.value = data.top
		}).exec()
	})
</script>

<style scoped>
	page {
		width: 100vw;
		height: 100vh;
		overflow-y: scroll;
	}
</style>
<style lang='scss' scoped>
	.box {
		width: 100%;
		background: linear-gradient(180deg, #849ff8 20%, #fefefe 80%);
		.top{
			image{
				width: 100%;
				vertical-align: bottom;
			}
		}
		.content{
			padding: 0rpx 20rpx 20rpx;
			width: 100%;
			.bottom{
				position: relative;
				min-height: 60vh;
				border-radius: 40rpx;
				background-color: #fff;
				
				.fixed{
					position: fixed;
					left: 0;
					top: 0;
					width: 100vw;
					border-radius: 0rpx !important;
					z-index: 9;
				}
				
				.tab{
					padding: 0rpx 20rpx;
					border-radius: 40rpx 40rpx 0rpx 0rpx;
					background-color: #fff;
					::v-deep .u-tabs__wrapper__nav__item{
						width: 33%;
					}
				}
				.data{
					padding: 20rpx 30rpx;
					.item{
						.item_title{
							margin-bottom: 15rpx;
							font-size: 32rpx;
							color: #333;
						}
						.item_content{
							margin-bottom: 15rpx;
							padding: 0rpx 20rpx;
						}
						.item_iamge{
							padding: 20rpx;
							image{
								width: 100%;
								vertical-align: bottom;
							}
						}
					}
				}
				
				.tip{
					position: absolute;
					left: 50%;
					top: 40%;
					transform: translate(-50%, -50%);
					display: flex;
					flex-direction: column;
					align-items: center;
					font-size: 28rpx;
					color: #333;
					text{
						margin-top: 10rpx;
					}
				}
			}
		}
	}
</style>