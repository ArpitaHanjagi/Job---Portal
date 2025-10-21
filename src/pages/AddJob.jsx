import React, { useContext } from "react";
import {useEffect, useState } from "react";
import { useRef } from "react";
import  Quill  from "quill";
import { JobCategories, JobLocations } from "../assets/assets";
import { toast } from "react-toastify";
import axios from "axios";
import { AppContext } from "../context/AppContext";

const AddJob = () => {

  const [title,setTitle]=useState("")
  const [location,setLocation]=useState("Bangalore")
  const [category,setCategory]=useState("Programming")
  const [level,setLevel]=useState("Beginner level")
  const [salary,setSalary]=useState(0)
  const [loading, setLoading] = useState(false)

  const editorRef=useRef(null);
  const quillRef=useRef(null);

  const {backendUrl, companyToken}=useContext(AppContext);

  // Show message if not logged in
  if (!companyToken) {
    return (
      <div className="container p-4">
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded">
          <p>You must be logged in as a recruiter to add a job.</p>
          <p className="text-sm mt-2">Please login first.</p>
        </div>
      </div>
    )
  }

 const onSumbmitHandler = async (e) => {
  e.preventDefault();
  
  setLoading(true);
  
  try {
    const description = quillRef.current.root.innerHTML;

    const { data } = await axios.post(
      `${backendUrl}/api/company/post-job`,
      {
        title,
        description,
        location,
        salary,
        level,
        category,
      },
      {
        headers: { token: companyToken },
      }
    );

    if (data.success) {
      toast.success(data.message || 'Job posted successfully');
      setTitle("");
      setLocation("Bangalore");
      setCategory("Programming");
      setLevel("Beginner level");
      setSalary(0);
      if (quillRef.current) {
        quillRef.current.root.innerHTML = "";
      }
    } else {
      toast.error(data.message || 'Failed to post job');
    }
  } catch (error) {
    console.error("Error posting job:", error);
    console.error("Error response:", error.response);
    toast.error(error.response?.data?.message || error.message || 'Network error');
  } finally {
    setLoading(false);
  }
};


  useEffect(()=>{
     //Initiate quill only once
    if(!quillRef.current && editorRef.current){
      quillRef.current=new Quill(editorRef.current,{
        theme:"snow",
      })
    }
  },[])



  return <form onSubmit={onSumbmitHandler} className="container p-4 flex flex-col w-full items-start gap-3 ">
    <div className="w-full"> 
      <p className="mb-2">Job Title</p>
      <input type="text" placeholder='Type here'
      onChange={e=>setTitle(e.target.value)} value={title} required
      className="w-full max-w-lg px-3 py-2 border-2 border-gray-300 rounded"
      />
    </div>
    <div className="w-full max-w-lg">
      <p className="my-2">Job Description</p>
      <div ref={editorRef}>
      </div>
    </div>
    <div className="flex flex-col sm:flex-row gap-2 w-full sm:gap-8">
      <div>
        <p className="mb-2">Job Category</p>
        <select className="w-full px-3 py-2 border-2 border-gray-300 rounded" onChange={e=>setCategory(e.target.value)}>
          {JobCategories.map((category,index)=>(
            <option key={index} value={category}>{category}</option>
          ))}
        </select>

      </div>

            <div>
        <p className="mb-2">Job Location</p>
        <select className="w-full px-3 py-2 border-2 border-gray-300 rounded"onChange={e=>setLocation(e.target.value)}>
          {JobLocations.map((location,index)=>(
            <option key={index} value={location}>{location}</option>
          ))}
        </select>

      </div>

        <div>
        <p className="mb-2">Job Level</p>
        <select className="w-full px-3 py-2 border-2 border-gray-300 rounded" onChange={e=>setLevel(e.target.value)}>
         <option value="Beginner level">Beginner Level</option>
         <option value="Intermediate level">Intermediate level</option>
         <option value="Senior level">Senior level</option>
        </select>

      </div>
    </div>

    <div>
      <p className="mb-2">Job Salary</p>
      <input min={0} className="w-full px-3 py-2 border-2 border-gray-300 rounded sm:w-[120px]"onChange={e=>setSalary(e.target.value)}type="Number" placeholder="2500"/>
    </div>

    <button 
      type="submit"
      disabled={loading}
      className={`w-28 py-3 mt-4 text-white rounded flex items-center justify-center ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-black hover:bg-gray-800'}`}
    >
      {loading ? (
        <>
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white inline-block mr-2"></div>
          Posting...
        </>
      ) : (
        'Add'
      )}
    </button>
  </form>
};

export default AddJob;