<template>
    <view class='box' style="background-color: #fff;">
        <up-upload :deletable="deletable" :disabled="dis" :fileList="imgList" :multiple="multiple"
        	:maxCount="maxCount" :previewFullImage="preview" @afterRead="afterRead" @delete="deletePic"></up-upload>
    </view>
</template>

<script setup>
	import config from "@/config/config.js"
	import { aliVerify } from '@/api/utils.js'
    const emit = defineEmits(['success', 'delete']);
    const props = defineProps({
      imgList: {
      	type: Array,
      	default: []
      },
      maxCount: {
      	type: Number,
      	default: 1
      },
      preview: {
      	type: Boolean,
      	default: true
      },
      dis: {
      	type: Boolean,
      	default: false
      },
      deletable: {
      	type: Boolean,
      	default: true
      },
      multiple: {
      	type: Boolean,
      	default: false
      }
    });
	
	const afterRead = ((item) =>{
		uni.showLoading({
			title: '上传中'
		});
		const {
			file
		} = item;
		console.log(file);
		if(Array.isArray(file)){
			file.forEach(item =>{
				uploadFlie(item.url)
			})
		}else{
			uploadFlie(file.url)
		}
	})
	
	const uploadFlie = ((file) =>{
		uni.uploadFile({
			url: config.appUrl + '/api/upload_file/', // 仅为示例，非真实的接口地址
			filePath: file,
			name: "file",
			formData: {
				user: "test"
			},
			success: (res) => {
				const data = JSON.parse(res.data);
				aliVerify({
					user_id: 0,
					text: "",
					img_url: data.data.image_url,
					requests_type: 1
				}).then(res =>{
					emit('success',data.data.image_url)
			    }).catch(err =>{
			    	uni.$u.toast(err.msg);
			    }).finally(() =>{
					uni.hideLoading();
				})
			},
			fail: (err) => {
				uni.hideLoading();
				uni.$u.toast('上传失败，请重试')
			}
		});
	})
	
	const deletePic = ((event) =>{
		console.log(event);
		emit('delete', event)
	})
</script>

<style lang='scss' scoped>
    .box{
		::v-deep .u-upload__button{
			/* background-color: #fff !important; */
		}
	}
</style>