import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const ResumeDetail = () => {
  const { id } = useParams();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [jobDescription, setJobDescription] = useState('');
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    fetchResume();
  }, [id]);

  const fetchResume = async () => {
    try {
      const { data } = await api.get(`/resume/${id}`);
      setResume(data.data);
    } catch (error) {
      console.error('Error fetching resume:', error);
      toast.error('Failed to load resume');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) {
      toast.error('Please provide a job description');
      return;
    }

    setAnalyzing(true);

    try {
      const { data } = await api.post(`/resume/analyze/${id}`, {
        jobDescription
      });

      if (data.success) {
        toast.success('Analysis complete!');
        setResume(data.data.resume);
      }
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error('Failed to analyze resume');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await api.put(`/resume/${id}/status`, { status: newStatus });
      toast.success('Status updated successfully');
      fetchResume();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update status');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (!resume) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-8">
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AI Resume Shortlist
              </span>
              <button
                onClick={() => navigate('/dashboard')}
                className="text-gray-700 hover:text-blue-600"
              >
                ← Back to Dashboard
              </button>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-600">{user?.name}</span>
              <button
                onClick={logout}
                className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Candidate Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">
                    {resume.candidateName}
                  </h1>
                  <p className="text-gray-600">{resume.email}</p>
                  {resume.phone && <p className="text-gray-600">{resume.phone}</p>}
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-500 mb-2">Match Score</div>
                  <div className={`text-4xl font-bold ${
                    resume.matchScore >= 70
                      ? 'text-green-600'
                      : resume.matchScore >= 40
                      ? 'text-yellow-600'
                      : 'text-red-600'
                  }`}>
                    {resume.matchScore}%
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <select
                  value={resume.status}
                  onChange={(e) => handleStatusChange(e.target.value)}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    resume.status === 'shortlisted'
                      ? 'bg-green-100 text-green-800'
                      : resume.status === 'rejected'
                      ? 'bg-red-100 text-red-800'
                      : resume.status === 'interviewed'
                      ? 'bg-purple-100 text-purple-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  <option value="pending">Pending</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="rejected">Rejected</option>
                  <option value="interviewed">Interviewed</option>
                </select>
                <div className="text-sm text-gray-500 flex items-center">
                  Uploaded: {new Date(resume.createdAt).toLocaleDateString()}
                </div>
              </div>
            </motion.div>

            {/* Skills */}
            {resume.skills && resume.skills.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl shadow-sm p-6"
              >
                <h2 className="text-xl font-bold mb-4">Extracted Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {resume.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            {/* AI Suggestions */}
            {resume.aiSuggestions && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl shadow-sm p-6"
              >
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span>🤖</span> AI Analysis & Suggestions
                </h2>
                <div className="whitespace-pre-line text-gray-700">
                  {resume.aiSuggestions}
                </div>
              </motion.div>
            )}

            {/* Resume Text */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <h2 className="text-xl font-bold mb-4">Resume Content</h2>
              <div className="bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
                <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                  {resume.extractedText}
                </pre>
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Analyze Section */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <h3 className="text-lg font-bold mb-4">AI Analysis</h3>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows="8"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none mb-4"
                placeholder="Paste job description here to analyze match..."
              />
              <button
                onClick={handleAnalyze}
                disabled={analyzing}
                className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition disabled:opacity-50"
              >
                {analyzing ? 'Analyzing...' : 'Analyze Match'}
              </button>
            </motion.div>

            {/* File Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <h3 className="text-lg font-bold mb-4">File Information</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <span className="text-gray-500">Filename:</span>
                  <p className="font-medium text-gray-900">{resume.fileName}</p>
                </div>
                <div>
                  <span className="text-gray-500">Uploaded by:</span>
                  <p className="font-medium text-gray-900">
                    {resume.uploadedBy?.name || 'Unknown'}
                  </p>
                </div>
                {resume.analyzedAt && (
                  <div>
                    <span className="text-gray-500">Last analyzed:</span>
                    <p className="font-medium text-gray-900">
                      {new Date(resume.analyzedAt).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl shadow-sm p-6"
            >
              <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <button
                  onClick={() => handleStatusChange('shortlisted')}
                  className="w-full py-2 bg-green-100 text-green-800 rounded-lg font-semibold hover:bg-green-200 transition"
                >
                  ✓ Shortlist
                </button>
                <button
                  onClick={() => handleStatusChange('interviewed')}
                  className="w-full py-2 bg-purple-100 text-purple-800 rounded-lg font-semibold hover:bg-purple-200 transition"
                >
                  📅 Mark as Interviewed
                </button>
                <button
                  onClick={() => handleStatusChange('rejected')}
                  className="w-full py-2 bg-red-100 text-red-800 rounded-lg font-semibold hover:bg-red-200 transition"
                >
                  ✗ Reject
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeDetail;
