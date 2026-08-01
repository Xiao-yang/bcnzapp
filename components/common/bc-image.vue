<template>
    <view class='box'>
        <image v-if="src" :src="handleImgUrl(src)" :mode="type" :style="{'width': Width, 'height': Height, 'border-radius': Radius}"></image>
		<image v-else :src="errorImage" :mode="type" :style="{'width': Width, 'height': Height, 'border-radius': Radius}"></image>
    </view>
</template>

<script setup>
	const props = defineProps({
		src: {
			type: String,
			default: ''
		},
		height: {
			type: [String, Number],
			default: 100
		},
		width: {
			type: [String, Number],
			default: 100
		},
		type:{
			type: String,
			default: 'aspectFill'
		},
		round: {
			type: Boolean
		},
		radius: {
			type: [Number, String],
			default: 1
		},
		errorImage: {
			type: String,
			default: "/static/status/noimg.png"
		}
	});
	
	const Width = computed(() =>{
		return Number(props.width) ? (props.width + 'rpx') : props.width
	})
	
	const Height = computed(() =>{
		return Number(props.height) ? (props.height + 'rpx') : props.height
	})
	
	const Radius = computed(() =>{
		return Number(props.radius) ? (props.radius + 'rpx') : props.radius
	})
	
	// 处理图片路径
	const handleImgUrl = ((url) =>{
		if (!url) return url
		let newUrl = ''
		if (url.indexOf('https://static.suzi.com.cn') !== -1) {
			if (url.indexOf('?x-image-process=style/gnsl') !== -1) {
				newUrl = url
			} else {
				newUrl = url + '?x-image-process=style/gnsl'
			}
		} else {
			newUrl = url
		}
		return newUrl
	})
</script>

<style lang='scss' scoped>
    .box{
		display: flex;
		align-items: center;
		justify-content: center;
	}
</style>