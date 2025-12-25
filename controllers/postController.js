import Post from "../models/Post.js";
import Comment from "../models/Comment.js";
export const createPost = async (req, res) => {
  const { title, content} = req.body;

  const post = await Post.create({
    title,
    content,
    author: req.user._id,
  });

  res.status(201).json(post);
};

export const getPosts = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = 6;
  const skip = (page - 1) * limit;

  const posts = await Post.find({ isPublished: true })
    .populate("author", " username name avatar")
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const count = await Post.countDocuments();

  res.json({
    posts,
    page,
    pages: Math.ceil(count / limit),
  });
};

export const getPostById = async (req, res) => {
  const post = await Post.findById(req.params.id).populate(
    "author",
    "name username avatar bio"
  );

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  res.json(post);
};

export const updatePost = async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  // Only author or admin
  if (
    post.author.toString() !== req.user._id.toString() 
  ) {
    return res.status(403).json({ message: "Not authorized" });
  }

  post.title = req.body.title || post.title;
  post.content = req.body.content || post.content;
 

  const updatedPost = await post.save();
  res.json(updatedPost);
};

export const deletePost = async (req, res) => {
  const post = await Post.findById(req.params.id);

  if (!post) return res.status(404).json({ message: "Post not found" });

  if (
    post.author.toString() !== req.user._id.toString() 
  ) {
    return res.status(403).json({ message: "Not authorized" });
  }


  await post.deleteOne();
  await Comment.deleteMany({ post: post._id });

  res.json({ message: "Post and its comments deleted successfully" });
};
