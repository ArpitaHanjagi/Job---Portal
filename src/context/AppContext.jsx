// ...existing code...
import React, { createContext,useEffect, useState } from 'react'
import { jobsData } from '../assets/assets'

export const AppContext = createContext()

export const AppContextProvider = (props) => {

  const backendUrl=import.meta.env.VITE_BACKEND_URL;

  const [searchFilter, setSearchFilter] = useState({
    title: '',
    location: ''
  })

  const [isSearched, setisSearched] = useState(false)
  const [Jobs,setJobs]=useState([])
  const [showRecruiterLogin,setShowRecruiterLogin]=useState(false)
  const [companyToken,setCompanyToken]=useState(null)
  const [companyData,setCompanyData]=useState(null)

  //Function to fetch jobs data

  const fetchJobs=async ()=>{
    setJobs(jobsData)
  }

  useEffect(()=>{
   fetchJobs();
  },[])

  const value = {
    searchFilter, setSearchFilter,
  isSearched, setisSearched,
  Jobs, setJobs,
  showRecruiterLogin,setShowRecruiterLogin,
  companyToken,setCompanyToken,
  companyData,setCompanyData,
  backendUrl
  }

  return (
    <AppContext.Provider value={value}>
      {props.children}
    </AppContext.Provider>
  )
}
// ...existing code...