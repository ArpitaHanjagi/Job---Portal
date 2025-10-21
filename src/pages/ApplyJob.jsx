import React, { useState, useEffect, useContext, use } from "react";
import { AppContext } from "../context/AppContext";
import { useNavigate, useParams } from "react-router-dom";
import Loading from "../components/Loading";
import Navbar from "../components/Navbar";
import { assets } from "../assets/assets";
import JobCard from "../components/JobCard";
import kconvert from "k-convert";
import moment from "moment";
import axios from "axios";
import { useAuth, useUser } from "@clerk/clerk-react";
import { toast } from "react-toastify";
import Footer from "../components/Footer";
import { jobsData } from "../assets/assets";

const ApplyJob = () => {
  const { id } = useParams();

  const {getToken } = useAuth();
  const { user } = useUser();

  const navigate = useNavigate();

  const [JobData, setJobData] = useState(null);
  const [isAlreadyApplied, setIsAlreadyApplied] = useState(false);
  const { Jobs = [] , backendUrl, userData, userApplications, fetchUserApplications} = useContext(AppContext); // guard against undefined

  const fetchJob = async () => {
    try{
    const {data} = await axios.get(`${backendUrl}/api/jobs/${id}`);
    if(data && data.success){
      setJobData(data.job);
    }else{
      toast.error(data.message || 'Failed to fetch job data');
    }
   }catch(error){
     toast.error(error.message);
   }
  };

  const applyHandler = async () => {
    try {
      if(!userData){
        return toast.error("Please login to apply for jobs.");
      }

      if(!userData.resume )
      {
        navigate('/applications');
        return toast.error("Please upload your resume to apply for jobs.");
      }

    const token= await getToken();
    const {data} = await axios.post(`${backendUrl}/api/users/apply`,
      { jobId: id },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    if(data && data.success){
      toast.success(data.message || 'Applied successfully');
      // Refresh applications and check status
      await fetchUserApplications();
      checkAlreadyApplied();
    }else{
      toast.error(data.message || 'Failed to apply for job');
    }
    } catch (error) {
      toast.error(error.message);
    }
  }

  const checkAlreadyApplied = () => {
    const hasApplied = userApplications.some(application => application.JobId._id === id);
    setIsAlreadyApplied(hasApplied);
  }
  
  useEffect(() => {
    fetchJob();
  }, [id]);

  // Fetch user applications on mount and check if already applied
  useEffect(() => {
    if (user) {
      fetchUserApplications();
    }
  }, [user]);

  // Check if user has already applied whenever userApplications changes
  useEffect(() => {
    if (userApplications && userApplications.length > 0) {
      checkAlreadyApplied();
    }
  }, [userApplications, id]);

 useEffect(() => {
  if(userApplications>0 && JobData)
  {
   checkAlreadyApplied();
  }
 }, [JobData, id,userApplications]);

  return JobData?(
   <>
   <Navbar/>
   <div className="min-h-screen flex flex-col py-10 container 2xl:px-20 mx-auto">
    <div className="bg-white text-black rounded-lg w-full">
        <div className="flex justify-center md:justify-between flex-wrap gap-8 px-14 py-20 mb-6 bg-sky-50 border border-sky-400 rounded-xl">
            <div className="flex flex-col md:flex-row items-center"> 
             <img className="h-24 bg-white rounded-lg p-4 mr-4 max-md:mb-4 border"src={JobData.companyId.image} alt=""/>
             <div className="text-center md:text-left text-neitral-700">
                <h1 className="text-2xl sm:text-4xl font-medium">{JobData.title}</h1>
                <div className="flex flex-row flex-wrap max-md:justify-center gap-y-2 gap-6 items-center text-gray-600 mt-2">
                    <span className="flex items-center gap-1">
                        <img src={assets.suitcase_icon} alt=""/>
                        {JobData.companyId.name}
                    </span>
                    <span  className="flex items-center gap-1">
                        <img src={assets.location_icon} alt=""/>
                        {JobData.location}
                    </span>
                    <span  className="flex items-center gap-1">
                        <img src={assets.person_icon} alt=""/>
                        {JobData.level}
                    </span>
                    <span  className="flex items-center gap-1">
                        <img src={assets.money_icon} alt=""/>
                        CTC: {kconvert.convertTo(JobData.salary)}
                    </span>
                </div>
             </div>
            </div>
            <div className="flex flex-col justify-center text-end text-sm max-md:mx-auto max-md:text-center">
            <button 
              onClick={applyHandler} 
              disabled={isAlreadyApplied}
              className={`p-2.5 px-10 text-white rounded ${isAlreadyApplied ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
              {isAlreadyApplied ? 'Already Applied' : 'Apply Now'}
            </button>
            <p className="mt-1 text-gray-600">Posted {moment(JobData.date).fromNow()}</p>
            </div>
            
        </div>

        <div className="flex flex-col lg:flex-row justify-between items-start">
            <div className="w-full lg:w-2/3">
                <h2 className="font-bold text-2xl mb-4">Job description</h2>
                <div className="rich-text" dangerouslySetInnerHTML={{__html:JobData.description}}></div> 
                <button 
                  onClick={applyHandler} 
                  disabled={isAlreadyApplied}
                  className={`p-2.5 px-10 text-white rounded mt-10 ${isAlreadyApplied ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'}`}
                >
                  {isAlreadyApplied ? 'Already Applied' : 'Apply Now'}
                </button>
            </div>
            {/*Right section More jobs*/}
          <div className="w-full lgLw-1/3 mt-8 lg:mt-0 lg:ml-8 space-y-5">
            <h2>More Jobs from {JobData.companyId.name}</h2>
            {Jobs.filter(job=>job._id!==JobData._id && job.companyId._id===JobData.companyId._id)
            .filter(job=> {
              //Set of applied job ids
              const appliedJobIds = new Set(userApplications.map(app => app.JobId._id));
              //Return true if the user has not applied for this job
              return !appliedJobIds.has(job._id);
            }).slice(0,4)
            .map((job,index)=> <JobCard key={index} job={job}/>)}
          </div>
        </div>
    </div>
   </div>
   <Footer/>
   </>
  ):(
    <Loading/>
  )
};

export default ApplyJob;