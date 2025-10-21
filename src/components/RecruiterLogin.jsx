import React, { useContext, useEffect } from "react";
import { useState } from "react";
import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";
import axios from "axios";
import {useNavigate} from 'react-router-dom'
import { toast } from "react-toastify";

const RecruiterLogin = () => {
    const navigate=useNavigate()

    const [state,setState]=useState('Login')
    const [name,setName]=useState('')
    const [password,setPassword]=useState('')
    const [email,setEmail]=useState('')

    const [image,setImage]=useState(false)
    const [isTextDataSubmitted,setIsTextDataSubmitted]=useState(false)
    const {setShowRecruiterLogin, backendUrl, setCompanyToken, setCompanyData}=useContext(AppContext)

 // ...existing code...
    const onSumbmitHandler=async(e)=>{
        e.preventDefault();

        if(state==='Sign Up' && !isTextDataSubmitted){
           return setIsTextDataSubmitted(true)
        }
        
        try {
            if (state==='Login') {
                const response = await axios.post(backendUrl+"/api/company/login", {email, password})
                
                console.log('Login response:', response) // debug full response
                const data = response.data
                
                console.log('Login data:', data) // debug parsed data
                    
                if(data && data.success){
               setCompanyData(data.company)
                    setCompanyToken(data.token)
                    localStorage.setItem('companyToken',data.token)
                    setShowRecruiterLogin(false)
                    navigate('/dashboard')
                } 
                else{
                    toast.error(data?.message || 'Login failed')
                }
            } else {
                // Sign Up
                console.log('Signup attempt with:', {name, email, password: password ? '***' : 'missing', image: image ? 'YES' : 'NO'})
                
                const formData = new FormData()
                formData.append('name', name)
                formData.append('email', email)
                formData.append('password', password)
                formData.append('image', image)

                console.log('FormData contents:')
                for (let pair of formData.entries()) {
                    console.log(pair[0], pair[1])
                }

                const response = await axios.post(backendUrl + "/api/company/register", formData)
                const data = response.data
                
                console.log('Signup response:', response)
                console.log('Signup data:', data)
                
                if(data && data.success){
                    setCompanyData(data.company)
                    setCompanyToken(data.token)
                    localStorage.setItem('companyToken', data.token)
                    setShowRecruiterLogin(false)
                    navigate('/dashboard')
                } else {
                    toast.error(data?.message || 'Registration failed')
                }
            }
        } catch (error) {
            console.error('Auth error:', error)
            console.error('Error response:', error.response) // debug error response
            toast.error(error.response?.data?.message || error.message || 'Something went wrong')
        }
        
    }
// ...existing code...

    useEffect(()=>{
        document.body.style.overflow='hidden'
        return()=>{
            document.body.style.overflow='unset'
        }
    },[])

    return (
        <div className="absolute top-0 left-0 right-0 bottom-0 z-20 backdrop-blur-sm bg-black/30 flex justify-center items-center">
            <form onSubmit={onSumbmitHandler} className="relative bg-white p-10 rounded-xl text-slate-500">
                <h1 className="text-center text-2xl text-neutral-700 font-medium">Recruiter {state}</h1>
                <p className="text-sm">Welcome back ! Please sign in to continue</p>
                {state=== 'Sign Up' && isTextDataSubmitted ? 
                <>
                <div className="flex items-center gap-4 my-10">
                    <label htmlFor="image">
                        <img className="w-16 rounded-full"src={image ? URL.createObjectURL(image) :assets.upload_area} alt="" />
                        <input onChange={e=>setImage(e.target.files[0])} type="file"  id='image'hidden/>
                    </label>
                    <p>Upload Company <br/> logo</p>
                </div>
                </>
                :  <>

                {state !== 'Login' &&     <div className="border px-4 py-2 flex itmes-center gap-2 rounded-full mt-5">
                    <img src={assets.person_icon} alt=''/>
                    <input className='outline-none text-sm'
                    onChange={e=>setName(e.target.value)}value={name} type='text' placeholder='Company Name' required/>
                </div>  }
            
                <div className="border px-4 py-2 flex itmes-center gap-2 rounded-full mt-5">
                    <img src={assets.email_icon} alt=''/>
                    <input className='outline-none text-sm'
                    onChange={e=>setEmail(e.target.value)}value={email} type='email' placeholder='Email Id' required/>
                </div> 
                <div className="border px-4 py-2 flex itmes-center gap-2 rounded-full mt-5">
                    <img src={assets.lock_icon} alt=''/>
                    <input className='outline-none text-sm'
                    onChange={e=>setPassword(e.target.value)}value={password} type='password' placeholder='Password' required/>
                </div> 
               
                </>} 

                 {state==="Login" && <p className="text-sm text-blue-600 mt-4 cursor-pointer">Forgot password ?</p>}
               
                <button type="submit"className="cursor-pointer bg-blue-600 w-full text-white mt-4 py-2 rounded-full">
                    {state==='Login'?'login':isTextDataSubmitted? 'create account' : 'next'}
                </button>
                {
                    state==='Login'?
                    <p className="mt-5 text-center">Don't have an account? <span className="text-blue-600 cursor-pointer"onClick={()=>setState("Sign Up")}>Sign Up</span></p> :
                    <p className="mt-5 text-center">Already have an account? <span className="text-blue-600 cursor-pointer"onClick={()=>setState("Login")}>Login</span></p>
                }
                
                <img onClick={e=>setShowRecruiterLogin(false)}className="absolute top-5 right-5 cursor-pointer"src={assets.cross_icon} alt='' />
               
            </form>
        </div>
    )
}   

export default RecruiterLogin;