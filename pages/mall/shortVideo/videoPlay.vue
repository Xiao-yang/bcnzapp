<template>
	<view class="box">
		<bc-title title="短视频展示"></bc-title>
		<view class="content">
			<view class="video">
				<view class="loading" v-if="!playData.resource_url">
					<image src="/static/icons/pause.png" mode=""></image>
				</view>
				<video 
				    v-else
				    :src="playData.resource_url"
					id="myVideo"
				    style="width: 100vw;height: 430rpx;">
				</video>
			</view>
			<view class="info">
				<view class="title">
				    <view class="">
				    	当前播放：
				    </view>
					<view style="flex: 1;">
						{{playData.name}}
					</view>
				</view>
			</view>
			<view class="list">
				<view class="count">
					<view class="">
						选集
					</view>
					<view style="display: flex;align-items: center;font-size: 28rpx;" @click="handleClick">
						<text>共{{videoList.length}}集</text>
						 <u-icon v-if="videoList.length > 3" :class="[isChange ? 'rotate-90' : 'rotate-0']"  name="arrow-right" color="#333" size="30rpx"></u-icon>
					</view>
				</view>
				<view :class="[isChange ? 'list_box2' : 'list_box1']" :style="{height: isChange ? `calc(100vh - 630rpx - ${statusBarHeight + 44}px)` : ''}">
					<view class="item" v-for="(item, index) in videoList" :key="item.stream_ad_id" @click="handleChange(item, index)">
						<view class="img">
							<image v-if="item.image" :src="handleImgUrl(item.image)" mode=""></image>
							<image v-else src="/static/images/status/noimg.png" mode=""></image>
						</view>
						<view class="text bc-line-1">
							{{item.name}}
						</view>
					</view>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		handleImgUrl
	} from "@/utils/tools.js"
	import {
		publicStreamAdPlayList
	} from "@/api/home.js"
	
	const statusBarHeight = ref(0)
	const list = ref([])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		screen_type: 2,
		status: 1,
		tag_list: []
	})
	const listId = ref('')
	const playData = ref({
		resource_url: ''
	})
	const playIndex = ref('')
	const videoList = ref([])
	const videoContext = ref(null)
	const isChange = ref(false)
	
	onLoad((options) =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		listId.value = options.id
		params.page = options.page
		getVideoList()
	})
	
	const handleChange = ((item, index) =>{
		playData.value = item
		playIndex.value = index
		
		nextTick(() =>{
			videoContext.value.play()
		})
	})
	
	const handleClick = (() =>{
		if(videoList.value.length <= 3) return
		isChange.value = !isChange.value
	})
	
	const getVideoList = (() =>{
		publicStreamAdPlayList(params).then(res => {
			list.value = res.list.filter(item => item.id == listId.value)
			videoList.value = list.value[0].adv_list
			videoContext.value = uni.createVideoContext('myVideo')
			playIndex.value = 0
			playData.value = videoList.value[0]
			nextTick(() =>{
				videoContext.value.play()
			})
		}).catch(err => {
		    uni.$u.toast(err.msg);
		})
	})
</script>

<style lang="scss" scoped>
    .box{
		width: 100%;
		.content{
			width: 100%;
			.video{
				width: 100%;
				.loading{
					display: flex;
					align-items: center;
					justify-content: center;
					width: 100%;
					height: 430rpx;
					background-color: #000;
					image{
						width: 80rpx;
						height: 80rpx;
					}
				}
			}
			.info{
				padding: 20rpx;
				width: 100%;
				height: 100rpx;
				border-bottom: 1rpx solid #f8f8f8;
				.title{
					display: flex;
					width: 100%;
					font-size: 30rpx;
					color: #333;
				}
			}
			.list{
				padding: 0rpx 20rpx 0rpx;
				width: 100%;
				font-size: 26rpx;
				.count{
					padding: 30rpx 0rpx 10rpx;
					display: flex;
					justify-content: space-between;
					height: 90rpx;
				}
				.list_box1{
					display: flex;
					align-items: center;
					width: 100%;
					overflow-x: scroll;
					.item{
						margin-right: 20rpx;
						width: 38%;
						flex-shrink: 0;
						.img{
							width: 100%;
							image{
								width: 100%;
								height: 170rpx;
								border-radius: 10rpx;
								vertical-align: bottom;
							}
						}
						.text{
							color: #666;
							font-size: 26rpx;
						}
					}
				}
				.list_box2{
					display: flex;
					align-items: center;
					flex-wrap: wrap;
					width: 100%;
					overflow-y: scroll;
					.item{
						margin-bottom: 20rpx;
						padding: 0rpx 10rpx;
						width: 33%;
						flex-shrink: 0;
						.img{
							width: 100%;
							image{
								width: 100%;
								height: 145rpx;
								border-radius: 10rpx;
							}
						}
						.text{
							color: #666;
							font-size: 26rpx;
						}
					}
				}
				.rotate-90 {
				  transform: rotate(90deg);
				  transition: .3s;
				}
				.rotate-0 {
				  transform: rotate(0deg);
				  transition: .3s;
				}
			}
		}
	}
</style>
