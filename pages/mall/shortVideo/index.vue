<template>
	<view class="box">
		<bc-title title="短视频列表"></bc-title>
		<view class="content">
			<view class="item" v-for="(item,index) in videoList" :key="item.id" @click="handleVideo(item, index)">
				<view class="title bc-line-1">
					{{item.name}}
				</view>
				<image :src="handleDetailImgUrl(item.image)" :lazy-load="true"></image>
			</view>
			<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f0f3f8"></bc-loadmore>
		</view>
	</view>
</template>

<script setup>
	import {
		handleDetailImgUrl
	} from "@/utils/tools.js"
	import {
		publicStreamAdPlayList
	} from "@/api/home.js"
	
	const loadStatus = ref('loading')
	const videoList = ref([])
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
	
	onLoad(() =>{
		getVideoList()
	})
	
	onReachBottom(() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getVideoList()
		}, 100);
	})
	
	const handleVideo = ((item, index) =>{
		uni.navigateTo({
			url: `/pages/mall/shortVideo/videoPlay?id=${item.id}&page=${params.page}`
		})
	})
	
	const getVideoList = (() =>{
		loadStatus.value = 'loading'
		publicStreamAdPlayList(params).then(res => {
			if (params.page == 1) {
				videoList.value = res.list
			} else {
				videoList.value = [...videoList.value, ...res.list]
			}
			if (videoList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === videoList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err => {
		    uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f0f3f8;
	}
</style>
<style lang="scss" scoped>
    .box{
		width: 100%;
		.content{
			padding: 20rpx;
			.item{
				position: relative;
				margin-bottom: 20rpx;
				width: 100%;
				border-radius: 10rpx;
				
				.title{
					padding: 10rpx 20rpx;
					position: absolute;
					left: 0;
					bottom: 0;
					width: 100%;
				    font-size: 28rpx;	
					color: #fff;
					z-index: 99;
					background-color: rgba(255, 255, 255, 0.3);
					backdrop-filter: blur(10px);
					-webkit-backdrop-filter: blur(10px);
				}
				
				image{
					width: 100%;
					height: 280rpx;
					border-radius: 10rpx;
				}
			}
		}
	}
</style>
