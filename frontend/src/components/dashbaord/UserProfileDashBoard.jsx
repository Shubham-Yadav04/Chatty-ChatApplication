import { useState,useEffect } from 'react';
import { useSelector } from 'react-redux';
import { UserIcon } from 'lucide-react';
import {motion as Motion } from 'motion/react'
import axios from 'axios';
import { Edit3,MessageSquare } from 'lucide-react';
function UserProfileDashboard(){
const [editingField, setEditingField] = useState(null);
const [formData, setFormData] = useState({
  username: '',
  bio: '',
  profilePic: ''
});
const user = useSelector(state => state.user).user;


useEffect(() => {
  if (user) {
    setFormData({
      username: user.username || '',
      bio: user.bio || '',
      profilePic: user.profilePic || ''
    });
  }
}, [user]);

    const cloudName= import.meta.env.VITE_CLOUD;
    const uploadPreset="chetty-preset"
  

   const uwConfig = {
    cloudName,
    uploadPreset,
    cropping: true,
    showAdvancedOptions: true,
    sources: ['local', 'url'],
    multiple: false,
    folder: 'profile_pic',
    tags: ['users', 'profile'],
    context: { alt: 'user_uploaded' },
    clientAllowedFormats: ["jpg", "jpeg", "png", "webp"],
    maxImageFileSize: 2000000,
    maxImageWidth: 250,
    theme: 'gray',
  };

   const openWidget = () => {
    // Ensure Cloudinary global object exists
    if (!window.cloudinary) {
      alert("Cloudinary widget not loaded");
      return;
    }

    const widget = window.cloudinary.createUploadWidget(
     uwConfig,
      async(error, result) => {
        if (!error && result && result.event === "success") {
          console.log("Uploaded Image URL:", result.info.secure_url);
         // send this url in backend to store in db 
         const res= await axios.post(`${import.meta.env.VITE_BACKEND_URI}user/change-profile?userId=${user.userId}&newUrl=${result.info.secure_url}`,{},{
    withCredentials:true
  }

  )
  console.log(res)
        }
      }
    );
    widget.open();
  };

const handleUpdate = async (field) => {
 if(field==="bio"){
  const res= await axios.put(`${import.meta.env.VITE_BACKEND_URI}user/change-bio?userId=${user.userId}&newBio=${formData.bio}`,{},
    {
      withCredentials:true
    }
  );
  console.log(res)
 }
 else if(field==='username'){
  const res= await axios.put(`${import.meta.env.VITE_BACKEND_URI}user/change-name?userId=${user.userId}&newName=${formData.username}`,{},
    {
      withCredentials:true
    }
  ) 
  console.log(res.data);

 }
  setEditingField(null);
};

const handleChange = (e) => {
  const { name, value } = e.target;
  setFormData(prev => ({ ...prev, [name]: value }));
};


return (
  <Motion.div
    className="flex min-h-full flex-col items-center gap-6 overflow-y-auto p-4 text-slate-100 md:p-6"
    initial={{ opacity: 0, x: -50 }} 
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.3 }}
  >
    <div className='w-full max-w-2xl'>
      <div className='mb-5 flex items-center gap-3'>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-200/10 bg-violet-200/[0.06] text-violet-200">
          <UserIcon size={19} />
        </span>
        <div>
          <h1 className='font-display text-xl font-bold text-white'>Your profile</h1>
          <p className="mt-0.5 text-xs text-slate-500">A little context for the people you talk with</p>
        </div>
      </div>

      <div className='space-y-6 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-4 py-6 shadow-[0_20px_70px_rgba(0,0,0,0.12)] md:p-6'>
        
        <div className='flex flex-col items-center gap-4'>
          <div className='relative'>
            <div className='flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-violet-200/20 bg-violet-200/[0.05] md:h-40 md:w-40'>
              {formData.profilePic ? (
                <img src={formData.profilePic} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <UserIcon size={60} className="text-slate-600" />
              )}
            </div>
            <label className='absolute bottom-0 right-0 cursor-pointer rounded-full border border-[#111218] bg-violet-300 p-2 text-[#17131e] transition hover:bg-violet-200'>
              <UserIcon size={18} />
              <button 
              className='hidden'
                onClick={openWidget}
                
              />
            </label>
          </div>
        </div>

        {/* Username */}
        <div className='flex flex-col gap-3'>
          <div className='flex items-center gap-2'>
            <UserIcon size={18} className="text-violet-200" />
            <label className='text-sm font-semibold text-slate-200'>Name</label>
            {editingField !== 'username' && (
              <Edit3 size={17} className="ml-auto mr-2 cursor-pointer text-slate-500 transition hover:text-violet-200" onClick={() => setEditingField('username')} />
            )}
          </div>
          {editingField === 'username' ? (
            <div className='flex flex-col gap-2 w-full text-black'>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className='min-h-11 flex-1 rounded-xl border border-white/10 bg-[#15161d] px-4 py-2 text-sm text-slate-100 outline-none focus:border-violet-200/30 focus:ring-4 focus:ring-violet-300/[0.04]'
              />
              <div className='flex gap-4'>
              <button
                onClick={() => setEditingField(null)}
                className='rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.05]'
              >
                Cancel
              </button>
              <button
                onClick={() => handleUpdate('username')}
                className='rounded-lg bg-violet-300 px-3 py-2 text-xs font-semibold text-[#17131e] transition hover:bg-violet-200'
              >
                Save
              </button>
              </div>
            </div>
          ) : (
            <p className='px-1 text-sm font-medium text-slate-300'>{user?.username || 'Add your name'}</p>
          )}
        </div>

        {/* Bio */}
        <div className='flex flex-col gap-3'>
          <div className='flex items-center gap-2'>
            <MessageSquare size={18} className="text-violet-200" />
            <label className='text-sm font-semibold text-slate-200'>A little about you</label>
            {editingField !== 'bio' && (
              <Edit3 size={17} className="ml-auto mr-2 cursor-pointer text-slate-500 transition hover:text-violet-200" onClick={() => setEditingField('bio')} />
            )}
          </div>
          {editingField === 'bio' ? (
            <div className='flex flex-col gap-2'>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                className='w-full resize-none overflow-y-auto rounded-xl border border-white/10 bg-[#15161d] px-4 py-3 text-sm text-slate-100 outline-none focus:border-violet-200/30 focus:ring-4 focus:ring-violet-300/[0.04]'
                rows="3"
              />
              <div className='flex gap-2 justify-end'>
                <button
                  onClick={() => setEditingField(null)}
                  className='rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.05]'
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleUpdate('bio')}
                  className='rounded-lg bg-violet-300 px-3 py-2 text-xs font-semibold text-[#17131e] transition hover:bg-violet-200'
                >
                  Save
                </button>
              </div>
            </div>
          ) : (
            <p className='px-1 text-sm leading-6 text-slate-400'>{user?.bio || 'Share a line about yourself.'}</p>
          )}
        </div>
      </div>
    </div>
  </Motion.div>
);
};

export default UserProfileDashboard;
