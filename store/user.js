import { defineStore } from "pinia";
import { ref } from "vue";
import {setKeyValue, getKeyValue , getKeyValueList} from '@/api/user.js'

// defineStore(id,options) id:唯一标识符 options:配置对象
export const userStore = defineStore('user', () => {
	const isUpdateApp = ref(false) // 是否更新app
	const updateAppData = ref({})
	const openUpdateApp = (() => { // 打开
		isUpdateApp.value = true
	})
	const closeUpdateApp = (() => { // 关闭
		isUpdateApp.value = false
	})
	const setUpdateAppData = ((data) =>{
		updateAppData.value = data
		openUpdateApp()
	})
	
	// 规格单位设置
	const unitList = ref([
		{ "label": "毫升/包"},
	    {"label": "克/包"},
	    {"label": "克/瓶"},
	    {"label": "毫升/瓶"},
	])
	
	const getUnitData = (() =>{
		getKeyValue({key: 'unitData'}).then(res =>{
			if(res.key === 'unitData'){
				unitList.value = JSON.parse(res.value)
			}
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
	
	const setUnitData = ((data) =>{
		setKeyValue({key: 'unitData', value: JSON.stringify(data)}).then(res =>{
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
	
	
	return {
		isUpdateApp,
		updateAppData,
		openUpdateApp,
		closeUpdateApp,
		setUpdateAppData,
		unitList,
		setUnitData,
		getUnitData
	}
}, {
	// persist : true ,//开启当前模块持久化
	// persist: {
	// 	key: 'smdx',
	// 	storage: localStorage, //sessionStorage
	// 	paths: ['count'], //指定数据持久化
	// }
})