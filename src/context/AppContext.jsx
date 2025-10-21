// ...existing code...
import React, { createContext,useEffect, useState } from 'react'
import { jobsData } from '../assets/assets'
import { toast } from 'react-toastify';
import axios from 'axios'
import { useUser, useAuth } from '@clerk/clerk-react';

export const AppContext = createContext()

export const AppContextProvider = (props) => {

  const backendUrl=import.meta.env.VITE_BACKEND_URL;
  const {user} = useUser();
  const {getToken} = useAuth();

  const [searchFilter, setSearchFilter] = useState({
    title: '',
    location: ''
  })

  const [isSearched, setisSearched] = useState(false)
  const [Jobs,setJobs]=useState([])
  const [showRecruiterLogin,setShowRecruiterLogin]=useState(false)
  const [companyToken,setCompanyToken]=useState(null)
  const [companyData,setCompanyData]=useState(null)
  const [userData,setUserData]=useState(null)
  const [userApplications,setUserApplications]=useState([])

  //Function to fetch jobs data
  const fetchJobs=async ()=>{
    try {
      const {data}=await axios.get(backendUrl+"/api/jobs")
      if(data.success){
        setJobs(data.jobs)
      }
    } catch (error) {
      console.error('AppContext - Error fetching jobs:', error)
      toast.error(error.message)
    }
  }

  //Function to fetch jobs data from backend
  const fetchCompanyData= async()=>{
    if(!companyToken){
      console.warn('AppContext - fetchCompanyData called without companyToken')
      return
    }
    try {
      const url = backendUrl+"/api/company/company"
      const response = await axios.get(url, { headers: { token: companyToken } })
      const data = response.data

      if(data && data.success){
        setCompanyData(data.company)
      } else {
        setCompanyData(null)
        toast.error(data?.message || 'Failed to fetch company data')
      }
    } catch (error) {
      console.error('AppContext - Error fetching company data:', error)
        toast.error(error.response.data?.message || error.message)
      } else {
        toast.error(error.message)
      }
      setCompanyData(null)
    }
  }

  //Func to fetch user data
  const fetchUserData= async()=>{
try {
  const token = await getToken();
  const {data}=await axios.get(backendUrl+"/api/users/user",
  {headers:{Authorization:`Bearer ${token}`} } )
  if(data && data.success){
    setUserData(data.user)
  }else{
    toast.error(data.message)
  }
} catch (error) {
  toast.error(error.message)
  
}
  }
    
  //function to fetch user applications
  const fetchUserApplications= async()=>{
    try {
      const token=await getToken();
      const {data}=await axios.get(backendUrl+"/api/users/applications",
      {headers:{Authorization:`Bearer ${token}`} } )

      if(data && data.success){
        setUserApplications(data.applications)
      }else{
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(error.message)
    }
  }

  useEffect(()=>{
   fetchJobs();
     const storedCompanyToken=localStorage.getItem('companyToken')
    if(storedCompanyToken){
      setCompanyToken(storedCompanyToken)
    }
  },[])

  useEffect(()=>{
  if(companyToken){
    fetchCompanyData()
  }
  },[companyToken])

  useEffect(()=>{
    if(user){
      fetchUserData()
      fetchUserApplications()
    }
  },[user])

  const value = {
    searchFilter, setSearchFilter,
  isSearched, setisSearched,
  Jobs, setJobs,
  showRecruiterLogin,setShowRecruiterLogin,
  companyToken,setCompanyToken,
  companyData,setCompanyData,
  backendUrl, 
  userData,setUserData,
  userApplications,setUserApplications,
  fetchUserData, 
  fetchUserApplications
  }


  return (
    <AppContext.Provider value={value}>
      {props.children}
    </AppContext.Provider>
  )
}
// ...existing code...