import React, { useContext, useState, useEffect } from "react";
import { manageJobsData } from "../assets/assets";
import moment from "moment";
import { useNavigate } from "react-router-dom";
import { AppContext } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";

const ManageJobs = () => {
  const navigate=useNavigate();

  const [jobs,setJobs]=useState([false]);
  const [loading, setLoading] = useState(false);
  const {backendUrl,companyToken}=useContext(AppContext);

  //Func to fetch company Job applications data
  const fetchCompanyJobsData=async()=>{
    setLoading(true);
    //Api call to fetch data
    try{
    const {data}=await axios.get(`${backendUrl}/api/company/list-jobs`,{
      headers:{token:companyToken}
    });
    if(data && data.success){
    setJobs(data.jobsData.reverse());
    }else{
      toast.error(data.message || 'Failed to fetch jobs data');
    }
  }catch(error){
    console.error('Error fetching company jobs data:', error);
    toast.error(error.message || 'Network error while fetching jobs data');
  } finally {
    setLoading(false);
  }
  }

  // Function to change job visibility
  const changeJobVisibility = async (jobId) => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/company/change-visibility`,
        { id: jobId },
        { headers: { token: companyToken } }
      );
      
      if (data.success) {
        toast.success('Job visibility updated');
        fetchCompanyJobsData(); // Refresh the list
      } else {
        toast.error(data.message || 'Failed to update visibility');
      }
    } catch (error) {
      console.error('Error changing visibility:', error);
      toast.error(error.message || 'Network error');
    }
  };

  useEffect(()=>{
    if(companyToken){
      fetchCompanyJobsData();
    }
  },[companyToken])

  return (<div className="container p-4 max-w-5xl">
    {loading && (
      <div className="flex justify-center items-center py-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <p className="ml-3 text-gray-600">Loading jobs...</p>
      </div>
    )}
    
    {!loading && jobs && jobs.length === 0 ? (
      <div className="empty-state">
        <p className="empty-state-title">No jobs available or posted</p>
        <p className="empty-state-description">Click "Add new job" below to create your first job posting</p>
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white border border-gray-200 max-sm:text-sm">
          <thead>
            <tr>
                <th className="max-sm:hidden py-2 px-4 border-b text-left">#</th>
                <th className="py-2 px-4 border-b text-left">Job Title</th>
                <th className="py-2 px-4 border-b text-left max-sm:hidden">Date</th>
                <th className="py-2 px-4 border-b text-left max-sm:hidden">Location</th>
                <th className="py-2 px-4 border-b text-center">Applicants</th>
                <th className="py-2 px-4 border-b text-left">Visible</th>
            </tr>
          </thead>
          <tbody>
            {jobs && jobs.map((job,index)=>(
                <tr key={index} className="text-gray-700">
                    <td className="py-2 px-4 border-b max-sm:hidden">{index+1}</td>
                    <td className="py-2 px-4 border-b">{job.title}</td>
                    <td className="py-2 px-4 border-b max-sm:hidden">{moment(job.date).format('ll')}</td>
                    <td className="py-2 px-4 border-b max-sm:hidden">{job.location}</td>
                    <td className="py-2 px-4 border-b text-center">{job.applicants || 0}</td>
                    <td className="py-2 px-4 border-b">
                      <input 
                        className="scale-125 ml-4" 
                        type='checkbox' 
                        checked={job.visible !== false}
                        onChange={() => changeJobVisibility(job._id)}
                      />
                    </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    )}
    <div className="mt-4 flex justify-end">
      <button onClick={()=>navigate('/dashboard/add-job')}className="bg-black text-white py-2 px-4 rounded" >Add new job</button>
    </div>
  </div>);
}

export default ManageJobs;