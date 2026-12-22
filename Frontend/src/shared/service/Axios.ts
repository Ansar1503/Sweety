import axios from "axios"

const axiosinstance=axios.create({baseURL:import.meta.env.VITE_ServerBaseURL || "http://localhost:5000",timeout:12000})

export function logout(){
 for(const storage of [sessionStorage,localStorage]){
 storage.removeItem("sweetyToken")
 storage.removeItem("sweetyName")
 }
}
export function saveSession(user:{token:string,name:string},remember=false){
 logout()
 const storage=remember?localStorage:sessionStorage
 storage.setItem("sweetyToken",user.token)
 storage.setItem("sweetyName",user.name)
}
export function getToken(){
 return sessionStorage.sweetyToken || localStorage.sweetyToken
}
export function errorMessage(error:unknown){
 if(axios.isAxiosError(error))return error.response?.data?.message || "Could not reach the server. Please try again."
 return "Something went wrong. Please try again."
}
axiosinstance.interceptors.request.use(config=>{
 if(getToken())config.headers.Authorization="Bearer "+getToken()
 return config
})
axiosinstance.interceptors.response.use(response=>response,error=>{
 if(error.response?.status===401 && location.pathname==="/dashboard"){
 logout()
 location.replace("/auth/login")
 }
 return Promise.reject(error)
})
export default axiosinstance
