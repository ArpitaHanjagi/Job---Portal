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

export default function App() {
  const {showRecruiterLogin}=useContext(AppContext)
  return (
    <>
    {showRecruiterLogin && <RecruiterLogin/>}
    <Routes>
      <Route path='/' element={<Home/>}/>
      <Route path='/apply-job/:id' element={<ApplyJob/>}/>
      <Route path='/applications' element={<Applications/>}/>
      
      {/* Parent Route */}
      <Route path='/dashboard' element={<Dashboard/>}>
        
        {/* CORRECTED: Nested paths are now relative (NO leading '/') */}
        <Route path='add-job' element={<AddJob/>}/>
        <Route path='manage-jobs' element={<ManageJobs/>}/> 
        <Route path='view-applications' element={<ViewApplications/>}/>
      </Route>
      
    </Routes>
    </>
    );
}
// REMOVED: The stray closing bracket ']' was removed from the end of the file.
