import {Route, Routes} from 'react-router-dom'
import './App.css'
import React, { useContext } from 'react'
import Home from './pages/Home'
import ApplyJob from './pages/ApplyJob'
import Applications from './pages/Applications'
import RecruiterLogin from './components/RecruiterLogin'
import { AppContext } from './context/AppContext'
import ViewApplications from './pages/ViewApplications'
import Dashboard from './pages/Dashboard' // <--- CORRECTED: Uncommented the import
import AddJob from './pages/AddJob';
import ManageJobs from './pages/ManageJobs'
import 'quill/dist/quill.snow.css';
import { ToastContainer } from 'react-toastify';

export default function App() {
  const {showRecruiterLogin, companyToken
  }=useContext(AppContext)
  return (
    <>
    {showRecruiterLogin && <RecruiterLogin/>}
    <ToastContainer/>
      <Routes>
      <Route path='/' element={<Home/>}/>
      <Route path='/apply-job/:id' element={<ApplyJob/>}/>
      <Route path='/applications' element={<Applications/>}/>
      
      {/* Parent Route */}
      <Route path='/dashboard' element={<Dashboard/>}>
        {companyToken ?<>
        <Route path='add-job' element={<AddJob/>}/>
        <Route path='manage-jobs' element={<ManageJobs/>}/> 
        <Route path='view-applications' element={<ViewApplications/>}/>
        </>:
        null}
        {/* CORRECTED: Nested paths are now relative (NO leading '/') */}
        
      </Route>
      
    </Routes>
    </>
    );
}
// REMOVED: The stray closing bracket ']' was removed from the end of the file.
