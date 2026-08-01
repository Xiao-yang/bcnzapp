<template>
    <view class='box'>
		<view class="top">
			<view class="item" @click="faceType = 'emo'">
				<image src="/static/icon/chat/icon_emo.png" mode=""></image>
			</view>
			<view class="item" @click="faceType = 'lick'">
				<image style="height: 45rpx;" src="/static/icon/chat/icon_lick.png" mode=""></image>
			</view>
		</view>
		<view class="content" v-if="faceType === 'emo'">
			<view class="emo" v-for="item in emoList" :key="item.id" @click="handleClickEmo(item.text)">
				{{item.text}}
			</view>
		</view>
        <view class="content" v-else-if="faceType === 'lick'">
			<image :src="'/static/icon/chat/face/'+ item.icon+'.png'" mode="widthFix" v-for="item in faceList" :key="item.id" @click="handleClickLick(item.icon)"></image>
        </view>
    </view>
</template>

<script setup>
	const emit = defineEmits(['clickText', 'clickIcon']);
	const faceType = ref('emo')
	const emoList = ref([
		{text: '😀', id: 1},
		{text: '😁', id: 2},  
		{text: '😂', id: 3},  
		{text: '🤣', id: 4},  
		{text: '😃', id: 5},  
		{text: '😄', id: 6},  
		{text: '😅', id: 7},  
		{text: '😆', id: 8},  
		{text: '😉', id: 9},  
		{text: '😊', id: 10},  
		{text: '😋', id: 11},  
		{text: '😎', id: 12},  
		{text: '😍', id: 13},  
		{text: '😘', id: 14},  
		{text: '😗', id: 16},  
		{text: '😙', id: 17},  
		{text: '😚', id: 18},  
		{text: '😡', id: 19},  
		{text: '🙂', id: 20},  
		{text: '🤗', id: 21},  
		{text: '🤩', id: 22},  
		{text: '🤔', id: 23},  
		{text: '🤨', id: 24},  
		{text: '😐', id: 25},  
		{text: '😑', id: 26},  
		{text: '😶', id: 27},  
		{text: '🙄', id: 28},  
		{text: '😏', id: 29},  
		{text: '😣', id: 30},  
		{text: '😥', id: 31},  
		{text: '😮', id: 32},  
		{text: '🤐', id: 33},  
		{text: '😯', id: 34},  
		{text: '😪', id: 35},  
		{text: '😫', id: 36},   
		{text: '😴', id: 38},  
		{text: '😌', id: 39},  
		{text: '😛', id: 40},  
		{text: '😜', id: 41},  
		{text: '😝', id: 42},  
		{text: '🤤', id: 43},  
		{text: '😒', id: 44},  
		{text: '😓', id: 45},  
		{text: '😔', id: 46},  
		{text: '😕', id: 47},  
		{text: '🙃', id: 48},  
		{text: '🤑', id: 49},  
		{text: '😲', id: 50},  
		{text: '🤬', id: 72}, 
		{text: '👍', id: 73},
		{text: '🤞', id: 74},
		{text: '🤝', id: 75},
		{text: '🙏', id: 76},
	])
	const faceList = ref([
		{icon: 'jinchi', id: 1},
		{icon: 'qinqin', id: 2},
		{icon: 'xiaoku', id: 3},
		{icon: 'dianyan', id: 4},
		{icon: 'daxiao', id: 5},
		{icon: 'liuhan', id: 6},
		{icon: 'kouzhao', id: 7},
		{icon: 'se', id: 8},
		{icon: 'ku1', id: 9},
		{icon: 'shengbing', id: 10},
		{icon: 'yihuo', id: 11},
		{icon: 'jingxia', id: 12},
		{icon: 'fadai', id: 13},
		{icon: 'tushe', id: 14},
		{icon: 'tianshi', id: 15},
		{icon: 'weixiao', id: 16},
		{icon: 'qushi', id: 17},
		{icon: 'ku1', id: 18},
		{icon: 'jingya', id: 19},
		{icon: 'kunao', id: 20},
	])
	
	const handleClickEmo = ((text) =>{
		emit('clickText', text)
	})
	
	const handleClickLick = ((icon) =>{
		emit('clickIcon', icon)
	})
</script>

<style lang='scss' scoped>
    .box{
		width: 100%;
		
		.top{
			display: flex;
			align-items: center;
			width: 100%;
			height: 70rpx;
			border-bottom: 1rpx solid #f2f2f2;
			.item{
				padding: 0rpx 0rpx 0rpx 40rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				height: 100%;
				image{
					width: 50rpx;
					height: 50rpx;
				}
			}
		}
		.content{
			padding: 10rpx 20rpx 20rpx;
			display: flex;
			flex-wrap: wrap;
			align-items: center;
			width: 100%;
			height: 430rpx;
			overflow-y: scroll;
			image{
				padding: 10rpx;
				box-sizing: border-box;
				margin-bottom: 30rpx;
				width: 20%;
				font-size: 100rpx;
				text-align: center;
			}
			.emo{
				padding: 20rpx;
				width: 12.3%;
				font-size: 40rpx;
				text-align: center;
			}
		}
	}
</style>