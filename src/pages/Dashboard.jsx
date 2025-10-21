import React, { useContext, useEffect } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { assets } from '../assets/assets'
import { AppContext } from '../context/AppContext'

const Dashboard = () => {
  const navigate=useNavigate()
  const location = useLocation()
  const {companyData, setCompanyData, setCompanyToken, companyToken}=useContext(AppContext)
  const [loadingTimeout, setLoadingTimeout] = React.useState(false)
  
  console.log('Dashboard - Rendering with:', {
    companyData: companyData ? 'EXISTS' : 'NULL',
    companyToken: companyToken ? 'EXISTS' : 'NULL'
  })

  //Function to logout from company account
  const logout=()=>{
    setCompanyToken(null)
    setCompanyData(null)
    localStorage.removeItem('companyToken')
    navigate('/')
  }

  useEffect(()=>{
   // Redirect to login if no token
   if (!companyToken) {
     console.log('Dashboard - No company token, redirecting to home')
     navigate('/')
     return
   }
   
   // Only redirect to manage-jobs if user lands on /dashboard directly (not on a sub-route)
   if (companyData && location.pathname === '/dashboard') {
     console.log('Dashboard - Redirecting from root to manage-jobs')
     navigate("/dashboard/manage-jobs", { replace: true })
   }

   // Set a timeout to handle stuck loading state
   const timeout = setTimeout(() => {
     if (companyToken && !companyData) {
       console.warn('Dashboard - Company data fetch timeout, clearing token')
       setLoadingTimeout(true)
     }
   }, 5000) // 5 second timeout

   return () => clearTimeout(timeout)
  },[companyToken, companyData, location.pathname, navigate])
  
  // Show loading state while company data is being fetched
  if (companyToken && !companyData && !loadingTimeout) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Loading dashboard...</p>
          <p className="text-sm text-gray-400 mt-2">Fetching company data...</p>
        </div>
      </div>
    )
  }

  // Handle loading timeout or fetch failure
  if (companyToken && !companyData && loadingTimeout) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">Failed to load company data</p>
          <p className="text-sm text-gray-600 mb-4">Please try logging in again</p>
          <button 
            onClick={() => {
              setCompanyToken(null)
              localStorage.removeItem('companyToken')
              navigate('/')
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            Back to Home
          </button>
        </div>
      </div>
    )
  }
  
  // Redirect if no token (this shouldn't normally show due to useEffect)
  if (!companyToken) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Please login to continue</p>
          <button 
            onClick={() => navigate('/')}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
          >
            Go to Home
          </button>
        </div>
      </div>
    )
  }
  
  return (
<div className='min-h-screen'>
  {/*Navbar for Recruiter Panel */}
   <div className='shadow py-4'>
     <div className='px-5 flex justify-between items-center'>
        <img onClick={e=>navigate('/')} className='max-sm:w-32 cursor-pointer' src={assets.logo} alt=""/>
        {companyData && (
                <div className='flex items-center gap-3'>
          <p className='max-sm:hidden'>Welcome, {companyData.name}</p>
          <div className='relative group'>
            <img className="w-8 border rounded-full"src={companyData.image} alt=""/>
            <div className='absolute hidden group-hover:block top-0 right-0 z-10 text-black rounded pt-12 '>
              <ul className='list-none m-0 p-2 bg-white rounded-md border text-sm'>
                <li onClick={logout} className='py-1 px-2 cursor-pointer pr-10'>Logout</li>
              </ul>
            </div>
          </div>
        </div>
        )}

     </div>
   </div>
   <div className='flex items-start'>
   {/* Left Sidebar with option to add job,manage and view applications*/}
   <div className='inline-block min-h-screen border-r-2 border-gray-300'>
    <ul className='flex flex-col items-start pt-5 text-gray-800'>
      <NavLink className={({isActive})=>`flex items-center p-3 sm:px-6 gap-2 w-full hover:bg-gray-100 ${isActive && 'bg-blue-100 border-r-4 border-blue-500'}`} 
      to={'/dashboard/add-job'} >
        <img  className='min-w-4 '
        src={assets.add_icon} alt=''/>
        <p className='max-sm:hidden'>Add Job</p>
      </NavLink>
      <NavLink className={({isActive})=>`flex items-center p-3 sm:px-6 gap-2 w-full hover:bg-gray-100 ${isActive && 'bg-blue-100 border-r-4 border-blue-500'}`}  to={'/dashboard/manage-jobs'} >
        <img className='min-w-4' src={assets.home_icon} alt=''/>
        <p className='max-sm:hidden'>Manage Jobs</p>
      </NavLink>
      <NavLink className={({isActive})=>`flex items-center p-3 sm:px-6 gap-2 w-full hover:bg-gray-100 ${isActive && 'bg-blue-100 border-r-4 border-blue-500'}`}  to={'/dashboard/view-applications'} >
        <img className='min-w-4' src={assets.person_tick_icon} alt=''/>
        <p className='max-sm:hidden'>View Applications</p>
      </NavLink>
    </ul>
   </div>
   <div>
    <Outlet/>
   </div>
   </div>
</div>
  )
}   

export default Dashboard