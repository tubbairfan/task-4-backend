import User from "../models/User.js";
export const getUserProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(user);
};

export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.name = req.body.name || user.name;
    user.bio = req.body.bio || user.bio;
// Update profile image if file is uploaded
  if (req.file) {
    
    // Multer with Cloudinary already returns req.file.path (Cloudinary URL)
    user.profileImage = req.file.path;
  }
  
    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      bio: updatedUser.bio,
       profileImage: updatedUser.profileImage, 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
