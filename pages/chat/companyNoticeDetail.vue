<template>
    <view class='box'>
        <bc-title title="通知详情"></bc-title>
		<view class="content">
			<view class="title">
				{{messageDetail.title}}
			</view>
			<view class="provenance">
				<!-- <text>{{messageDetail.sender.name}}</text> -->
				<text>{{messageDetail.u_time}}</text>
			</view>
			<view class="text">
				<mp-html :content="messageDetail.content" />
			</view>
			<!-- 附件 -->
			<view class="other" v-if="fileList.length > 0"> 
				<view class="tip">
					附件: <text>{{'共' + fileList.length + '个文件'}}</text>
				</view>
				<view class="file">
					<view class="file_item" v-for="(item, index) in fileList" :key="index">
						<view class="img" v-if="item.type === 'image'" @click="handlePerview(item.url)">
							<image :src="item.url" mode=""></image>
						</view>
						<view class="other1" v-else-if="item.type === 'video'" @click="handleVideo(item.url)">
							<i class="t-icon t-icon-shipin"></i>
						</view>
						<view class="other1" v-else-if="item.type === 'audio'" @click="handleAudio(item.url)">
							<i class="t-icon t-icon-yinpin"></i>
						</view>
						<view class="other1" v-else @click="handleOther(item.url)">
							<i class="t-icon t-icon-wendangwenjianjia"></i>
						</view>
					</view>
				</view>
			</view>
		</view>
		<up-popup mode="center" :show="show" @close="handleClose">
		    <view class="pop" v-if="videoUrl">
				<video id="myVideo" :src="videoUrl" :autoplay="true"></video>
		    </view>
		</up-popup>
    </view>
</template>

<script setup>
    import {
    	merchantMyNotifyMessageDetail
    } from '@/api/chat.js'
	
	const messageDetail = ref({})
	const fileList = ref([])
	const fileTypeMap = ref({
		'mp4': 'video',
		'avi': 'video',
		'mov': 'video',
		'png': 'image',
		'jpg': 'image',
		'jpeg': 'image',
		'gif': 'image',
		'mp3': 'audio',
		'wav': 'audio',
		'zip': 'other',
		'pdf': 'other',
		'doc': 'other',
		'docx': 'other'
	})
	const show = ref(false)
	const videoUrl = ref('')
	const videoBox = ref(null)
	
	onLoad((options) =>{
		getMerchantMyNotifyMessageDetail(options.id)
	})
	
	const handlePerview = ((url) =>{
		uni.previewImage({
			urls: [url]
		});
	})
	
	const handleVideo = ((url) =>{
		videoUrl.value = url
		show.value = true
	})
	
	const handleAudio = ((url) =>{
		plus.runtime.openURL(url, res=>{
			uni.$u.toast('打开当前地址出错啦，请稍后再试');
		})
	})
	
	const handleOther = ((url) =>{
		plus.runtime.openURL(url, res=>{  
			uni.$u.toast('打开当前地址出错啦，请稍后再试');
		})
	})
	
	const handleClose = (() =>{
		videoUrl.value = ''
		show.value = false
	})
	
	const getMerchantMyNotifyMessageDetail = ((id) =>{
		merchantMyNotifyMessageDetail({notify_id: id}).then(res =>{
			messageDetail.value = res
			
			if(res.file_list && res.file_list.length > 0){
				fileList.value = res.file_list.map(item => ({
				    type: getFileType(item),
				    url: item
				}));
			}
			// uni.$emit('notifyUpdate')
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
	
	const getFileType = ((url) =>{
		const extension = url.split('.').pop().toLowerCase();  // 获取扩展名并转为小写
		return fileTypeMap.value[extension] || 'other';  // 如果找不到匹配，返回 'other'
	})
</script>

<style lang='scss' scoped>
    .box{
		width: 100%;
		.content{
			padding: 20rpx;
			width: 100%;
			.title{
				margin-bottom: 20rpx;
				font-size: 40rpx;
				font-weight: 500;
			}
			.provenance{
				margin-bottom: 20rpx;
				font-size: 26rpx;
				color: #b6b7b8;
				text:nth-child(1){
					/* margin: 0rpx 15rpx; */
					color: #60739b;
				}
			}
			.text{
				margin-bottom: 60rpx;
			}
			.other{
				.tip{
					margin-bottom: 20rpx;
					font-size: 35rpx;
					color: #333;
					text{
						font-size: 26rpx;
						color: #666;
					}
				}
				.file{
					display: flex;
					align-items: center;
					flex-wrap: wrap;
					.file_item{
						.img{
							margin: 0rpx 15rpx 15rpx 0rpx;
							image{
								width: 160rpx;
								height: 160rpx;
								border-radius: 5rpx;
							}
						}
						.other1{
							margin: 0rpx 15rpx 15rpx 0rpx;
							display: flex;
							align-items: center;
							justify-content: center;
							width: 160rpx;
							height: 160rpx;
							background-color: #f3f4f6;
							border-radius: 5rpx;
							i{
								width: 50rpx;
								height: 50rpx;
							}
						}
					}
				}
			}
		}
		.pop{
			video{
				width: 100vw;
				height: 420rpx;
				vertical-align: bottom;
			}
		}
	}
</style>