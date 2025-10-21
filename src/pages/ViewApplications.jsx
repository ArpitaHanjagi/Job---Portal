import React, { useContext, useState, useEffect } from "react";
import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";
import axios from "axios";
import { toast } from "react-toastify";

const ViewApplications = () => {
  const {backendUrl, companyToken} = useContext(AppContext);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch company job applications data
  const fetchJobApplicationsData = async () => {
    if (!backendUrl) {
      console.warn('ViewApplications - backendUrl is not set');
      setError('Backend not configured');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data } = await axios.get(`${backendUrl}/api/company/applicants`, {
        headers: { token: companyToken }
      });

      if (data && data.success) {
        const apps = Array.isArray(data.applications) ? data.applications.reverse() : [];
        setApplicants(apps);
      } else {
        const msg = data?.message || 'Failed to fetch job applications';
        toast.error(msg);
        setError(msg);
      }
    } catch (err) {
      console.error('Error fetching job applications:', err);
      setError(err?.message || 'Failed to fetch job applications');
    } finally {
      setLoading(false);
    }
  };

  //func to update job applications status
  const updateApplicationStatus = async (id, status) => {
    try {
      const { data } = await axios.post(`${backendUrl}/api/company/change-status`, 
        { id, status }, 
        { headers: { token: companyToken } });

      if (data && data.success) {
        fetchJobApplicationsData();
        toast.success('Application status updated');  
      } else {
        toast.error(data?.message || 'Failed to update application status');
      }
    } catch (error) {
      console.error('Error updating application status:', error);
      toast.error(error?.message || 'Failed to update application status');
    }
  };

  useEffect(() => {
    // show helpful message when no company token is available
    if (!companyToken) {
      console.warn('ViewApplications - no companyToken available');
      setError('Please login as a company to view applications');
      setApplicants([]);
      return;
    }

    fetchJobApplicationsData();
  }, [companyToken, backendUrl]);

  return (
    <div className="container mx-auto p-4">
      <h2 className="text-xl font-semibold mb-4">Candidates Applied</h2>
      {loading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="ml-3 text-gray-600">Loading applications...</p>
        </div>
      )}
      {error && !loading && (
        <div className="p-3 mb-4 bg-yellow-50 border border-yellow-200 text-yellow-700 rounded">{error}</div>
      )}
      
      {!loading && applicants && applicants.length> 0 ? (
        <div className="empty-state">
          <p className="empty-state-title">No applications available</p>
          <p className="empty-state-description">Applications will appear here when candidates apply to your jobs</p>
        </div>
      ) : (
        !loading && (
        <table className="w-full max-w-4xl bg-white border border-gray-300 text-sm">
        <thead>
          <tr className="border-b border-gray-300">
            <th className="py-2 px-4 text-left">#</th>
            <th className="py-2 px-4 text-left">User name</th>
            <th className="py-2 px-4 text-left max-sm:hidden">Job Title</th>
            <th className="py-2 px-4 text-left max-sm:hidden">Location</th>
            <th className="py-2 px-4 text-left">Resume</th>
            <th className="py-2 px-4 text-left">Action</th>
          </tr>
        </thead>
        <tbody>
          {applicants && applicants.map((applicant, index) => (
            <tr key={applicant._id || index} className="text-gray-700 border-b border-gray-300">
              <td className="py-2 px-4 text-center">{index + 1}</td>
              <td className="flex items-center py-2 px-4">
                <img
                  className="w-10 h-10 rounded-full mr-3 max-sm:hidden"
                  src={applicant.userId?.image }
                  alt=""
                />
                <span>{applicant.userId?.name }</span>
              </td>
              <td className="py-2 px-4 text-center max-sm:hidden">
                {applicant.JobId?.title }
              </td>
              <td className="py-2 px-4 text-center max-sm:hidden">
                {applicant.JobId?.location }
              </td>
              <td className="py-2 px-4">
                <a
                  href={applicant.userId?.resume || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-blue-50 text-blue-400 px-3 py-1 rounded inline-flex gap-2 items-center"
                >
                  Resume
                  <img src={assets.resume_download_icon} alt="" />
                </a>
              </td>
              <td className="py-2 px-4 relative">
                {applicant.status === "Pending" || !applicant.status
                ?
                 <div className="relative inline-block text-left group">
                  <button className="text-gray-500 action-button">...</button>
                  <div className="z-10 hidden absolute right-0 md:left-0 top-0 mt-2 w-32 bg-white border border-gray-200 rounded shadow group-hover:block">
                    <button 
                      onClick={() => updateApplicationStatus(applicant._id, 'Accepted')}
                      className="block w-full text-left px-4 py-2 text-blue-500 hover:bg-gray-100"
                    >
                      Accept
                    </button>
                    <button 
                      onClick={() => updateApplicationStatus(applicant._id, 'Rejected')}
                      className="block w-full text-left px-4 py-2 text-red-500 hover:bg-gray-100"
                    >
                      Reject
                    </button>
                  </div>
                </div>:
                <span className={`px-3 py-1 rounded text-sm font-medium ${
                  applicant.status === 'Accepted' ? 'bg-green-100 text-green-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {applicant.status}
                </span>
                }
               </td>
            </tr>
          ))}
        </tbody>
      </table>
        )
      )}
    </div>
  );
};

export default ViewApplications;
