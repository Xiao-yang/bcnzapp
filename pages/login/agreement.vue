<template>
    <view class='box'>
		<bc-title title="宝秤协议"></bc-title>
        <view class="content">
			<mp-html :content="content" />
        </view>
    </view>
</template>

<script setup>
    import { getAgreementDetail } from '@/api/user.js'
	
	const title = ref('协议')
	const content = ref('')
	
	onLoad((options) =>{
		getAgreement(options.code)
	})
	const getAgreement = ((code) =>{
		getAgreementDetail({article_id: code}).then(res =>{
			content.value = res.content
			title.value = res.title
		}).catch(err =>{
			console.log(err);
		})
	})
</script>

<style lang='scss' scoped>
    .box{
		padding: 0rpx 10rpx;
		.title{
			text-align: center;
			font-weight: bold;
		}
	}
</style>